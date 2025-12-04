/**
 * 日志配置模块
 */

// 日志级别枚举
export enum LogLevel {
  ERROR = 'error',
  WARN = 'warn',
  INFO = 'info',
  DEBUG = 'debug',
  TRACE = 'trace',
}

// 日志配置接口
interface LoggerConfig {
  level: LogLevel;
  format: 'json' | 'pretty';
  output: 'console' | 'file' | 'both';
  filePath?: string;
  timestamp: boolean;
}

// 默认配置
const defaultConfig: LoggerConfig = {
  level: (process.env.LOG_LEVEL as LogLevel) || LogLevel.INFO,
  format: (process.env.LOG_FORMAT as 'json' | 'pretty') || 'pretty',
  output: (process.env.LOG_OUTPUT as 'console' | 'file' | 'both') || 'console',
  filePath: process.env.LOG_FILE_PATH || './logs/app.log',
  timestamp: process.env.LOG_TIMESTAMP !== 'false',
};

/**
 * 日志记录器类
 */
export class Logger {
  private config: LoggerConfig;
  private context?: string;

  constructor(config: Partial<LoggerConfig> = {}, context?: string) {
    this.config = { ...defaultConfig, ...config };
    this.context = context;
  }

  /**
   * 创建带上下文的日志记录器
   */
  public withContext(context: string): Logger {
    return new Logger(this.config, context);
  }

  /**
   * 获取格式化的时间戳
   */
  private getTimestamp(): string {
    if (!this.config.timestamp) return '';
    return new Date().toISOString();
  }

  /**
   * 格式化日志消息
   */
  private formatMessage(level: LogLevel, message: string, meta?: any): string {
    const parts: string[] = [];
    
    if (this.config.timestamp) {
      parts.push(this.getTimestamp());
    }
    
    parts.push(`[${level.toUpperCase()}]`);
    
    if (this.context) {
      parts.push(`[${this.context}]`);
    }
    
    parts.push(message);
    
    if (meta) {
      parts.push(JSON.stringify(meta));
    }
    
    return parts.join(' ');
  }

  /**
   * 检查是否应该记录指定级别的日志
   */
  private shouldLog(level: LogLevel): boolean {
    const levels = Object.values(LogLevel);
    return levels.indexOf(level) <= levels.indexOf(this.config.level);
  }

  /**
   * 错误级别日志
   */
  public error(message: string, meta?: any): void {
    if (this.shouldLog(LogLevel.ERROR)) {
      console.error(this.formatMessage(LogLevel.ERROR, message, meta));
    }
  }

  /**
   * 警告级别日志
   */
  public warn(message: string, meta?: any): void {
    if (this.shouldLog(LogLevel.WARN)) {
      console.warn(this.formatMessage(LogLevel.WARN, message, meta));
    }
  }

  /**
   * 信息级别日志
   */
  public info(message: string, meta?: any): void {
    if (this.shouldLog(LogLevel.INFO)) {
      console.info(this.formatMessage(LogLevel.INFO, message, meta));
    }
  }

  /**
   * 调试级别日志
   */
  public debug(message: string, meta?: any): void {
    if (this.shouldLog(LogLevel.DEBUG)) {
      console.debug(this.formatMessage(LogLevel.DEBUG, message, meta));
    }
  }

  /**
   * 跟踪级别日志
   */
  public trace(message: string, meta?: any): void {
    if (this.shouldLog(LogLevel.TRACE)) {
      console.trace(this.formatMessage(LogLevel.TRACE, message, meta));
    }
  }
}

// 导出默认日志记录器实例
export const logger = new Logger();

export default logger;
