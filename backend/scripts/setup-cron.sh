#!/bin/bash

# ============================================
# 定时任务配置脚本
# ============================================

echo "配置定时任务..."

# 获取项目路径
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# 创建临时crontab文件
TEMP_CRON=$(mktemp)

# 导出当前crontab
crontab -l > "$TEMP_CRON" 2>/dev/null || true

# 添加定时任务
echo "" >> "$TEMP_CRON"
echo "# 公寓管家SaaS系统定时任务" >> "$TEMP_CRON"
echo "" >> "$TEMP_CRON"

# 每天凌晨1点生成统计数据
echo "0 1 * * * cd $PROJECT_DIR && node scripts/generate-daily-stats.js >> logs/cron-stats.log 2>&1" >> "$TEMP_CRON"

# 每小时标记过期数据
echo "0 * * * * cd $PROJECT_DIR && node scripts/mark-expired.js >> logs/cron-expired.log 2>&1" >> "$TEMP_CRON"

# 每天凌晨2点备份数据库
echo "0 2 * * * cd $PROJECT_DIR && node scripts/backup-database.js >> logs/cron-backup.log 2>&1" >> "$TEMP_CRON"

# 每周一凌晨3点清理日志
echo "0 3 * * 1 cd $PROJECT_DIR && node scripts/clean-logs.js >> logs/cron-clean.log 2>&1" >> "$TEMP_CRON"

# 安装新的crontab
crontab "$TEMP_CRON"

# 删除临时文件
rm "$TEMP_CRON"

echo "✅ 定时任务配置完成！"
echo ""
echo "已配置的定时任务："
echo "1. 每天凌晨1点 - 生成统计数据"
echo "2. 每小时 - 标记过期数据"
echo "3. 每天凌晨2点 - 备份数据库"
echo "4. 每周一凌晨3点 - 清理日志"
echo ""
echo "查看定时任务："
echo "  crontab -l"
echo ""
echo "查看日志："
echo "  tail -f logs/cron-stats.log"
echo "  tail -f logs/cron-expired.log"
