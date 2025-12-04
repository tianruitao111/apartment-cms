import { Request, Response, NextFunction } from 'express';
import { logger } from '@/utils/logger';

export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = Date.now();
  const ip = req.ip || req.connection.remoteAddress || 'unknown';
  const userAgent = req.get('User-Agent') || 'unknown';
  const userId = (req as any).user?.userId;

  // 记录请求开始
  logger.info(`📥 请求开始: ${req.method} ${req.originalUrl}`, {
    ip,
    userAgent,
    userId,
    body: req.method !== 'GET' ? req.body : undefined,
    query: req.query
  });

  // 监听响应结束
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const statusCode = res.statusCode;
    
    // 根据状态码选择日志级别
    if (statusCode >= 500) {
      logger.error(`❌ 请求失败: ${req.method} ${req.originalUrl}`, {
        statusCode,
        duration: `${duration}ms`,
        ip,
        userAgent,
        userId
      });
    } else if (statusCode >= 400) {
      logger.warn(`⚠️ 请求警告: ${req.method} ${req.originalUrl}`, {
        statusCode,
        duration: `${duration}ms`,
        ip,
        userAgent,
        userId
      });
    } else {
      logger.info(`✅ 请求完成: ${req.method} ${req.originalUrl}`, {
        statusCode,
        duration: `${duration}ms`,
        ip,
        userAgent,
        userId
      });
    }
  });

  next();
};