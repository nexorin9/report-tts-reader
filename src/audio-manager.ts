/**
 * 音频文件管理器
 * 实现音频文件的存储、读取和清理
 */

const fs = require('fs');
const path = require('path');

const AUDIO_DIR = path.join(__dirname, '..', 'data', 'audio');
const AUDIO_FILE_PREFIX = 'report_audio_';
const AUDIO_FILE_EXT = '.mp3';
const MAX_AGE_HOURS = 24;

/**
 * 确保音频目录存在
 */
function ensureAudioDir(): void {
  if (!fs.existsSync(AUDIO_DIR)) {
    fs.mkdirSync(AUDIO_DIR, { recursive: true });
  }
}

/**
 * 根据报告ID生成音频文件名
 */
export function getAudioFileName(reportId: string): string {
  return `${AUDIO_FILE_PREFIX}${reportId}${AUDIO_FILE_EXT}`;
}

/**
 * 根据报告ID获取音频文件完整路径
 */
export function getAudioFilePath(reportId: string): string {
  return path.join(AUDIO_DIR, getAudioFileName(reportId));
}

/**
 * 保存音频文件
 * @param reportId 报告ID
 * @param buffer 音频数据缓冲区
 * @returns 成功返回文件路径，失败返回错误
 */
export async function saveAudioFile(
  reportId: string,
  buffer: Buffer
): Promise<{ success: boolean; filePath?: string; error?: string }> {
  try {
    ensureAudioDir();
    const filePath = getAudioFilePath(reportId);

    return new Promise((resolve) => {
      fs.writeFile(filePath, buffer, (err) => {
        if (err) {
          console.error(`[AudioManager] 保存音频文件失败: ${err.message}`);
          resolve({ success: false, error: err.message });
        } else {
          console.log(`[AudioManager] 音频文件保存成功: ${filePath}`);
          resolve({ success: true, filePath });
        }
      });
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '未知错误';
    console.error(`[AudioManager] 保存音频文件异常: ${errorMessage}`);
    return { success: false, error: errorMessage };
  }
}

/**
 * 读取音频文件（返回Buffer）
 * @param reportId 报告ID
 * @returns 成功返回音频Buffer，失败返回错误
 */
export async function readAudioFile(
  reportId: string
): Promise<{ success: boolean; buffer?: Buffer; error?: string }> {
  const filePath = getAudioFilePath(reportId);

  return new Promise((resolve) => {
    fs.readFile(filePath, (err, buffer) => {
      if (err) {
        if (err.code === 'ENOENT') {
          console.log(`[AudioManager] 音频文件不存在: ${filePath}`);
          resolve({ success: false, error: '音频文件不存在' });
        } else {
          console.error(`[AudioManager] 读取音频文件失败: ${err.message}`);
          resolve({ success: false, error: err.message });
        }
      } else {
        console.log(`[AudioManager] 音频文件读取成功: ${filePath}`);
        resolve({ success: true, buffer });
      }
    });
  });
}

/**
 * 检查音频文件是否存在
 */
export function audioFileExists(reportId: string): boolean {
  const filePath = getAudioFilePath(reportId);
  return fs.existsSync(filePath);
}

/**
 * 删除指定的音频文件
 */
export async function deleteAudioFile(
  reportId: string
): Promise<{ success: boolean; error?: string }> {
  const filePath = getAudioFilePath(reportId);

  return new Promise((resolve) => {
    fs.unlink(filePath, (err) => {
      if (err) {
        if (err.code === 'ENOENT') {
          // 文件不存在不算错误
          resolve({ success: true });
        } else {
          console.error(`[AudioManager] 删除音频文件失败: ${err.message}`);
          resolve({ success: false, error: err.message });
        }
      } else {
        console.log(`[AudioManager] 音频文件删除成功: ${filePath}`);
        resolve({ success: true });
      }
    });
  });
}

/**
 * 清理过期的音频文件（超过24小时）
 */
export async function cleanExpiredAudioFiles(): Promise<{
  success: boolean;
  deletedCount: number;
  errors: string[]
}> {
  const errors: string[] = [];
  let deletedCount = 0;

  try {
    ensureAudioDir();

    const files = fs.readdirSync(AUDIO_DIR);
    const now = Date.now();

    for (const file of files) {
      if (!file.startsWith(AUDIO_FILE_PREFIX) || !file.endsWith(AUDIO_FILE_EXT)) {
        continue;
      }

      const filePath = path.join(AUDIO_DIR, file);
      const stats = fs.statSync(filePath);
      const ageHours = (now - stats.mtimeMs) / (1000 * 60 * 60);

      if (ageHours > MAX_AGE_HOURS) {
        console.log(`[AudioManager] 删除过期音频文件: ${file} (${ageHours.toFixed(1)}小时前)`);
        try {
          fs.unlinkSync(filePath);
          deletedCount++;
        } catch (err) {
          const errMsg = `删除 ${file} 失败: ${(err as Error).message}`;
          console.error(`[AudioManager] ${errMsg}`);
          errors.push(errMsg);
        }
      }
    }

    console.log(`[AudioManager] 清理完成: 删除${deletedCount}个过期文件`);
    return { success: errors.length === 0, deletedCount, errors };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '未知错误';
    console.error(`[AudioManager] 清理过期文件异常: ${errorMessage}`);
    return { success: false, deletedCount: 0, errors: [errorMessage] };
  }
}

/**
 * 获取音频文件信息
 */
export function getAudioFileInfo(reportId: string): {
  exists: boolean;
  size?: number;
  createdAt?: Date;
  ageHours?: number;
} {
  const filePath = getAudioFilePath(reportId);

  if (!fs.existsSync(filePath)) {
    return { exists: false };
  }

  const stats = fs.statSync(filePath);
  const ageHours = (Date.now() - stats.mtimeMs) / (1000 * 60 * 60);

  return {
    exists: true,
    size: stats.size,
    createdAt: stats.mtime,
    ageHours
  };
}

/**
 * 获取所有音频文件列表
 */
export function listAudioFiles(): Array<{
  reportId: string;
  fileName: string;
  size: number;
  createdAt: Date;
  ageHours: number;
}> {
  ensureAudioDir();

  const files = fs.readdirSync(AUDIO_DIR);
  const result: Array<{
    reportId: string;
    fileName: string;
    size: number;
    createdAt: Date;
    ageHours: number;
  }> = [];

  for (const file of files) {
    if (!file.startsWith(AUDIO_FILE_PREFIX) || !file.endsWith(AUDIO_FILE_EXT)) {
      continue;
    }

    const filePath = path.join(AUDIO_DIR, file);
    const stats = fs.statSync(filePath);
    const reportId = file
      .replace(AUDIO_FILE_PREFIX, '')
      .replace(AUDIO_FILE_EXT, '');
    const ageHours = (Date.now() - stats.mtimeMs) / (1000 * 60 * 60);

    result.push({
      reportId,
      fileName: file,
      size: stats.size,
      createdAt: stats.mtime,
      ageHours
    });
  }

  return result;
}