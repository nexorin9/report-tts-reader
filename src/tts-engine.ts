/**
 * TTS 语音合成引擎
 * 基于 edge-tts 实现，支持语速/音调调节
 */

const fs = require('fs');
const path = require('path');

// edge-tts is TypeScript based - use the compiled JS directly
const edgeTts = require('edge-tts/out/index.js');

export interface TtsOptions {
  voice?: string;
  rate?: string;   // 如 "+50%", "-25%"
  pitch?: string;  // 如 "+10Hz", "-5Hz"
  volume?: string; // 如 "50%", "100%"
}

export interface SynthesizeResult {
  success: boolean;
  buffer?: Buffer;
  error?: string;
}

const DEFAULT_VOICE = 'zh-CN-XiaoxiaoNeural';
const DEFAULT_RATE = '+0%';
const DEFAULT_PITCH = '+0Hz';
const DEFAULT_VOLUME = '+0%';

const TIMEOUT_MS = 30000;  // 30秒超时
const MAX_RETRIES = 3;

/**
 * 获取所有可用的中文语音列表
 */
export async function listChineseVoices(): Promise<any[]> {
  try {
    const voices = await edgeTts.getVoices();
    return voices.filter((v: any) => v.Locale.startsWith('zh-'));
  } catch (error) {
    console.error('获取语音列表失败:', error);
    return [];
  }
}

/**
 * 合并默认选项
 */
function mergeOptions(options?: TtsOptions): { voice: string; rate: string; pitch: string; volume: string } {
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
export function textWithinLimit(text: string, limit: number = 500): boolean {
  return text.length <= limit;
}

/**
 * 语音合成 - 返回音频流（Buffer）
 * @param text 要转换的文本
 * @param options 语音选项
 * @returns 包含音频Buffer的结果
 */
export async function synthesize(
  text: string,
  options?: TtsOptions
): Promise<SynthesizeResult> {
  const opts = mergeOptions(options);

  try {
    console.log(`[TTS] 开始合成文本，长度: ${text.length} 字符`);
    console.log(`[TTS] 语音: ${opts.voice}, 语速: ${opts.rate}, 音调: ${opts.pitch}`);

    // 超时控制
    const timeoutPromise = new Promise<SynthesizeResult>((_, reject) => {
      setTimeout(() => {
        reject(new Error('TTS 合成超时（30秒）'));
      }, TIMEOUT_MS);
    });

    const合成Promise = async (): Promise<SynthesizeResult> => {
      let lastError: Error | null = null;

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
          lastError = error as Error;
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
    };

    return await Promise.race([合成Promise(), timeoutPromise]);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '未知错误';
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
export async function synthesizeToFile(
  text: string,
  filePath: string,
  options?: TtsOptions
): Promise<{ success: boolean; filePath?: string; error?: string }> {
  const opts = mergeOptions(options);

  try {
    console.log(`[TTS] 开始合成并保存到: ${filePath}`);

    // 确保目录存在
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // 超时控制
    const timeoutPromise = new Promise<{ success: false; error: string }>((_, reject) => {
      setTimeout(() => {
        reject(new Error('TTS 合成超时（30秒）'));
      }, TIMEOUT_MS);
    });

    const合成Promise = async (): Promise<{ success: boolean; filePath?: string; error?: string }> => {
      let lastError: Error | null = null;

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
          lastError = error as Error;
          console.error(`[TTS] 第 ${attempt} 次尝试失败:`, lastError.message);

          if (attempt < MAX_RETRIES) {
            const delay = Math.pow(2, attempt - 1) * 1000;
            console.log(`[TTS] 等待 ${delay/1000} 秒后重试...`);
            await new Promise(resolve => setTimeout(resolve, delay));
          }
        }
      }

      return { success: false, error: `合成失败，已重试 ${MAX_RETRIES} 次: ${lastError?.message}` };
    };

    return await Promise.race([合成Promise(), timeoutPromise]);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '未知错误';
    console.error(`[TTS] 合成失败: ${errorMessage}`);
    return { success: false, error: errorMessage };
  }
}

/**
 * 列出支持的语音（调试用）
 */
export async function listVoices(): Promise<void> {
  try {
    const voices = await listChineseVoices();
    console.log('\n=== 可用中文语音 ===');
    voices.forEach((v: any) => {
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