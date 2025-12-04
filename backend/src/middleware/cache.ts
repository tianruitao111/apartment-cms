import { Request, Response, NextFunction } from 'express';
import { CacheService } from '@/config/redis';
import { logger } from '@/utils/logger';

/**
 * 缓存中间件配置选项
 */
interface CacheOptions {
  ttl?: number; // 缓存过期时间（秒），默认300秒
  key?: string | ((req: Request) => string); // 缓存键，可以是字符串或函数
  excludeMethods?: string[]; // 排除的HTTP方法，默认排除POST、PUT、DELETE
  excludePaths?: string[]; // 排除的路径，支持正则表达式
}

/**
 * 生成缓存键的默认函数
 * @param req Express请求对象
 * @returns 缓存键
 */
const defaultKeyGenerator = (req: Request): string => {
  // 生成唯一的缓存键：方法 + 路径 + 查询参数 + 租户ID
  const tenantId = req.headers['x-tenant-id'] || 'default';
  const queryString = JSON.stringify(req.query);
  return `${req.method}:${req.path}:${queryString}:${tenantId}`;
};

/**
 * 缓存中间件
 * @param options 缓存配置选项
 * @returns Express中间件函数
 */
export const cache = (options: CacheOptions = {}) => {
  const {
    ttl = 300, // 默认5分钟
    key = defaultKeyGenerator,
    excludeMethods = ['POST', 'PUT', 'DELETE', 'PATCH'],
    excludePaths = []
  } = options;

  return async (req: Request, res: Response, next: NextFunction) => {
    // 检查是否需要排除当前请求
    if (excludeMethods.includes(req.method)) {
      logger.debug(`🚫 跳过缓存：${req.method} 方法不缓存`);
      return next();
    }

    // 检查路径是否需要排除
    const pathMatch = excludePaths.some(pattern => {
      const regex = new RegExp(pattern);
      return regex.test(req.path);
    });

    if (pathMatch) {
      logger.debug(`🚫 跳过缓存：路径 ${req.path} 匹配排除规则`);
      return next();
    }

    // 生成缓存键
    const cacheKey = typeof key === 'function' ? key(req) : key;
    logger.debug(`🔍 生成缓存键：${cacheKey}`);

    try {
      // 尝试从缓存获取数据
      const cachedData = await CacheService.get<any>(cacheKey);
      
      if (cachedData) {
        logger.debug(`✅ 缓存命中：${cacheKey}`);
        // 设置响应头，表明数据来自缓存
        res.setHeader('X-Cache', 'HIT');
        res.setHeader('X-Cache-TTL', String(await CacheService.ttl(cacheKey)));
        return res.json(cachedData);
      }

      logger.debug(`❌ 缓存未命中：${cacheKey}`);
      res.setHeader('X-Cache', 'MISS');

      // 重写res.json方法，在发送响应前缓存数据
      const originalJson = res.json.bind(res);
      res.json = (body: any) => {
        // 只缓存成功响应
        if (res.statusCode >= 200 && res.statusCode < 300) {
          // 使用Promise.resolve确保异步操作不会阻塞响应
          Promise.resolve().then(() => {
            CacheService.set(cacheKey, body, ttl);
            logger.debug(`💾 缓存设置：${cacheKey} (${ttl}秒)`);
          }).catch(error => {
            logger.error(`❌ 缓存设置失败：${cacheKey}`, error);
          });
        }
        return originalJson(body);
      };

      next();
    } catch (error) {
      logger.error(`❌ 缓存中间件错误：${error}`);
      // 缓存错误不应阻止请求继续执行
      next();
    }
  };
};

/**
 * 清除特定路径的缓存
 * @param path 路径模式
 */
export const clearCacheByPath = async (path: string): Promise<void> => {
  try {
    await CacheService.delPattern(`*:${path}:*`);
    logger.debug(`🗑️ 清除路径缓存：${path}`);
  } catch (error) {
    logger.error(`❌ 清除路径缓存失败：${path}`, error);
  }
};

/**
 * 清除所有缓存
 */
export const clearAllCache = async (): Promise<void> => {
  try {
    await CacheService.delPattern('*');
    logger.debug('🗑️ 清除所有缓存');
  } catch (error) {
    logger.error('❌ 清除所有缓存失败', error);
  }
};
