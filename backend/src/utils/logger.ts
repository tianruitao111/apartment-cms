import { createWriteStream, WriteStream } from 'fs';
// import { join } from 'path';

// 日志级别定义
export enum LogLevel {
  ERROR = 0,
  WARN = 1,
  INFO = 2,
  DEBUG = 3
}

// 日志配置
class Logger {
  private static instance: Logger;
  private logLevel: LogLevel;
  private fileStream?: WriteStream;

  constructor() {
    this.logLevel = this.getLogLevelFromEnv();
    this.initializeFileStream();
  }

  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  private getLogLevelFromEnv(): LogLevel {
    const level = process.env.LOG_LEVEL?.toUpperCase();
    switch (level) {
      case 'ERROR': return LogLevel.ERROR;
      case 'WARN': return LogLevel.WARN;
      case 'INFO': return LogLevel.INFO;
      case 'DEBUG': return LogLevel.DEBUG;
      default: return LogLevel.INFO;
    }
  }

  private initializeFileStream(): void {
    const logFile = process.env.LOG_FILE || './logs/app.log';
    try {
      this.fileStream = createWriteStream(logFile, { flags: 'a' });
    } catch (error) {
      console.error('无法创建日志文件:', error);
    }
  }

  private formatMessage(level: string, message: string, ...args: any[]): string {
    const timestamp = new Date().toISOString();
    const pid = process.pid;
    const formattedArgs = args.length > 0 ? ' ' + JSON.stringify(args) : '';
    
    return `[${timestamp}] [${level}] [PID:${pid}] ${message}${formattedArgs}`;
  }

  private writeLog(level: string, logLevel: LogLevel, message: string, ...args: any[]): void {
    if (logLevel > this.logLevel) return;

    const formattedMessage = this.formatMessage(level, message, ...args);
    
    // 输出到控制台
    console.log(formattedMessage);
    
    // 写入文件
    if (this.fileStream) {
      this.fileStream.write(formattedMessage + '\n');
    }
  }

  public error(message: string, ...args: any[]): void {
    this.writeLog('ERROR', LogLevel.ERROR, message, ...args);
  }

  public warn(message: string, ...args: any[]): void {
    this.writeLog('WARN', LogLevel.WARN, message, ...args);
  }

  public info(message: string, ...args: any[]): void {
    this.writeLog('INFO', LogLevel.INFO, message, ...args);
  }

  public debug(message: string, ...args: any[]): void {
    this.writeLog('DEBUG', LogLevel.DEBUG, message, ...args);
  }

  public close(): void {
    if (this.fileStream) {
      this.fileStream.end();
    }
  }
}

// 导出单例实例
export const logger = Logger.getInstance();

// 优雅关闭时清理日志文件
process.on('exit', () => {
  logger.close();
});

process.on('SIGINT', () => {
  logger.close();
});

process.on('SIGTERM', () => {
  logger.close();
});