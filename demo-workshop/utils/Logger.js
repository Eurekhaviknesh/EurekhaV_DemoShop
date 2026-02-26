/**
 * Logger.js
 * Lightweight console logger with log-level support and timestamp prefix.
 * Levels: DEBUG < INFO < WARN < ERROR
 */

export const LOG_LEVELS = Object.freeze({
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
});

const LEVEL_LABELS = Object.freeze({
  [LOG_LEVELS.DEBUG]: '🔍 DEBUG',
  [LOG_LEVELS.INFO]:  'ℹ️  INFO ',
  [LOG_LEVELS.WARN]:  '⚠️  WARN ',
  [LOG_LEVELS.ERROR]: '❌ ERROR',
});

export class Logger {
  /**
   * @param {string} context - Label shown in every log line (e.g. class/test name)
   * @param {number} [minLevel] - Minimum level to print (default: INFO)
   */
  constructor(context = 'Test', minLevel = LOG_LEVELS.INFO) {
    this.context = context;
    this.minLevel = minLevel;
  }

  /** @returns {string} ISO timestamp */
  _timestamp() {
    return new Date().toISOString();
  }

  /**
   * @param {number} level
   * @param {string} message
   * @param {unknown} [data]
   */
  _log(level, message, data) {
    if (level < this.minLevel) return;
    const label = LEVEL_LABELS[level] ?? 'LOG';
    const prefix = `[${this._timestamp()}] ${label} [${this.context}]`;
    if (data !== undefined) {
      console.log(`${prefix} ${message}`, data);
    } else {
      console.log(`${prefix} ${message}`);
    }
  }

  debug(message, data) { this._log(LOG_LEVELS.DEBUG, message, data); }
  info(message, data)  { this._log(LOG_LEVELS.INFO,  message, data); }
  warn(message, data)  { this._log(LOG_LEVELS.WARN,  message, data); }
  error(message, data) { this._log(LOG_LEVELS.ERROR, message, data); }

  /** Convenience: log a test step banner */
  step(stepName) {
    this._log(LOG_LEVELS.INFO, `──── STEP: ${stepName} ────`);
  }

  /** Create a child logger with a sub-context label */
  child(subContext) {
    return new Logger(`${this.context} > ${subContext}`, this.minLevel);
  }
}

// Shared root logger (can be imported directly without instantiation)
export const rootLogger = new Logger('Runner', LOG_LEVELS.DEBUG);
