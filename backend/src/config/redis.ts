import { createClient, RedisClientType, RedisClientOptions } from 'redis';
import { logger } from '@/utils/logger';

// Redis连接配置
const redisOptions: RedisClientOptions = {
  socket: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    connectTimeout: 5000,
  },
  database: parseInt(process.env.REDIS_DB || '0'),

};

if (process.env.REDIS_PASSWORD) {
  redisOptions.password = process.env.REDIS_PASSWORD;
}

// 创建Redis客户端
export let redis: RedisClientType;

// 连接Redis
export const connectRedis = async (): Promise<void> => {
  try {
    redis = createClient(redisOptions) as RedisClientType;

    // 错误处理
    redis.on('error', (error) => {
      logger.error('Redis连接错误:', error);
    });

    redis.on('connect', () => {
      logger.info('✅ Redis连接成功');
      logger.info(`📍 Redis服务器: ${redisOptions.url}`);
    });

    redis.on('ready', () => {
      logger.info('🚀 Redis准备就绪');
    });

    redis.on('end', () => {
      logger.info('🔌 Redis连接已关闭');
    });

    await redis.connect();
  } catch (error) {
    logger.error('❌ Redis连接失败:', error);
    // Redis连接失败不应阻止应用启动，但需要记录
    logger.warn('⚠️ 应用将在没有Redis的情况下运行，某些功能可能受限');
  }
};

// 缓存辅助函数
export class CacheService {
  /**
   * 设置缓存
   */
  static async set(key: string, value: any, ttl?: number): Promise<void> {
    try {
      if (!redis) return;
      
      const serializedValue = JSON.stringify(value);
      if (ttl) {
        await redis.setEx(key, ttl, serializedValue);
      } else {
        await redis.set(key, serializedValue);
      }
      
      logger.debug(`✅ 缓存设置成功: ${key}`);
    } catch (error) {
      logger.error(`❌ 缓存设置失败: ${key}`, error);
    }
  }

  /**
   * 获取缓存
   */
  static async get<T>(key: string): Promise<T | null> {
    try {
      if (!redis) return null;
      
      const value = await redis.get(key);
      if (value === null) return null;
      
      const parsedValue = JSON.parse(value);
      logger.debug(`✅ 缓存命中: ${key}`);
      return parsedValue;
    } catch (error) {
      logger.error(`❌ 缓存获取失败: ${key}`, error);
      return null;
    }
  }

  /**
   * 删除缓存
   */
  static async del(key: string): Promise<void> {
    try {
      if (!redis) return;
      
      await redis.del(key);
      logger.debug(`🗑️ 缓存删除成功: ${key}`);
    } catch (error) {
      logger.error(`❌ 缓存删除失败: ${key}`, error);
    }
  }

  /**
   * 检查缓存是否存在
   */
  static async exists(key: string): Promise<boolean> {
    try {
      if (!redis) return false;
      
      const result = await redis.exists(key);
      return result === 1;
    } catch (error) {
      logger.error(`❌ 缓存检查失败: ${key}`, error);
      return false;
    }
  }

  /**
   * 设置过期时间
   */
  static async expire(key: string, ttl: number): Promise<void> {
    try {
      if (!redis) return;
      
      await redis.expire(key, ttl);
      logger.debug(`⏰ 缓存过期时间设置: ${key} (${ttl}秒)`);
    } catch (error) {
      logger.error(`❌ 缓存过期时间设置失败: ${key}`, error);
    }
  }

  /**
   * 获取剩余过期时间
   */
  static async ttl(key: string): Promise<number> {
    try {
      if (!redis) return -1;
      
      return await redis.ttl(key);
    } catch (error) {
      logger.error(`❌ 缓存TTL获取失败: ${key}`, error);
      return -1;
    }
  }

  /**
   * 模式匹配删除
   */
  static async delPattern(pattern: string): Promise<void> {
    try {
      if (!redis) return;
      
      const keys = await redis.keys(pattern);
      if (keys.length > 0) {
        await redis.del(keys);
        logger.debug(`🗑️ 批量删除缓存: ${keys.length}个键 (模式: ${pattern})`);
      }
    } catch (error) {
      logger.error(`❌ 批量删除缓存失败: ${pattern}`, error);
    }
  }
}

// 关闭Redis连接
export const closeRedis = async (): Promise<void> => {
  try {
    if (redis) {
      await redis.quit();
      logger.info('🔌 Redis连接已关闭');
    }
  } catch (error) {
    logger.error('❌ Redis关闭失败:', error);
  }
};