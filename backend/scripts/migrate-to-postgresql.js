/**
 * SQLite到PostgreSQL数据迁移脚本
 * 使用方法: node scripts/migrate-to-postgresql.js
 */

const sqlite3 = require('sqlite3').verbose();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// 配置
const SQLITE_DB_PATH = path.join(__dirname, '../dev.db');
const PG_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'apartment_management',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || ''
};

// 需要迁移的表
const TABLES_TO_MIGRATE = [
  'users',
  'properties',
  'property_assets',
  'tenants',
  'contracts',
  'bills',
  'transactions',
  'maintenance_requests',
  'cleaning_tasks',
  'external_channels',
  'channel_listings',
  'marketing_campaigns',
  'smart_devices',
  'device_logs',
  'notifications',
  'operation_logs'
];

class DatabaseMigration {
  constructor() {
    this.sqliteDb = null;
    this.pgPool = null;
    this.stats = {
      totalTables: 0,
      migratedTables: 0,
      totalRows: 0,
      migratedRows: 0,
      errors: []
    };
  }

  /**
   * 初始化数据库连接
   */
  async initialize() {
    console.log('🔌 正在连接数据库...\n');

    // 连接SQLite
    this.sqliteDb = new sqlite3.Database(SQLITE_DB_PATH, (err) => {
      if (err) {
        console.error('❌ SQLite连接失败:', err);
        process.exit(1);
      }
      console.log('✅ SQLite连接成功');
    });

    // 连接PostgreSQL
    this.pgPool = new Pool(PG_CONFIG);
    try {
      await this.pgPool.query('SELECT NOW()');
      console.log('✅ PostgreSQL连接成功\n');
    } catch (err) {
      console.error('❌ PostgreSQL连接失败:', err);
      process.exit(1);
    }
  }

