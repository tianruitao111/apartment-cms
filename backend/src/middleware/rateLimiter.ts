import { RateLimiterMemory, RateLimiterRedis } from 'rate-limiter-flexible';
import { Request, Response, NextFunction } from 'express';
import { redis } from '@/config/redis';
import { logger } from '@/utils/logger';

// 通用速率限制器配置
const getRateLimiter = (key: string, points: number, duration: number) => {
  // 如果Redis可用，使用Redis限制器（支持分布式）
  if (redis) {
    return new RateLimiterRedis({
      storeClient: redis,
      keyPrefix: `rl:${key}`,
      points,
      duration,
      blockDuration: duration // 达到限制后阻塞时间
    });
  }
  
  // 否则使用内存限制器
  return new RateLimiterMemory({
    keyPrefix: `rl:${key}`,
    points,
    duration,
    blockDuration: duration
  });
};

// API通用限制：每分钟100次请求
const generalLimiter = getRateLimiter('general', 100, 60);

// 登录限制：每分钟10次请求
const loginLimiter = getRateLimiter('login', 10, 60);

// 注册限制：每小时5次请求
const registerLimiter = getRateLimiter('register', 5, 3600);

// 密码修改限制：每小时3次请求
const changePasswordLimiter = getRateLimiter('change_password', 3, 3600);

// 文件上传限制：每分钟20次请求
const uploadLimiter = getRateLimiter('upload', 20, 60);

// 创建通用速率限制中间件
const createRateLimitMiddleware = (limiter: any, message: string = '请求过于频繁，请稍后再试') => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // 获取客户端标识（IP地址或用户ID）
      const key = req.user?.userId || req.ip || 'unknown';
      
      await limiter.consume(key);
      next();
    } catch (rejRes: any) {
      const secs = Math.round(rejRes.msBeforeNext / 1000) || 1;
      
      logger.warn(`速率限制触发: ${req.method} ${req.originalUrl}`, {
        ip: req.ip,
        userId: req.user?.userId,
        key: req.user?.userId || req.ip || 'unknown',
        remainingPoints: rejRes.remainingPoints,
        msBeforeNext: rejRes.msBeforeNext
      });

      res.set('Retry-After', String(secs));
      res.status(429).json({
        success: false,
        message,
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfter: secs
      });
    }
  };
};

// 导出各种限制器中间件
export const rateLimitMiddleware = createRateLimitMiddleware(generalLimiter);
export const loginRateLimit = createRateLimitMiddleware(loginLimiter, '登录尝试过于频繁，请稍后再试');
export const registerRateLimit = createRateLimitMiddleware(registerLimiter, '注册过于频繁，请稍后再试');
export const changePasswordRateLimit = createRateLimitMiddleware(changePasswordLimiter, '密码修改过于频繁，请稍后再试');
export const uploadRateLimit = createRateLimitMiddleware(uploadLimiter, '文件上传过于频繁，请稍后再试');

// 自定义速率限制器工厂
export const createCustomRateLimit = (key: string, points: number, duration: number, message?: string) => {
  const limiter = getRateLimiter(key, points, duration);
  return createRateLimitMiddleware(limiter, message);
};