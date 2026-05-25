/**
 * TTS 语音合成引擎
 * 基于 edge-tts 实现，支持语速/音调调节
 */

const fs = require('fs');
const path = require('path');

// edge-tts is TypeScript based - use the compiled JS directly
const edgeTts = require('edge-tts/out/index.js');

const DEFAULT_VOICE = 'zh-CN-XiaoxiaoNeural';
const DEFAULT_RATE = '+0%';
const DEFAULT_PITCH = '+0Hz';
const DEFAULT_VOLUME = '+0%';

const TIMEOUT_MS = 30000;  // 30秒超时
const MAX_RETRIES = 3;

/**
 * 获取所有可用的中文语音列表
 */
async function listChineseVoices() {
  try {
    const voices = await edgeTts.getVoices();
    return voices.filter((v) => v.Locale.startsWith('zh-'));
  } catch (error) {
    console.error('获取语音列表失败:', error);
    return [];
  }
}

/**
 * 合并默认选项
 */
function mergeOptions(options) {
  return {
    voice: options?.voice || DEFAULT_VOICE,
    rate: options?.rate || DEFAULT_RATE,
    pitch: options?.pitch || DEFAULT_PITCH,
    volume: options?.volume || DEFAULT_VOLUME
  };
}

/**
 * 检查文字是否超出 edge-tts 限制
 * edge-tts 单次最多 500 字符
 */
function textWithinLimit(text, limit = 500) {
  return text.length <= limit;
}

/**
 * 内部合成函数（带重试）
 */
async function doSynthesize(text, opts) {
  let lastError = null;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`[TTS] 第 ${attempt} 次尝试...`);
      const buffer = await edgeTts.tts(text, {
        voice: opts.voice,
        rate: opts.rate,
        pitch: opts.pitch,
        volume: opts.volume
      });
      return { success: true, buffer };
    } catch (error) {
      lastError = error;
      console.error(`[TTS] 第 ${attempt} 次尝试失败:`, lastError.message);

      if (attempt < MAX_RETRIES) {
        // 指数退避: 1s, 2s, 4s
        const delay = Math.pow(2, attempt - 1) * 1000;
        console.log(`[TTS] 等待 ${delay/1000} 秒后重试...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  return { success: false, error: `合成失败，已重试 ${MAX_RETRIES} 次: ${lastError?.message}` };
}

/**
 * 内部合成并保存函数（带重试）
 */
async function doSynthesizeToFile(text, filePath, opts) {
  let lastError = null;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`[TTS] 第 ${attempt} 次尝试...`);
      await edgeTts.ttsSave(text, filePath, {
        voice: opts.voice,
        rate: opts.rate,
        pitch: opts.pitch,
        volume: opts.volume
      });
      console.log(`[TTS] 保存成功: ${filePath}`);
      return { success: true, filePath };
    } catch (error) {
      lastError = error;
      console.error(`[TTS] 第 ${attempt} 次尝试失败:`, lastError.message);

      if (attempt < MAX_RETRIES) {
        const delay = Math.pow(2, attempt - 1) * 1000;
        console.log(`[TTS] 等待 ${delay/1000} 秒后重试...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  return { success: false, error: `合成失败，已重试 ${MAX_RETRIES} 次: ${lastError?.message}` };
}

/**
 * 语音合成 - 返回音频流（Buffer）
 * @param text 要转换的文本
 * @param options 语音选项
 * @returns 包含音频Buffer的结果
 */
async function synthesize(text, options) {
  const opts = mergeOptions(options);

  try {
    console.log(`[TTS] 开始合成文本，长度: ${text.length} 字符`);
    console.log(`[TTS] 语音: ${opts.voice}, 语速: ${opts.rate}, 音调: ${opts.pitch}`);

    // 超时控制
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error('TTS 合成超时（30秒）'));
      }, TIMEOUT_MS);
    });

    const synthesisPromise = doSynthesize(text, opts);

    return await Promise.race([synthesisPromise, timeoutPromise]);
  } catch (error) {
    const errorMessage = error.message || '未知错误';
    console.error(`[TTS] 合成失败: ${errorMessage}`);
    return { success: false, error: errorMessage };
  }
}

/**
 * 语音合成 - 保存到文件
 * @param text 要转换的文本
 * @param filePath 保存路径
 * @param options 语音选项
 * @returns 成功返回文件路径，失败返回错误信息
 */
async function synthesizeToFile(text, filePath, options) {
  const opts = mergeOptions(options);

  try {
    console.log(`[TTS] 开始合成并保存到: ${filePath}`);

    // 确保目录存在
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // 超时控制
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error('TTS 合成超时（30秒）'));
      }, TIMEOUT_MS);
    });

    const synthesisPromise = doSynthesizeToFile(text, filePath, opts);

    return await Promise.race([synthesisPromise, timeoutPromise]);
  } catch (error) {
    const errorMessage = error.message || '未知错误';
    console.error(`[TTS] 合成失败: ${errorMessage}`);
    return { success: false, error: errorMessage };
  }
}

/**
 * 列出支持的语音（调试用）
 */
async function listVoices() {
  try {
    const voices = await listChineseVoices();
    console.log('\n=== 可用中文语音 ===');
    voices.forEach((v) => {
      console.log(`  ${v.FriendlyName} (${v.Name}) - ${v.Gender}`);
    });
    console.log(`共 ${voices.length} 个语音\n`);
  } catch (error) {
    console.error('获取语音列表失败:', error);
  }
}

// 测试
if (require.main === module) {
  listVoices().then(() => {
    console.log('语音列表获取完成');
  });
}

module.exports = {
  synthesize,
  synthesizeToFile,
  listVoices,
  listChineseVoices,
  textWithinLimit,
  mergeOptions,
  DEFAULT_VOICE,
  DEFAULT_RATE,
  DEFAULT_PITCH,
  DEFAULT_VOLUME,
  TIMEOUT_MS,
  MAX_RETRIES
};