  /**
   * 获取SQLite表数据
   */
  getSQLiteData(tableName) {
    return new Promise((resolve, reject) => {
      this.sqliteDb.all(`SELECT * FROM ${tableName}`, [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  /**
   * 获取表结构
   */
  getTableSchema(tableName) {
    return new Promise((resolve, reject) => {
      this.sqliteDb.all(`PRAGMA table_info(${tableName})`, [], (err, columns) => {
        if (err) {
          reject(err);
        } else {
          resolve(columns);
        }
      });
    });
  }

  /**
   * 转换数据类型
   */
  convertValue(value, columnType) {
    if (value === null || value === undefined) {
      return null;
    }

    // 处理日期类型
    if (columnType.includes('TIMESTAMP') || columnType.includes('DATE')) {
      if (typeof value === 'string') {
        return new Date(value);
      }
      return value;
    }

    // 处理布尔类型
    if (columnType === 'BOOLEAN') {
      return value === 1 || value === true || value === 'true';
    }

    // 处理JSON类型
    if (columnType === 'JSON' || columnType === 'JSONB') {
      if (typeof value === 'string') {
        try {
          return JSON.parse(value);
        } catch {
          return value;
        }
      }
      return value;
    }

    // 处理数组类型
    if (columnType.includes('[]')) {
      if (typeof value === 'string') {
        try {
          return JSON.parse(value);
        } catch {
          return [value];
        }
      }
      if (Array.isArray(value)) {
        return value;
      }
      return [value];
    }

    return value;
  }

  /**
   * 迁移单个表
   */
  async migrateTable(tableName) {
    console.log(`\n📦 开始迁移表: ${tableName}`);

    try {
      // 获取表结构
      const schema = await this.getTableSchema(tableName);
      const columns = schema.map(col => col.name);

      // 获取数据
      const rows = await this.getSQLiteData(tableName);
      console.log(`   📊 找到 ${rows.length} 条记录`);

      if (rows.length === 0) {
        console.log(`   ⚠️  表 ${tableName} 为空，跳过迁移`);
        return;
      }

      // 清空PostgreSQL表（可选）
      if (process.env.CLEAR_BEFORE_MIGRATE === 'true') {
        await this.pgPool.query(`TRUNCATE TABLE ${tableName} CASCADE`);
        console.log(`   🗑️  已清空表 ${tableName}`);
      }

      // 批量插入数据
      let successCount = 0;
      let errorCount = 0;

      for (const row of rows) {
        try {
          // 构建插入语句
          const values = columns.map(col => row[col]);
          const placeholders = columns.map((_, i) => `$${i + 1}`).join(', ');
          const sql = `INSERT INTO ${tableName} (${columns.join(', ')}) VALUES (${placeholders}) ON CONFLICT DO NOTHING`;

          await this.pgPool.query(sql, values);
          successCount++;

          // 显示进度
          if (successCount % 100 === 0) {
            process.stdout.write(`\r   ⏳ 已迁移: ${successCount}/${rows.length}`);
          }
        } catch (err) {
          errorCount++;
          this.stats.errors.push({
            table: tableName,
            row: row,
            error: err.message
          });

          if (errorCount <= 5) {
            console.log(`\n   ⚠️  插入失败:`, err.message);
          }
        }
      }

      console.log(`\n   ✅ 表 ${tableName} 迁移完成: ${successCount} 成功, ${errorCount} 失败`);

      this.stats.migratedTables++;
      this.stats.migratedRows += successCount;

    } catch (err) {
      console.error(`\n   ❌ 表 ${tableName} 迁移失败:`, err);
      this.stats.errors.push({
        table: tableName,
        error: err.message
      });
    }
  }

  /**
   * 执行迁移
   */
  async migrate() {
    console.log('🚀 开始数据迁移...\n');
    console.log('=' .repeat(60));

    this.stats.totalTables = TABLES_TO_MIGRATE.length;

    for (const tableName of TABLES_TO_MIGRATE) {
      await this.migrateTable(tableName);
    }

    console.log('\n' + '='.repeat(60));
    console.log('\n📊 迁移统计:');
    console.log(`   总表数: ${this.stats.totalTables}`);
    console.log(`   成功迁移: ${this.stats.migratedTables}`);
    console.log(`   总记录数: ${this.stats.migratedRows}`);
    console.log(`   错误数: ${this.stats.errors.length}`);

    if (this.stats.errors.length > 0) {
      console.log('\n⚠️  错误详情:');
      this.stats.errors.slice(0, 10).forEach((err, i) => {
        console.log(`   ${i + 1}. 表: ${err.table}`);
        console.log(`      错误: ${err.error}`);
      });

      if (this.stats.errors.length > 10) {
        console.log(`   ... 还有 ${this.stats.errors.length - 10} 个错误`);
      }
    }

    console.log('\n✅ 数据迁移完成！\n');
  }

  /**
   * 验证迁移结果
   */
  async verify() {
    console.log('🔍 验证迁移结果...\n');

    for (const tableName of TABLES_TO_MIGRATE) {
      try {
        // 获取SQLite记录数
        const sqliteCount = await new Promise((resolve, reject) => {
          this.sqliteDb.get(`SELECT COUNT(*) as count FROM ${tableName}`, [], (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
          });
        });

        // 获取PostgreSQL记录数
        const pgResult = await this.pgPool.query(`SELECT COUNT(*) FROM ${tableName}`);
        const pgCount = parseInt(pgResult.rows[0].count);

        const status = sqliteCount === pgCount ? '✅' : '⚠️';
        console.log(`   ${status} ${tableName}: SQLite=${sqliteCount}, PostgreSQL=${pgCount}`);

      } catch (err) {
        console.log(`   ❌ ${tableName}: 验证失败 - ${err.message}`);
      }
    }

    console.log('\n✅ 验证完成！\n');
  }

  /**
   * 关闭连接
   */
  async close() {
    if (this.sqliteDb) {
      this.sqliteDb.close();
    }
    if (this.pgPool) {
      await this.pgPool.end();
    }
    console.log('🔌 数据库连接已关闭\n');
  }
}

// 主函数
async function main() {
  console.log('\n' + '='.repeat(60));
  console.log('  SQLite → PostgreSQL 数据迁移工具');
  console.log('='.repeat(60) + '\n');

  // 检查SQLite数据库文件
  if (!fs.existsSync(SQLITE_DB_PATH)) {
    console.error(`❌ SQLite数据库文件不存在: ${SQLITE_DB_PATH}`);
    process.exit(1);
  }

  const migration = new DatabaseMigration();

  try {
    // 初始化连接
    await migration.initialize();

    // 执行迁移
    await migration.migrate();

    // 验证结果
    await migration.verify();

  } catch (err) {
    console.error('\n❌ 迁移过程出错:', err);
    process.exit(1);
  } finally {
    // 关闭连接
    await migration.close();
  }

  console.log('🎉 迁移任务完成！\n');
}

// 运行迁移
if (require.main === module) {
  main().catch(err => {
    console.error('❌ 程序异常:', err);
    process.exit(1);
  });
}

module.exports = DatabaseMigration;
