#!/usr/bin/env node

/**
 * 数据库迁移脚本
 * 用于管理数据库版本和迁移
 */

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// 配置
const config = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'apartment_management',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  migrationsDir: path.join(__dirname, '..', 'database', 'migrations')
};

// 日志函数
const log = (message, type = 'info') => {
  const timestamp = new Date().toISOString();
  const prefix = type === 'error' ? '❌' : type === 'warning' ? '⚠️' : '✅';
  console.log(`[${timestamp}] ${prefix} ${message}`);
};

// 获取迁移文件列表
const getMigrationFiles = () => {
  if (!fs.existsSync(config.migrationsDir)) {
    log(`迁移目录不存在: ${config.migrationsDir}`, 'warning');
    return [];
  }
  
  const files = fs.readdirSync(config.migrationsDir)
    .filter(file => file.endsWith('.sql'))
    .sort();
  
  return files;
};

// 获取已应用的迁移
const getAppliedMigrations = async (client) => {
  try {
    const result = await client.query(`
      SELECT migration_id, applied_at 
      FROM migrations 
      ORDER BY applied_at
    `);
    return result.rows;
  } catch (error) {
    // 如果migrations表不存在，返回空数组
    if (error.message.includes('relation "migrations" does not exist')) {
      return [];
    }
    throw error;
  }
};

// 创建migrations表
const createMigrationsTable = async (client) => {
  const sql = `
    CREATE TABLE IF NOT EXISTS migrations (
      migration_id VARCHAR(255) PRIMARY KEY,
      applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      description TEXT
    )
  `;
  
  await client.query(sql);
  log('创建迁移记录表');
};

// 应用单个迁移
const applyMigration = async (client, filepath, filename) => {
  const sql = fs.readFileSync(filepath, 'utf8');
  
  try {
    await client.query('BEGIN');
    
    // 执行迁移SQL
    await client.query(sql);
    
    // 记录迁移
    const migrationId = filename.replace('.sql', '');
    await client.query(
      'INSERT INTO migrations (migration_id, description) VALUES ($1, $2)',
      [migrationId, `Applied migration: ${filename}`]
    );
    
    await client.query('COMMIT');
    log(`应用迁移: ${filename}`);
    
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
};

// 应用所有未应用的迁移
const applyAllMigrations = async () => {
  log('开始应用数据库迁移...');
  
  const pool = new Pool(config);
  const client = await pool.connect();
  
  try {
    await createMigrationsTable(client);
    
    const appliedMigrations = await getAppliedMigrations(client);
    const appliedIds = appliedMigrations.map(m => m.migration_id);
    
    const migrationFiles = getMigrationFiles();
    const pendingMigrations = migrationFiles.filter(file => {
      const migrationId = file.replace('.sql', '');
      return !appliedIds.includes(migrationId);
    });
    
    if (pendingMigrations.length === 0) {
      log('没有需要应用的迁移');
      return;
    }
    
    log(`发现 ${pendingMigrations.length} 个待应用的迁移:`);
    pendingMigrations.forEach(file => log(`  - ${file}`));
    
    for (const file of pendingMigrations) {
      const filepath = path.join(config.migrationsDir, file);
      await applyMigration(client, filepath, file);
    }
    
    log(`成功应用了 ${pendingMigrations.length} 个迁移`);
    
  } catch (error) {
    log(`迁移应用失败: ${error.message}`, 'error');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
};

// 回滚最后一个迁移
const rollbackLastMigration = async () => {
  log('开始回滚最后一个迁移...');
  
  const pool = new Pool(config);
  const client = await pool.connect();
  
  try {
    const appliedMigrations = await getAppliedMigrations(client);
    
    if (appliedMigrations.length === 0) {
      log('没有已应用的迁移可以回滚');
      return;
    }
    
    const lastMigration = appliedMigrations[appliedMigrations.length - 1];
    const migrationId = lastMigration.migration_id;
    
    // TODO: 实现回滚逻辑
    // 需要为每个迁移创建对应的回滚文件
    log(`回滚迁移: ${migrationId} (功能待实现)`);
    
    // 从迁移记录中删除
    await client.query('DELETE FROM migrations WHERE migration_id = $1', [migrationId]);
    
    log(`已回滚迁移: ${migrationId}`);
    
  } catch (error) {
    log(`回滚失败: ${error.message}`, 'error');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
};

// 生成迁移文件模板
const generateMigration = (name) => {
  const timestamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0];
  const filename = `${timestamp}_${name}.sql`;
  const filepath = path.join(config.migrationsDir, filename);
  
  if (!fs.existsSync(config.migrationsDir)) {
    fs.mkdirSync(config.migrationsDir, { recursive: true });
  }
  
  const template = `-- Migration: ${name}
-- Created at: ${new Date().toISOString()}

-- Up migration (apply changes)

-- Down migration (rollback changes)
-- 注意：回滚逻辑需要谨慎编写，确保数据安全
`;
  
  fs.writeFileSync(filepath, template);
  log(`生成迁移文件: ${filename}`);
  return filepath;
};

// 显示迁移状态
const showMigrationStatus = async () => {
  const pool = new Pool(config);
  const client = await pool.connect();
  
  try {
    await createMigrationsTable(client);
    
    const appliedMigrations = await getAppliedMigrations(client);
    const migrationFiles = getMigrationFiles();
    
    log('迁移状态:');
    log(`已应用的迁移: ${appliedMigrations.length}`);
    log(`可用的迁移文件: ${migrationFiles.length}`);
    log(`待应用的迁移: ${migrationFiles.length - appliedMigrations.length}`);
    
    if (appliedMigrations.length > 0) {
      log('已应用的迁移列表:');
      appliedMigrations.forEach((migration, index) => {
        log(`  ${index + 1}. ${migration.migration_id} (${migration.applied_at})`);
      });
    }
    
    const pendingMigrations = migrationFiles.filter(file => {
      const migrationId = file.replace('.sql', '');
      return !appliedMigrations.some(m => m.migration_id === migrationId);
    });
    
    if (pendingMigrations.length > 0) {
      log('待应用的迁移列表:');
      pendingMigrations.forEach((file, index) => {
        log(`  ${index + 1}. ${file}`);
      });
    }
    
  } catch (error) {
    log(`获取迁移状态失败: ${error.message}`, 'error');
  } finally {
    client.release();
    await pool.end();
  }
};

// 主函数
const main = async () => {
  const args = process.argv.slice(2);
  const command = args[0] || 'status';
  
  try {
    switch (command) {
      case 'up':
        await applyAllMigrations();
        break;
      case 'down':
        await rollbackLastMigration();
        break;
      case 'status':
        await showMigrationStatus();
        break;
      case 'generate':
        const name = args[1];
        if (!name) {
          log('请提供迁移名称，例如: npm run migrate generate add_users_table', 'error');
          process.exit(1);
        }
        generateMigration(name);
        break;
      default:
        log(`未知命令: ${command}`, 'error');
        log('可用命令: up, down, status, generate');
        process.exit(1);
    }
  } catch (error) {
    log(`迁移操作失败: ${error.message}`, 'error');
    process.exit(1);
  }
};

// 运行主函数
if (require.main === module) {
  main().catch(error => {
    log(`脚本执行失败: ${error.message}`, 'error');
    process.exit(1);
  });
}

module.exports = {
  applyAllMigrations,
  rollbackLastMigration,
  showMigrationStatus,
  generateMigration
};