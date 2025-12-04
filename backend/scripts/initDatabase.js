#!/usr/bin/env node

/**
 * 数据库初始化脚本
 * 用于创建数据库、表结构和初始数据
 */

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// 配置
const config = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: 'postgres', // 连接到默认数据库来创建目标数据库
  user: process.env.DB_USER || 'tianmaxingkong',
  password: process.env.DB_PASSWORD || '',
  targetDatabase: process.env.DB_NAME || 'apartment_management'
};

// 日志函数
const log = (message, type = 'info') => {
  const timestamp = new Date().toISOString();
  const prefix = type === 'error' ? '❌' : type === 'warning' ? '⚠️' : '✅';
  console.log(`[${timestamp}] ${prefix} ${message}`);
};

// 读取SQL文件
const readSQLFile = (filename) => {
  const filePath = path.join(__dirname, '..', 'database', filename);
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (error) {
    log(`无法读取SQL文件: ${filename}`, 'error');
    throw error;
  }
};

// 执行SQL语句
const executeSQL = async (client, sql, description) => {
  try {
    log(`执行: ${description}`);
    await client.query(sql);
    log(`完成: ${description}`);
  } catch (error) {
    log(`失败: ${description} - ${error.message}`, 'error');
    throw error;
  }
};

// 主函数
const main = async () => {
  log('开始数据库初始化...');
  
  let pool = null;
  let client = null;
  
  try {
    // 连接到默认数据库
    pool = new Pool({
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.user,
      password: config.password
    });
    
    client = await pool.connect();
    
    // 检查目标数据库是否存在
    const dbExistsResult = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [config.targetDatabase]
    );
    
    if (dbExistsResult.rows.length > 0) {
      log(`数据库 ${config.targetDatabase} 已存在，跳过创建`);
    } else {
      // 创建数据库
      await executeSQL(client, `CREATE DATABASE ${config.targetDatabase}`, '创建数据库');
    }
    
    // 释放连接，重新连接到目标数据库
    client.release();
    await pool.end();
    
    pool = new Pool({
      host: config.host,
      port: config.port,
      database: config.targetDatabase,
      user: config.user,
      password: config.password
    });
    
    client = await pool.connect();
    
    // 启用UUID扩展
    await executeSQL(client, 'CREATE EXTENSION IF NOT EXISTS "uuid-ossp"', '启用UUID扩展');
    
    // 读取并执行Schema文件
    const schemaSQL = readSQLFile('schema.sql');
    await executeSQL(client, schemaSQL, '创建表结构');
    
    // 读取并执行初始数据文件（如果存在）
    try {
      const seedSQL = readSQLFile('seed.sql');
      await executeSQL(client, seedSQL, '插入初始数据');
    } catch (error) {
      log('跳过初始数据插入（seed.sql不存在）', 'warning');
    }
    
    // 跳过索引创建，因为架构文件中已经包含了索引创建语句
    log('跳过索引创建（架构文件中已包含索引）');
    
    // 验证数据库初始化
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    log(`数据库初始化完成，共创建 ${tablesResult.rows.length} 张表:`);
    tablesResult.rows.forEach((row, index) => {
      log(`  ${index + 1}. ${row.table_name}`);
    });
    
    log('数据库初始化成功！');
    
  } catch (error) {
    log(`数据库初始化失败: ${error.message}`, 'error');
    process.exit(1);
  } finally {
    if (client) client.release();
    if (pool) await pool.end();
  }
};

// 运行主函数
if (require.main === module) {
  main().catch(error => {
    log(`脚本执行失败: ${error.message}`, 'error');
    process.exit(1);
  });
}

module.exports = { main };