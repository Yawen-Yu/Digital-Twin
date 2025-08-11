// 日志级别枚举
const LogLevel = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
  NONE: 4
};

// 检测浏览器环境（支持IE11+）
const isBrowser = typeof window !== 'undefined' && typeof window.document !== 'undefined';

// 颜色定义（浏览器使用%c，Node.js使用ANSI）
const Colors = {
      DEBUG: 'color: #009688; font-weight: bold',  // 青色
      INFO: 'color: #4CAF50; font-weight: bold',   // 绿色
      WARN: 'color: #FF9800; font-weight: bold',   // 橙色
      ERROR: 'color: #F44336; font-weight: bold',  // 红色
    }

/**
 * 创建日志记录器
 * @param {string} moduleName 模块名称
 * @param {number} [levelOverride] 可选：覆盖全局日志级别
 * @returns {Object} 日志方法对象
 */
export const createLogger = (moduleName, levelOverride) => {
  // 模块级日志级别（优先使用覆盖级别，其次全局配置）
  const getLogLevel = () => levelOverride ?? (
    import.meta.env?.DEV ? LogLevel.DEBUG : LogLevel.INFO
  );

  const shouldLog = (level) => {
    const levelValue = LogLevel[level];
    return levelValue >= getLogLevel();
  };

  const log = (level, message, ...data) => {
    // 优先检查日志级别，避免后续计算
    if (!shouldLog(level)) return;

    const timestamp = new Date().toISOString().replace('T', ' ').substring(11, 19);
    const prefix = `[${timestamp}] [${moduleName}] [${level}]`;
    
    // 浏览器环境使用%c，Node.js使用ANSI
    if (isBrowser) {
      console[level.toLowerCase()](
        `%c${prefix} %s`,
        Colors[level],
        message,
        ...data
      );
    }
  };

  return {
    // 自动处理Error对象
    debug: (message, ...data) => log('DEBUG', formatError(message), ...data),
    info: (message, ...data) => log('INFO', formatError(message), ...data),
    warn: (message, ...data) => log('WARN', formatError(message), ...data),
    error: (message, ...data) => log('ERROR', formatError(message), ...data)
  };
};

/**
 * 格式化错误对象
 * @param {any} message 原始消息
 * @returns {string} 格式化后的消息
 */
const formatError = (message) => {
  if (message instanceof Error) {
    return `${message.message}\n${message.stack}`;
  }
  return message;
};

// 全局日志级别控制
let globalLogLevel = import.meta.env?.DEV ? LogLevel.DEBUG : LogLevel.INFO;

export const setGlobalLogLevel = (level) => {
  if (level in LogLevel) {
    globalLogLevel = LogLevel[level];
  } else {
    console.warn(`Invalid log level: ${level}. Valid levels: ${Object.keys(LogLevel).join(', ')}`);
  }
};

// 默认导出（使用全局日志级别）
export default createLogger('GLOBAL');