/**
 * 缓存策略配置
 * 定义不同业务场景的缓存策略
 */

import { CacheService } from './redis';
import { logger } from '@/utils/logger';

// 缓存键前缀
export const CACHE_PREFIX = {
  USER: 'user:',
  PROPERTY: 'property:',
  TENANT: 'tenant:',
  CONTRACT: 'contract:',
  BILL: 'bill:',
  PAYMENT: 'payment:',
  STATISTICS: 'stats:',
  SESSION: 'session:',
  VERIFICATION: 'verify:',
  RATE_LIMIT: 'ratelimit:'
};

// 缓存过期时间（秒）
export const CACHE_TTL = {
  SHORT: 60,           // 1分钟
  MEDIUM: 300,         // 5分钟
  LONG: 1800,          // 30分钟
  HOUR: 3600,          // 1小时
  DAY: 86400,          // 1天
  WEEK: 604800,        // 7天
  MONTH: 2592000       // 30天
};

/**
 * 缓存装饰器 - 自动缓存函数结果
 */
export function Cacheable(options: {
  prefix: string;
  ttl: number;
  keyGenerator?: (...args: any[]) => string;
}) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      // 生成缓存键
      const cacheKey = options.keyGenerator
        ? `${options.prefix}${options.keyGenerator(...args)}`
        : `${options.prefix}${JSON.stringify(args)}`;

      // 尝试从缓存获取
      const cachedResult = await CacheService.get(cacheKey);
      if (cachedResult !== null) {
        logger.debug(`🎯 缓存命中: ${cacheKey}`);
        return cachedResult;
      }

      // 执行原方法
      const result = await originalMethod.apply(this, args);

      // 存入缓存
      await CacheService.set(cacheKey, result, options.ttl);
      logger.debug(`💾 缓存存储: ${cacheKey}`);

      return result;
    };

    return descriptor;
  };
}

/**
 * 缓存失效装饰器 - 自动清除相关缓存
 */
export function CacheEvict(options: {
  patterns: string[];
}) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      // 执行原方法
      const result = await originalMethod.apply(this, args);

      // 清除相关缓存
      for (const pattern of options.patterns) {
        await CacheService.delPattern(pattern);
        logger.debug(`🗑️ 缓存清除: ${pattern}`);
      }

      return result;
    };

    return descriptor;
  };
}

/**
 * 用户缓存策略
 */
export class UserCacheStrategy {
  /**
   * 获取用户信息（带缓存）
   */
  static async getUserById(userId: string, fetcher: () => Promise<any>): Promise<any> {
    const cacheKey = `${CACHE_PREFIX.USER}${userId}`;
    
    // 尝试从缓存获取
    const cached = await CacheService.get(cacheKey);
    if (cached) {
      return cached;
    }
    
    // 从数据库获取
    const user = await fetcher();
    
    // 存入缓存（1小时）
    if (user) {
      await CacheService.set(cacheKey, user, CACHE_TTL.HOUR);
    }
    
    return user;
  }

  /**
   * 清除用户缓存
   */
  static async clearUserCache(userId: string): Promise<void> {
    const cacheKey = `${CACHE_PREFIX.USER}${userId}`;
    await CacheService.del(cacheKey);
  }

  /**
   * 批量清除用户缓存
   */
  static async clearAllUserCache(): Promise<void> {
    await CacheService.delPattern(`${CACHE_PREFIX.USER}*`);
  }
}

/**
 * 房源缓存策略
 */
export class PropertyCacheStrategy {
  /**
   * 获取房源列表（带缓存）
   */
  static async getPropertyList(
    filters: any,
    fetcher: () => Promise<any>
  ): Promise<any> {
    const cacheKey = `${CACHE_PREFIX.PROPERTY}list:${JSON.stringify(filters)}`;
    
    // 尝试从缓存获取
    const cached = await CacheService.get(cacheKey);
    if (cached) {
      return cached;
    }
    
    // 从数据库获取
    const properties = await fetcher();
    
    // 存入缓存（5分钟）
    await CacheService.set(cacheKey, properties, CACHE_TTL.MEDIUM);
    
    return properties;
  }

  /**
   * 获取房源详情（带缓存）
   */
  static async getPropertyById(
    propertyId: string,
    fetcher: () => Promise<any>
  ): Promise<any> {
    const cacheKey = `${CACHE_PREFIX.PROPERTY}${propertyId}`;
    
    const cached = await CacheService.get(cacheKey);
    if (cached) {
      return cached;
    }
    
    const property = await fetcher();
    
    if (property) {
      await CacheService.set(cacheKey, property, CACHE_TTL.LONG);
    }
    
    return property;
  }

  /**
   * 清除房源缓存
   */
  static async clearPropertyCache(propertyId?: string): Promise<void> {
    if (propertyId) {
      await CacheService.del(`${CACHE_PREFIX.PROPERTY}${propertyId}`);
    }
    // 清除列表缓存
    await CacheService.delPattern(`${CACHE_PREFIX.PROPERTY}list:*`);
  }
}

/**
 * 统计数据缓存策略
 */
export class StatisticsCacheStrategy {
  /**
   * 获取统计数据（带缓存）
   */
  static async getStatistics(
    type: string,
    params: any,
    fetcher: () => Promise<any>
  ): Promise<any> {
    const cacheKey = `${CACHE_PREFIX.STATISTICS}${type}:${JSON.stringify(params)}`;
    
    const cached = await CacheService.get(cacheKey);
    if (cached) {
      return cached;
    }
    
    const stats = await fetcher();
    
    // 统计数据缓存30分钟
    await CacheService.set(cacheKey, stats, CACHE_TTL.LONG);
    
    return stats;
  }

