#!/usr/bin/env node

/**
 * 数据库备份脚本
 * 支持全量备份和增量备份
 */

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const util = require('util');
const execAsync = util.promisify(exec);

// 配置
const config = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'apartment_management',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  backupDir: process.env.BACKUP_DIR || path.join(__dirname, '..', 'backups'),
  retentionDays: parseInt(process.env.BACKUP_RETENTION_DAYS || '30')
};

// 日志函数
const log = (message, type = 'info') => {
  const timestamp = new Date().toISOString();
  const prefix = type === 'error' ? '❌' : type === 'warning' ? '⚠️' : '✅';
  console.log(`[${timestamp}] ${prefix} ${message}`);
};

// 确保备份目录存在
const ensureBackupDir = () => {
  if (!fs.existsSync(config.backupDir)) {
    fs.mkdirSync(config.backupDir, { recursive: true });
    log(`创建备份目录: ${config.backupDir}`);
  }
};

// 全量备份
const fullBackup = async () => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `full_backup_${timestamp}.sql`;
  const filepath = path.join(config.backupDir, filename);
  
  const command = `pg_dump \
    --host=${config.host} \
    --port=${config.port} \
    --username=${config.user} \
    --dbname=${config.database} \
    --format=plain \
    --file="${filepath}" \
    --verbose`;
  
  const env = {
    ...process.env,
    PGPASSWORD: config.password
  };
  
  try {
    log(`开始全量备份: ${filename}`);
    await execAsync(command, { env });
    log(`全量备份完成: ${filepath}`);
    return filepath;
  } catch (error) {
    log(`全量备份失败: ${error.message}`, 'error');
    throw error;
  }
};

// 增量备份（基于WAL日志）
const incrementalBackup = async () => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `incremental_backup_${timestamp}.tar`;
  const filepath = path.join(config.backupDir, filename);
  
  // 检查是否启用了WAL归档
  const pool = new Pool({
    host: config.host,
    port: config.port,
    database: config.database,
    user: config.user,
    password: config.password
  });
  
  try {
    // 创建基础备份
    const command = `pg_basebackup \
      --host=${config.host} \
      --port=${config.port} \
      --username=${config.user} \
      --pgdata="${filepath}" \
      --format=tar \
      --progress \
      --verbose`;
    
    const env = {
      ...process.env,
      PGPASSWORD: config.password
    };
    
    log(`开始增量备份: ${filename}`);
    await execAsync(command, { env });
    log(`增量备份完成: ${filepath}`);
    return filepath;
  } catch (error) {
    log(`增量备份失败: ${error.message}`, 'error');
    throw error;
  } finally {
    await pool.end();
  }
};

// 数据导出（特定表）
const exportData = async (tables = []) => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `data_export_${timestamp}.sql`;
  const filepath = path.join(config.backupDir, filename);
  
  let tableOptions = '';
  if (tables.length > 0) {
    tableOptions = `--table=${tables.join(' --table=')}`;
  }
  
  const command = `pg_dump \
    --host=${config.host} \
    --port=${config.port} \
    --username=${config.user} \
    --dbname=${config.database} \
    --format=plain \
    --data-only \
    ${tableOptions} \
    --file="${filepath}"`;
  
  const env = {
    ...process.env,
    PGPASSWORD: config.password
  };
  
  try {
    log(`开始数据导出: ${filename}`);
    await execAsync(command, { env });
    log(`数据导出完成: ${filepath}`);
    return filepath;
  } catch (error) {
    log(`数据导出失败: ${error.message}`, 'error');
    throw error;
  }
};

// 清理过期备份
const cleanupOldBackups = async () => {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - config.retentionDays);
  
  try {
    const files = fs.readdirSync(config.backupDir);
    let deletedCount = 0;
    
    for (const file of files) {
      const filepath = path.join(config.backupDir, file);
      const stats = fs.statSync(filepath);
      
      if (stats.mtime < cutoffDate) {
        fs.unlinkSync(filepath);
        deletedCount++;
        log(`删除过期备份: ${file}`);
      }
    }
    
    log(`清理完成，删除了 ${deletedCount} 个过期备份文件`);
  } catch (error) {
    log(`清理备份文件失败: ${error.message}`, 'error');
  }
};

// 备份统计信息
const getBackupStats = () => {
  try {
    const files = fs.readdirSync(config.backupDir);
    const fullBackups = files.filter(f => f.startsWith('full_backup_'));
    const incrementalBackups = files.filter(f => f.startsWith('incremental_backup_'));
    const dataExports = files.filter(f => f.startsWith('data_export_'));
    
    let totalSize = 0;
    files.forEach(file => {
      const filepath = path.join(config.backupDir, file);
      const stats = fs.statSync(filepath);
      totalSize += stats.size;
    });
    
    return {
      totalFiles: files.length,
      fullBackups: fullBackups.length,
      incrementalBackups: incrementalBackups.length,
      dataExports: dataExports.length,
      totalSize: (totalSize / 1024 / 1024).toFixed(2) + ' MB'
    };
  } catch (error) {
    log(`获取备份统计失败: ${error.message}`, 'error');
    return null;
  }
};

// 主函数
const main = async () => {
  log('开始数据库备份...');
  
  ensureBackupDir();
  
  const args = process.argv.slice(2);
  const backupType = args[0] || 'full';
  
  try {
    let backupPath;
    
    switch (backupType) {
      case 'full':
        backupPath = await fullBackup();
        break;
      case 'incremental':
        backupPath = await incrementalBackup();
        break;
      case 'data':
        const tables = args.slice(1);
        backupPath = await exportData(tables);
        break;
      default:
        log(`未知的备份类型: ${backupType}`, 'error');
        process.exit(1);
    }
    
    // 清理过期备份
    await cleanupOldBackups();
    
    // 显示统计信息
    const stats = getBackupStats();
    if (stats) {
      log('备份统计信息:');
      log(`  总文件数: ${stats.totalFiles}`);
      log(`  全量备份: ${stats.fullBackups}`);
      log(`  增量备份: ${stats.incrementalBackups}`);
      log(`  数据导出: ${stats.dataExports}`);
      log(`  总大小: ${stats.totalSize}`);
    }
    
    log(`备份完成: ${backupPath}`);
    
  } catch (error) {
    log(`备份过程失败: ${error.message}`, 'error');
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
  fullBackup,
  incrementalBackup,
  exportData,
  cleanupOldBackups,
  getBackupStats
};