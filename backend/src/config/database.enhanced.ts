/**
 * 增强版数据库配置
 * 支持连接池优化、主从复制、自动重连
 */

import { Pool, PoolClient, PoolConfig } from 'pg';
import { logger } from '@/utils/logger';

// 数据库连接池配置
const createPoolConfig = (): PoolConfig => {
  const isProduction = process.env.NODE_ENV === 'production';
  
  return {
    // 基础连接配置
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'apartment_management',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    
    // 连接池配置
    max: parseInt(process.env.DB_POOL_MAX || '20'), // 最大连接数
    min: parseInt(process.env.DB_POOL_MIN || '5'),  // 最小连接数
    idleTimeoutMillis: 30000, // 空闲连接超时时间
    connectionTimeoutMillis: 5000, // 连接超时时间
    
    // SSL配置（生产环境启用）
    ssl: isProduction ? {
      rejectUnauthorized: false,
      ca: process.env.DB_SSL_CA,
      key: process.env.DB_SSL_KEY,
      cert: process.env.DB_SSL_CERT
    } : false,
    
    // 应用名称（用于数据库监控）
    application_name: 'apartment_management_api',
    
    // 语句超时（30秒）
    statement_timeout: 30000,
    
    // 查询超时（30秒）
    query_timeout: 30000,
    
    // 保持连接活跃
    keepAlive: true,
    keepAliveInitialDelayMillis: 10000
  };
};

// 主数据库连接池
export const masterPool = new Pool(createPoolConfig());

// 从数据库连接池（读写分离，可选）
export const slavePool = process.env.DB_SLAVE_HOST ? new Pool({
  ...createPoolConfig(),
  host: process.env.DB_SLAVE_HOST,
  port: parseInt(process.env.DB_SLAVE_PORT || '5432'),
}) : null;

// 连接池事件监听
masterPool.on('connect', (client) => {
  logger.debug('🔗 新的数据库连接已建立');
});

masterPool.on('acquire', (client) => {
  logger.debug('📥 从连接池获取连接');
});

masterPool.on('remove', (client) => {
  logger.debug('🗑️ 连接已从连接池移除');
});

masterPool.on('error', (err, client) => {
  logger.error('❌ 数据库连接池错误:', err);
});

// 连接数据库
export const connectDatabase = async (): Promise<void> => {
  try {
    // 测试主数据库连接
    const client = await masterPool.connect();
    const result = await client.query('SELECT NOW(), version()');
    client.release();
    
    logger.info('✅ 主数据库连接成功');
    logger.info(`📍 数据库: ${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`);
    logger.info(`🕐 服务器时间: ${result.rows[0].now}`);
    logger.info(`📦 PostgreSQL版本: ${result.rows[0].version.split(',')[0]}`);
    
    // 测试从数据库连接（如果配置了）
    if (slavePool) {
      const slaveClient = await slavePool.connect();
      await slaveClient.query('SELECT 1');
      slaveClient.release();
      logger.info('✅ 从数据库连接成功');
      logger.info(`📍 从数据库: ${process.env.DB_SLAVE_HOST}:${process.env.DB_SLAVE_PORT}`);
    }
    
    // 初始化数据库扩展
    await initDatabaseExtensions();
    
  } catch (error) {
    logger.error('❌ 数据库连接失败:', error);
    throw error;
  }
};

// 初始化数据库扩展
const initDatabaseExtensions = async (): Promise<void> => {
  try {
    await masterPool.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
    await masterPool.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto"');
    logger.info('✅ 数据库扩展初始化完成');
  } catch (error) {
    logger.warn('⚠️ 数据库扩展初始化失败（可能已存在）:', error);
  }
};

// 执行查询（自动选择主从库）
export const query = async (
  text: string, 
  params?: any[], 
  useSlaveForRead: boolean = true
): Promise<any> => {
  const start = Date.now();
  const isReadQuery = text.trim().toUpperCase().startsWith('SELECT');
  const pool = (isReadQuery && useSlaveForRead && slavePool) ? slavePool : masterPool;
  
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;
    
    if (duration > 1000) {
      logger.warn(`⚠️ 慢查询 (${duration}ms): ${text.substring(0, 100)}...`);
    } else {
      logger.debug(`📊 查询执行成功 (${duration}ms)`);
    }
    
    return result;
  } catch (error) {
    const duration = Date.now() - start;
    logger.error(`❌ 查询执行失败 (${duration}ms): ${text.substring(0, 100)}...`);
    logger.error('错误详情:', error);
    throw error;
  }
};

