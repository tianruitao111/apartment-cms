import { Pool, PoolClient } from 'pg';
import { logger } from '../utils/logger';

// 数据库连接配置
const poolConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'apartment_management',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  max: 20, // 最大连接数
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
};

// 创建连接池
export const pool = new Pool(poolConfig);

// 连接数据库
export const connectDatabase = async (): Promise<void> => {
  try {
    const client = await pool.connect();
    await client.query('SELECT NOW()');
    client.release();
    
    logger.info('✅ 数据库连接成功');
    logger.info(`📍 数据库: ${poolConfig.host}:${poolConfig.port}/${poolConfig.database}`);
  } catch (error) {
    logger.error('❌ 数据库连接失败:', error);
    throw error;
  }
};

// 执行查询的辅助函数
export const query = async (text: string, params?: any[]): Promise<any> => {
  const start = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;
    logger.debug(`📊 查询执行成功 (${duration}ms): ${text.substring(0, 100)}...`);
    return result;
  } catch (error) {
    const duration = Date.now() - start;
    logger.error(`❌ 查询执行失败 (${duration}ms): ${text.substring(0, 100)}...`);
    logger.error('错误详情:', error);
    throw error;
  }
};

// 事务处理函数
export const transaction = async <T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// 测试连接
export const testConnection = async (): Promise<boolean> => {
  try {
    await pool.query('SELECT 1');
    return true;
  } catch (error) {
    return false;
  }
};

// 获取连接池状态
export const getPoolStats = () => {
  return {
    totalCount: pool.totalCount,
    idleCount: pool.idleCount,
    waitingCount: pool.waitingCount
  };
};

// 关闭连接池
export const closeDatabase = async (): Promise<void> => {
  await pool.end();
  logger.info('🔌 数据库连接池已关闭');
};