#!/usr/bin/env node

/**
 * 检查报告语音播报系统 - CLI 入口点
 * 支持单报告处理、批量处理、语音选项配置
 */

const { Command } = require('commander');
const path = require('path');
const fs = require('fs');

// 使用编译后的 tts-engine.js
const ttsEngine = require('../src/tts-engine');

// 导入其他模块（使用 ts-node 运行时）
// 注意：由于这些是 TypeScript 模块，在纯 Node.js 环境下需要通过 ts-node 运行
let textPreprocessor, medicalTerms, textSegmenter, audioManager;

async function loadModules() {
  try {
    // 尝试使用 ts-node 加载 TypeScript 模块
    const tsNode = require('ts-node');
    const service = tsNode.create({
      transpileOnly: true,
      compilerOptions: {
        module: 'commonjs',
        target: 'es2017'
      }
    });

    textPreprocessor = require('../src/text-preprocessor').textPreprocessor || require('../src/text-preprocessor');
    medicalTerms = require('../src/medical-terms');
    textSegmenter = require('../src/text-segmenter');
    audioManager = require('../src/audio-manager');
  } catch (e) {
    console.error('模块加载失败:', e.message);
    throw e;
  }
}

// 备用：简单的脱敏函数
function simpleDesensitize(text) {
  // 手机号脱敏：13812345678 -> 138****5678
  text = text.replace(/1[3-9]\d{9}/g, (match) => {
    return match.slice(0, 3) + '****' + match.slice(-4);
  });

  // 姓名脱敏：2字姓名如张三 -> 张*，3字如王小二 -> 王*二
  text = text.replace(/([\u4e00-\u9fa5])([\u4e00-\u9fa5])([\u4e00-\u9fa5])/g, (match, p1, p2, p3) => {
    return p1 + '*' + p3;
  });
  text = text.replace(/([\u4e00-\u9fa5])([\u4e00-\u9fa5])/g, (match, p1, p2) => {
    return p1 + '*';
  });

  // 身份证号脱敏：保留前3位和后4位，中间脱敏
  text = text.replace(/[1-9]\d{5}(\d{8})(\d{4})/g, (match, middle, last) => {
    return match.slice(0, 3) + '*'.repeat(middle.length + last.length - 4) + last;
  });

  return text;
}

// 备用：简单的术语转换
function simpleTermConvert(text) {
  const terms = [
    ['空腹血糖', '空腹血糖'],
    ['谷丙转氨酶', '谷丙转氨酶'],
    ['谷草转氨酶', '谷草转氨酶'],
    ['参考值', '参考范围'],
    ['阳性', '阳性'],
    ['阴性', '阴性'],
    ['异常', '异常'],
    ['未见明显', '没有发现明显'],
    ['建议', '建议'],
    ['疑似', '疑似'],
  ];

  let result = text;
  terms.forEach(([from, to]) => {
    result = result.split(from).join(to);
  });

  return result;
}

// 分段函数
function segmentText(text, maxLength = 500) {
  const sentences = text.split(/[。！？；\n]+/);
  const segments = [];
  let current = '';

  sentences.forEach(sentence => {
    sentence = sentence.trim();
    if (!sentence) return;

    if ((current + sentence).length <= maxLength) {
      current += (current ? '。' : '') + sentence;
    } else {
      if (current) segments.push(current);
      current = sentence;
    }
  });

  if (current) segments.push(current);
  return segments;
}

// 构建报告内容文本
function buildReportContent(report) {
  let content = '';

  if (report.items && report.items.length > 0) {
    content += '检查项目如下：';
    report.items.forEach(item => {
      const status = item.status === 'normal' ? '正常' : item.status === 'high' ? '偏高' : '偏低';
      content += `${item.name}，检测值${item.value}${item.unit || ''}，参考范围${item.ref || ''}，${status}。`;
    });
    content += '\n';
  }

  if (report.findings && report.findings.length > 0) {
    content += '检查所见：';
    report.findings.forEach(f => {
      content += f + '。';
    });
    content += '\n';
  }

  if (report.conclusion) {
    content += `检查结论：${report.conclusion}`;
  }

  return content || '暂无报告内容';
}

const program = new Command();

program
  .name('report-tts-reader')
  .description('检查报告语音播报系统 - 将检查报告文本转化为语音')
  .version('1.0.0');

// 列出可用音色
program
  .command('list-voices')
  .description('列出所有可用的中文音色')
  .action(() => {
    console.log('可用的中文音色:');
    console.log('  zh-CN-XiaoxiaoNeural - 晓晓（女声）');
    console.log('  zh-CN-YunxiNeural    - 云希（男声）');
    console.log('  zh-CN-YunyangNeural  - 云扬（男声）');
    console.log('  zh-CN-XiaoyiNeural   - 小艺（女声）');
    console.log('  zh-CN-YunfeiNeural   - 云飞（男声）');
  });