// 事务处理
export const transaction = async <T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> => {
  const client = await masterPool.connect();
  
  try {
    await client.query('BEGIN');
    logger.debug('🔄 事务开始');
    
    const result = await callback(client);
    
    await client.query('COMMIT');
    logger.debug('✅ 事务提交成功');
    
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    logger.error('❌ 事务回滚:', error);
    throw error;
  } finally {
    client.release();
  }
};

// 批量插入优化
export const bulkInsert = async (
  tableName: string,
  columns: string[],
  values: any[][]
): Promise<void> => {
  if (values.length === 0) return;
  
  const client = await masterPool.connect();
  
  try {
    await client.query('BEGIN');
    
    // 构建批量插入SQL
    const placeholders = values.map((_, rowIndex) => {
      const rowPlaceholders = columns.map((_, colIndex) => {
        return `$${rowIndex * columns.length + colIndex + 1}`;
      }).join(', ');
      return `(${rowPlaceholders})`;
    }).join(', ');
    
    const sql = `INSERT INTO ${tableName} (${columns.join(', ')}) VALUES ${placeholders}`;
    const flatValues = values.flat();
    
    await client.query(sql, flatValues);
    await client.query('COMMIT');
    
    logger.info(`✅ 批量插入成功: ${values.length}条记录到 ${tableName}`);
  } catch (error) {
    await client.query('ROLLBACK');
    logger.error(`❌ 批量插入失败:`, error);
    throw error;
  } finally {
    client.release();
  }
};

// 获取连接池状态
export const getPoolStats = () => {
  const masterStats = {
    totalCount: masterPool.totalCount,
    idleCount: masterPool.idleCount,
    waitingCount: masterPool.waitingCount
  };
  
  const slaveStats = slavePool ? {
    totalCount: slavePool.totalCount,
    idleCount: slavePool.idleCount,
    waitingCount: slavePool.waitingCount
  } : null;
  
  return {
    master: masterStats,
    slave: slaveStats,
    timestamp: new Date().toISOString()
  };
};

// 健康检查
export const healthCheck = async (): Promise<{
  healthy: boolean;
  master: boolean;
  slave: boolean | null;
  latency: number;
}> => {
  const start = Date.now();
  
  try {
    // 检查主库
    await masterPool.query('SELECT 1');
    const masterHealthy = true;
    
    // 检查从库
    let slaveHealthy: boolean | null = null;
    if (slavePool) {
      try {
        await slavePool.query('SELECT 1');
        slaveHealthy = true;
      } catch {
        slaveHealthy = false;
      }
    }
    
    const latency = Date.now() - start;
    
    return {
      healthy: masterHealthy && (slaveHealthy === null || slaveHealthy),
      master: masterHealthy,
      slave: slaveHealthy,
      latency
    };
  } catch (error) {
    return {
      healthy: false,
      master: false,
      slave: null,
      latency: Date.now() - start
    };
  }
};

// 关闭所有连接池
export const closeDatabase = async (): Promise<void> => {
  try {
    await masterPool.end();
    logger.info('🔌 主数据库连接池已关闭');
    
    if (slavePool) {
      await slavePool.end();
      logger.info('🔌 从数据库连接池已关闭');
    }
  } catch (error) {
    logger.error('❌ 关闭数据库连接池失败:', error);
    throw error;
  }
};

// 数据库备份辅助函数
export const createBackup = async (backupPath: string): Promise<void> => {
  const { exec } = require('child_process');
  const util = require('util');
  const execPromise = util.promisify(exec);
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `backup_${timestamp}.sql`;
  const fullPath = `${backupPath}/${filename}`;
  
  const command = `pg_dump -h ${process.env.DB_HOST} -p ${process.env.DB_PORT} -U ${process.env.DB_USER} -d ${process.env.DB_NAME} -F c -f ${fullPath}`;
  
  try {
    await execPromise(command);
    logger.info(`✅ 数据库备份成功: ${fullPath}`);
  } catch (error) {
    logger.error('❌ 数据库备份失败:', error);
    throw error;
  }
};

export default {
  masterPool,
  slavePool,
  connectDatabase,
  query,
  transaction,
  bulkInsert,
  getPoolStats,
  healthCheck,
  closeDatabase,
  createBackup
};
