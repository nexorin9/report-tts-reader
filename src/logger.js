/**
 * 日志记录模块
 * 支持文件输出和控制台彩色输出
 */

const fs = require('fs');
const path = require('path');

const LOG_LEVELS = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3
};

const COLORS = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  green: '\x1b[32m',
  blue: '\x1b[36m',
  gray: '\x1b[90m'
};

class Logger {
  constructor(options = {}) {
    this.level = options.level || LOG_LEVELS.INFO;
    this.logDir = options.logDir || path.join(__dirname, '..', 'logs');
    this.enableFile = options.enableFile !== false;
    this.enableConsole = options.enableConsole !== false;

    if (this.enableFile && !fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  _formatMessage(level, message, meta) {
    const timestamp = new Date().toISOString();
    const metaStr = meta ? ` ${JSON.stringify(meta)}` : '';
    return `[${timestamp}] [${level}] ${message}${metaStr}`;
  }

  _writeToFile(message) {
    if (!this.enableFile) return;

    const logFile = path.join(this.logDir, `app-${new Date().toISOString().split('T')[0]}.log`);
    fs.appendFileSync(logFile, message + '\n');
  }

  _colorize(level, message) {
    const colors = {
      DEBUG: COLORS.gray,
      INFO: COLORS.blue,
      WARN: COLORS.yellow,
      ERROR: COLORS.red
    };
    return `${colors[level] || ''}${message}${COLORS.reset}`;
  }

  debug(message, meta) {
    if (this.level > LOG_LEVELS.DEBUG) return;
    const formatted = this._formatMessage('DEBUG', message, meta);
    if (this.enableConsole) console.debug(this._colorize('DEBUG', formatted));
    this._writeToFile(formatted);
  }

  info(message, meta) {
    if (this.level > LOG_LEVELS.INFO) return;
    const formatted = this._formatMessage('INFO', message, meta);
    if (this.enableConsole) console.info(this._colorize('INFO', formatted));
    this._writeToFile(formatted);
  }

  warn(message, meta) {
    if (this.level > LOG_LEVELS.WARN) return;
    const formatted = this._formatMessage('WARN', message, meta);
    if (this.enableConsole) console.warn(this._colorize('WARN', formatted));
    this._writeToFile(formatted);
  }

  error(message, meta) {
    if (this.level > LOG_LEVELS.ERROR) return;
    const formatted = this._formatMessage('ERROR', message, meta);
    if (this.enableConsole) console.error(this._colorize('ERROR', formatted));
    this._writeToFile(formatted);
  }

  // 清除过期日志文件（保留最近 N 天）
  cleanOldLogs(daysToKeep = 7) {
    if (!this.enableFile || !fs.existsSync(this.logDir)) return;

    const files = fs.readdirSync(this.logDir);
    const now = Date.now();
    const maxAge = daysToKeep * 24 * 60 * 60 * 1000;

    files.forEach(file => {
      if (file.endsWith('.log')) {
        const filePath = path.join(this.logDir, file);
        const stat = fs.statSync(filePath);
        if (now - stat.mtimeMs > maxAge) {
          fs.unlinkSync(filePath);
        }
      }
    });
  }
}

// 创建默认实例
const defaultLogger = new Logger({
  level: LOG_LEVELS.INFO,
  enableFile: true,
  enableConsole: true
});

module.exports = {
  Logger,
  defaultLogger,
  LOG_LEVELS
};