// 处理单个报告
program
  .command('process <report-id>')
  .description('处理单个报告ID，生成语音')
  .option('-v, --voice <voice>', '指定音色', 'zh-CN-XiaoxiaoNeural')
  .option('-r, --rate <rate>', '语速 (-50 到 +100)', '0')
  .option('-o, --output <dir>', '输出目录', './output')
  .action(async (reportId, options) => {
    try {
      console.log(`正在处理报告: ${reportId}`);
      console.log(`音色: ${options.voice}, 语速: ${options.rate}%`);

      // 读取报告数据
      const reportPath = path.join(__dirname, '..', 'data', 'sample-reports.json');
      const reportsData = JSON.parse(fs.readFileSync(reportPath, 'utf-8'));
      const report = reportsData.reports.find(r => r.id === reportId);

      if (!report) {
        console.error(`错误: 未找到报告 ${reportId}`);
        process.exit(1);
      }

      // 构建报告文本内容
      let text = buildReportContent(report);

      // 脱敏处理
      text = simpleDesensitize(text);

      // 术语简化
      text = simpleTermConvert(text);

      // 分段处理
      const segments = segmentText(text);

      // 确保输出目录存在
      const outputDir = path.resolve(options.output);
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      // 合成语音
      console.log(`正在合成 ${segments.length} 个段落...`);

      const ratePercent = parseInt(options.rate);
      const rateStr = ratePercent >= 0 ? `+${ratePercent}%` : `${ratePercent}%`;

      for (let i = 0; i < segments.length; i++) {
        const segment = segments[i];
        console.log(`  合成段落 ${i + 1}/${segments.length}...`);

        const result = await ttsEngine.synthesize(segment, {
          voice: options.voice,
          rate: rateStr
        });

        if (!result.success) {
          console.error(`段落 ${i + 1} 合成失败: ${result.error}`);
          continue;
        }

        // 保存音频文件
        const audioDir = path.join(__dirname, '..', 'data', 'audio');
        if (!fs.existsSync(audioDir)) {
          fs.mkdirSync(audioDir, { recursive: true });
        }

        const audioFile = path.join(audioDir, `report_audio_${reportId}_${i}.mp3`);
        fs.writeFileSync(audioFile, result.buffer);
        process.stdout.write(`\r处理进度: ${i + 1}/${segments.length}`);
      }
      console.log('\n语音合成完成!');

      console.log(`音频文件已保存到: data/audio/report_audio_${reportId}_*.mp3`);
      if (report.alerts && report.alerts.length > 0) {
        console.log(`⚠️ 异常词预警: ${report.alerts.join(', ')}`);
      } else {
        console.log('异常词预警: 无');
      }

    } catch (error) {
      console.error('处理失败:', error.message);
      process.exit(1);
    }
  });

// 批量处理
program
  .command('batch <file>')
  .description('批量处理JSON文件中的多个报告')
  .option('-v, --voice <voice>', '指定音色', 'zh-CN-XiaoxiaoNeural')
  .option('-r, --rate <rate>', '语速 (-50 到 +100)', '0')
  .option('-o, --output <dir>', '输出目录', './output')
  .action(async (file, options) => {
    try {
      const { PerformanceObserver, register } = require('perf_hooks').performance;
      const { SingleBar, Colors } = require('cli-progress');

      console.log(`正在批量处理: ${file}`);

      const filePath = path.resolve(file);
      if (!fs.existsSync(filePath)) {
        console.error(`错误: 文件不存在 ${file}`);
        process.exit(1);
      }

      const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      const reports = data.reports || [data];
      const total = reports.length;

      console.log(`共 ${total} 个报告待处理`);
      console.log(`音色: ${options.voice}, 语速: ${options.rate}%`);

      const outputDir = path.resolve(options.output);
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const ratePercent = parseInt(options.rate);
      const rateStr = ratePercent >= 0 ? `+${ratePercent}%` : `${ratePercent}%`;

      let success = 0;
      let failed = 0;

      // 创建进度条
      const progressBar = new SingleBar({
        format: ' {bar} | {percentage}% | {value}/{total} | 当前: {current}',
        barChar: '█',
        barCompleteChar: '█',
        barIncompleteChar: '░',
        forceRedraw: true
      });

      progressBar.start(total, 0, { current: '开始处理...' });

      const startTime = Date.now();

      for (let i = 0; i < total; i++) {
        const report = reports[i];
        try {
          const reportIdStr = `报告ID: ${report.id}`;
          progressBar.update(i, { current: reportIdStr });

          // 构建报告文本内容（与单报告处理保持一致）
          let text = buildReportContent(report);

          // 脱敏
          text = simpleDesensitize(text);
          // 术语简化
          text = simpleTermConvert(text);
          // 分段
          const segments = segmentText(text);

          // 合成
          const audioDir = path.join(__dirname, '..', 'data', 'audio');
          if (!fs.existsSync(audioDir)) {
            fs.mkdirSync(audioDir, { recursive: true });
          }

          for (let j = 0; j < segments.length; j++) {
            const result = await ttsEngine.synthesize(segments[j], {
              voice: options.voice,
              rate: rateStr
            });

            if (result.success) {
              const audioFile = path.join(audioDir, `report_audio_${report.id}_${j}.mp3`);
              fs.writeFileSync(audioFile, result.buffer);
            }
          }

          success++;

        } catch (err) {
          console.error(`\n报告 ${report.id} 处理失败: ${err.message}`);
          failed++;
        }
      }

      progressBar.update(total, { current: '处理完成' });
      progressBar.stop();

      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      const avgTime = total > 0 ? (elapsed / total).toFixed(2) : '0';

      console.log('\n========== 批量处理摘要 ==========');
      console.log(`总计: ${total} 个报告`);
      console.log(`成功: ${success} 个`);
      console.log(`失败: ${failed} 个`);
      console.log(`总耗时: ${elapsed}s`);
      console.log(`平均耗时: ${avgTime}s/报告`);
      console.log('==================================');

    } catch (error) {
      console.error('批量处理失败:', error.message);
      process.exit(1);
    }
  });

// 默认命令 - 显示帮助
program.action(() => {
  program.help();
});

program.parse(process.argv);