/**
 * Web 服务器入口
 * 基于 Express 实现检查报告语音播报 API
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs');

const ttsEngine = require('./tts-engine');

// 简单脱敏函数
function simpleDesensitize(text) {
  text = text.replace(/1[3-9]\d{9}/g, (match) => {
    return match.slice(0, 3) + '****' + match.slice(-4);
  });
  text = text.replace(/([\u4e00-\u9fa5])([\u4e00-\u9fa5])([\u4e00-\u9fa5])/g, (match, p1, p2, p3) => {
    return p1 + '*' + p3;
  });
  text = text.replace(/([\u4e00-\u9fa5])([\u4e00-\u9fa5])/g, (match, p1, p2) => {
    return p1 + '*';
  });
  text = text.replace(/[1-9]\d{5}(\d{8})(\d{4})/g, (match, middle, last) => {
    return match.slice(0, 3) + '*'.repeat(middle.length + last.length - 4) + last;
  });
  return text;
}

// 简单术语转换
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

// 创建 Express 应用
const app = express();

// 中间件
app.use(helmet({
  contentSecurityPolicy: false
}));
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// 加载报告数据
function loadReports() {
  const reportPath = path.join(__dirname, '..', 'data', 'sample-reports.json');
  try {
    const data = JSON.parse(fs.readFileSync(reportPath, 'utf-8'));
    return data.reports || [];
  } catch (e) {
    console.error('加载报告数据失败:', e.message);
    return [];
  }
}

// 获取报告 API
app.get('/api/report/:id', (req, res) => {
  try {
    const reports = loadReports();
    const report = reports.find(r => r.id === req.params.id);

    if (!report) {
      return res.status(404).json({ error: '报告不存在' });
    }

    let text = buildReportContent(report);
    text = simpleDesensitize(text);
    text = simpleTermConvert(text);

    res.json({
      id: report.id,
      type: report.type,
      patientName: report.patientName ? report.patientName[0] + '*' : null,
      text: text,
      conclusion: report.conclusion,
      alerts: report.alerts || []
    });
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

// TTS 生成 API
app.post('/api/tts/generate', async (req, res) => {
  try {
    const { text, voice = 'zh-CN-XiaoxiaoNeural', rate = '+0%' } = req.body;

    if (!text || text.length === 0) {
      return res.status(400).json({ error: '文本不能为空' });
    }

    if (text.length > 5000) {
      return res.status(400).json({ error: '文本过长（最大5000字符）' });
    }

    console.log(`[TTS] 合成请求，文本长度: ${text.length} 字符`);
    console.log(`[TTS] 语音: ${voice}, 语速: ${rate}`);

    const result = await ttsEngine.synthesize(text, { voice, rate });

    if (!result.success) {
      return res.status(500).json({ error: result.error || '合成失败' });
    }

    // 保存音频文件
    const audioId = `tts_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const audioDir = path.join(__dirname, '..', 'data', 'audio');
    if (!fs.existsSync(audioDir)) {
      fs.mkdirSync(audioDir, { recursive: true });
    }

    const audioFile = path.join(audioDir, `${audioId}.mp3`);
    fs.writeFileSync(audioFile, result.buffer);

    res.json({
      success: true,
      audioId: audioId,
      message: '语音合成成功'
    });
  } catch (error) {
    console.error('[TTS] 合成失败:', error.message);
    res.status(500).json({ error: '语音合成失败' });
  }
});

// 获取音频流 API
app.get('/api/audio/:id', (req, res) => {
  try {
    const audioId = req.params.id;
    const audioFile = path.join(__dirname, '..', 'data', 'audio', `${audioId}.mp3`);

    if (!fs.existsSync(audioFile)) {
      return res.status(404).json({ error: '音频文件不存在' });
    }

    const stat = fs.statSync(audioFile);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = end - start + 1;
      const file = fs.createReadStream(audioFile, { start, end });

      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': 'audio/mpeg'
      });
      file.pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': fileSize,
        'Content-Type': 'audio/mpeg'
      });
      fs.createReadStream(audioFile).pipe(res);
    }
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 健康检查 API
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// 获取报告列表
app.get('/api/reports', (req, res) => {
  try {
    const reports = loadReports();
    res.json({
      total: reports.length,
      reports: reports.map(r => ({
        id: r.id,
        type: r.type,
        patientName: r.patientName ? r.patientName[0] + '*' : null,
        reportDate: r.reportDate,
        department: r.department
      }))
    });
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 列出可用音色
app.get('/api/voices', (req, res) => {
  res.json({
    voices: [
      { id: 'zh-CN-XiaoxiaoNeural', name: '晓晓（女声）' },
      { id: 'zh-CN-YunxiNeural', name: '云希（男声）' },
      { id: 'zh-CN-YunyangNeural', name: '云扬（男声）' },
      { id: 'zh-CN-XiaoyiNeural', name: '小艺（女声）' },
      { id: 'zh-CN-YunfeiNeural', name: '云飞（男声）' }
    ]
  });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('[Server] Error:', err.message);
  res.status(500).json({ error: '服务器内部错误' });
});

// 启动服务器
const PORT = process.env.PORT || 3000;

function startServer() {
  app.listen(PORT, () => {
    console.log(`检查报告语音播报系统已启动`);
    console.log(`访问地址: http://localhost:${PORT}`);
    console.log(`API 文档: http://localhost:${PORT}/api/health`);
  });
}

// 如果是主模块则启动服务器
if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };