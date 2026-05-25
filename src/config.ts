/**
 * 配置加载模块
 * 负责加载环境变量和提供默认配置
 */

require('dotenv').config();

// 默认配置
const DEFAULT_CONFIG = {
  // 服务器配置
  PORT: parseInt(process.env.PORT || '3000', 10),
  HOST: process.env.HOST || '0.0.0.0',

  // 音频文件配置
  AUDIO_DIR: process.env.AUDIO_DIR || 'data/audio',
  AUDIO_EXPIRE_HOURS: parseInt(process.env.AUDIO_EXPIRE_HOURS || '24', 10),

  // TTS 配置
  TTS_VOICE: process.env.TTS_VOICE || 'zh-CN-XiaoxiaoNeural',
  TTS_RATE: process.env.TTS_RATE || '+0%',
  TTS_PITCH: process.env.TTS_PITCH || '+0Hz',
  TTS_VOLUME: process.env.TTS_VOLUME || '+0%',
  TTS_TIMEOUT_MS: parseInt(process.env.TTS_TIMEOUT_MS || '30000', 10),
  TTS_MAX_RETRIES: parseInt(process.env.TTS_MAX_RETRIES || '3', 10),

  // 数据目录
  DATA_DIR: process.env.DATA_DIR || 'data',

  // 日志配置
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  LOG_DIR: process.env.LOG_DIR || 'logs',

  // CORS 配置
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',

  // Node 环境
  NODE_ENV: process.env.NODE_ENV || 'development'
};

// 配置接口
export interface Config {
  PORT: number;
  HOST: string;
  AUDIO_DIR: string;
  AUDIO_EXPIRE_HOURS: number;
  TTS_VOICE: string;
  TTS_RATE: string;
  TTS_PITCH: string;
  TTS_VOLUME: string;
  TTS_TIMEOUT_MS: number;
  TTS_MAX_RETRIES: number;
  DATA_DIR: string;
  LOG_LEVEL: string;
  LOG_DIR: string;
  CORS_ORIGIN: string;
  NODE_ENV: string;
}

// 获取配置（只读）
export function getConfig(): Config {
  return { ...DEFAULT_CONFIG };
}

// 获取特定配置项
export function getConfigValue<K extends keyof Config>(key: K): Config[K] {
  return DEFAULT_CONFIG[key];
}

// 检查是否为开发环境
export function isDevelopment(): boolean {
  return DEFAULT_CONFIG.NODE_ENV === 'development';
}

// 检查是否为生产环境
export function isProduction(): boolean {
  return DEFAULT_CONFIG.NODE_ENV === 'production';
}

export default DEFAULT_CONFIG;