  /**
   * 清除统计缓存
   */
  static async clearStatisticsCache(type?: string): Promise<void> {
    if (type) {
      await CacheService.delPattern(`${CACHE_PREFIX.STATISTICS}${type}:*`);
    } else {
      await CacheService.delPattern(`${CACHE_PREFIX.STATISTICS}*`);
    }
  }
}

/**
 * 会话缓存策略
 */
export class SessionCacheStrategy {
  /**
   * 存储会话
   */
  static async setSession(sessionId: string, data: any, ttl: number = CACHE_TTL.DAY): Promise<void> {
    const cacheKey = `${CACHE_PREFIX.SESSION}${sessionId}`;
    await CacheService.set(cacheKey, data, ttl);
  }

  /**
   * 获取会话
   */
  static async getSession(sessionId: string): Promise<any> {
    const cacheKey = `${CACHE_PREFIX.SESSION}${sessionId}`;
    return await CacheService.get(cacheKey);
  }

  /**
   * 删除会话
   */
  static async deleteSession(sessionId: string): Promise<void> {
    const cacheKey = `${CACHE_PREFIX.SESSION}${sessionId}`;
    await CacheService.del(cacheKey);
  }

  /**
   * 续期会话
   */
  static async renewSession(sessionId: string, ttl: number = CACHE_TTL.DAY): Promise<void> {
    const cacheKey = `${CACHE_PREFIX.SESSION}${sessionId}`;
    await CacheService.expire(cacheKey, ttl);
  }
}

/**
 * 验证码缓存策略
 */
export class VerificationCacheStrategy {
  /**
   * 存储验证码
   */
  static async setVerificationCode(
    phone: string,
    code: string,
    ttl: number = 300 // 5分钟
  ): Promise<void> {
    const cacheKey = `${CACHE_PREFIX.VERIFICATION}${phone}`;
    await CacheService.set(cacheKey, { code, createdAt: Date.now() }, ttl);
  }

  /**
   * 验证验证码
   */
  static async verifyCode(phone: string, code: string): Promise<boolean> {
    const cacheKey = `${CACHE_PREFIX.VERIFICATION}${phone}`;
    const cached = await CacheService.get<{ code: string; createdAt: number }>(cacheKey);
    
    if (!cached) {
      return false;
    }
    
    // 验证码正确后删除
    if (cached.code === code) {
      await CacheService.del(cacheKey);
      return true;
    }
    
    return false;
  }

  /**
   * 检查验证码发送频率
   */
  static async checkSendFrequency(phone: string, interval: number = 60): Promise<boolean> {
    const cacheKey = `${CACHE_PREFIX.VERIFICATION}freq:${phone}`;
    const exists = await CacheService.exists(cacheKey);
    
    if (exists) {
      return false; // 发送太频繁
    }
    
    // 设置频率限制
    await CacheService.set(cacheKey, true, interval);
    return true;
  }
}

/**
 * 限流缓存策略
 */
export class RateLimitCacheStrategy {
  /**
   * 检查限流
   */
  static async checkRateLimit(
    key: string,
    maxRequests: number,
    windowSeconds: number
  ): Promise<{ allowed: boolean; remaining: number; resetAt: number }> {
    const cacheKey = `${CACHE_PREFIX.RATE_LIMIT}${key}`;
    
    // 获取当前计数
    const current = await CacheService.get<number>(cacheKey) || 0;
    
    if (current >= maxRequests) {
      const ttl = await CacheService.ttl(cacheKey);
      return {
        allowed: false,
        remaining: 0,
        resetAt: Date.now() + ttl * 1000
      };
    }
    
    // 增加计数
    const newCount = current + 1;
    await CacheService.set(cacheKey, newCount, windowSeconds);
    
    return {
      allowed: true,
      remaining: maxRequests - newCount,
      resetAt: Date.now() + windowSeconds * 1000
    };
  }

  /**
   * 重置限流
   */
  static async resetRateLimit(key: string): Promise<void> {
    const cacheKey = `${CACHE_PREFIX.RATE_LIMIT}${key}`;
    await CacheService.del(cacheKey);
  }
}

/**
 * 缓存预热
 */
export class CacheWarmup {
  /**
   * 预热常用数据
   */
  static async warmupCommonData(dataFetchers: {
    [key: string]: () => Promise<any>
  }): Promise<void> {
    logger.info('🔥 开始缓存预热...');
    
    const promises = Object.entries(dataFetchers).map(async ([key, fetcher]) => {
      try {
        const data = await fetcher();
        await CacheService.set(key, data, CACHE_TTL.HOUR);
        logger.info(`✅ 预热成功: ${key}`);
      } catch (error) {
        logger.error(`❌ 预热失败: ${key}`, error);
      }
    });
    
    await Promise.all(promises);
    logger.info('🔥 缓存预热完成');
  }
}

export default {
  CACHE_PREFIX,
  CACHE_TTL,
  Cacheable,
  CacheEvict,
  UserCacheStrategy,
  PropertyCacheStrategy,
  StatisticsCacheStrategy,
  SessionCacheStrategy,
  VerificationCacheStrategy,
  RateLimitCacheStrategy,
  CacheWarmup
};
