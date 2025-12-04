#!/bin/bash

###############################################################################
# 公寓管家SaaS系统 - 自动化部署脚本
# 用途：一键部署应用到生产环境
###############################################################################

set -e  # 遇到错误立即退出

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 配置变量
APP_NAME="apartment-manager"
DEPLOY_USER="deploy"
DEPLOY_PATH="/var/www/${APP_NAME}"
BACKUP_PATH="/var/backups/${APP_NAME}"
LOG_FILE="/var/log/${APP_NAME}/deploy.log"

# 打印日志
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1" | tee -a ${LOG_FILE}
}

error() {
    echo -e "${RED}[ERROR]${NC} $1" | tee -a ${LOG_FILE}
    exit 1
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1" | tee -a ${LOG_FILE}
}

# 检查是否为root用户
check_root() {
    if [ "$EUID" -ne 0 ]; then
        error "请使用root用户或sudo运行此脚本"
    fi
}

# 检查必要的命令
check_commands() {
    log "检查必要的命令..."
    
    local commands=("git" "node" "npm" "mysql" "redis-cli" "nginx")
    for cmd in "${commands[@]}"; do
        if ! command -v $cmd &> /dev/null; then
            error "命令 $cmd 未找到，请先安装"
        fi
    done
    
    log "✓ 所有必要命令已安装"
}

# 备份当前版本
backup_current() {
    log "备份当前版本..."
    
    if [ -d "${DEPLOY_PATH}" ]; then
        local backup_name="${APP_NAME}_$(date +%Y%m%d_%H%M%S)"
        mkdir -p ${BACKUP_PATH}
        tar -czf "${BACKUP_PATH}/${backup_name}.tar.gz" -C ${DEPLOY_PATH} .
        log "✓ 备份完成: ${backup_name}.tar.gz"
    else
        warning "部署目录不存在，跳过备份"
    fi
}

# 拉取最新代码
pull_code() {
    log "拉取最新代码..."
    
    if [ -d "${DEPLOY_PATH}/.git" ]; then
        cd ${DEPLOY_PATH}
        git fetch origin
        git reset --hard origin/master
        log "✓ 代码更新完成"
    else
        error "Git仓库不存在"
    fi
}

# 安装依赖
install_dependencies() {
    log "安装依赖..."
    
    cd ${DEPLOY_PATH}/backend
    npm ci --only=production
    log "✓ 依赖安装完成"
}

# 构建应用
build_app() {
    log "构建应用..."
    
    cd ${DEPLOY_PATH}/backend
    npm run build
    
    cd ${DEPLOY_PATH}
    npm run build
    
    log "✓ 应用构建完成"
}

# 数据库迁移
migrate_database() {
    log "执行数据库迁移..."
    
    cd ${DEPLOY_PATH}/backend
    
    # 检查是否有新的迁移文件
    if [ -d "database/migrations" ]; then
        for file in database/migrations/*.sql; do
            if [ -f "$file" ]; then
                mysql -u${DB_USER} -p${DB_PASSWORD} ${DB_NAME} < "$file"
                log "✓ 执行迁移: $(basename $file)"
            fi
        done
    fi
    
    log "✓ 数据库迁移完成"
}

# 重启服务
restart_services() {
    log "重启服务..."
    
    # 重启Node.js应用
    pm2 restart ${APP_NAME} || pm2 start ${DEPLOY_PATH}/backend/dist/app.js --name ${APP_NAME}
    
    # 重启Nginx
    nginx -t && systemctl reload nginx
    
    log "✓ 服务重启完成"
}

# 健康检查
health_check() {
    log "执行健康检查..."
    
    local max_attempts=30
    local attempt=0
    
    while [ $attempt -lt $max_attempts ]; do
        if curl -f http://localhost:3000/health > /dev/null 2>&1; then
            log "✓ 健康检查通过"
            return 0
        fi
        
        attempt=$((attempt + 1))
        sleep 2
    done
    
    error "健康检查失败"
}

# 清理旧备份
cleanup_old_backups() {
    log "清理旧备份..."
    
    # 保留最近7天的备份
    find ${BACKUP_PATH} -name "${APP_NAME}_*.tar.gz" -mtime +7 -delete
    
    log "✓ 旧备份清理完成"
}

# 发送部署通知
send_notification() {
    log "发送部署通知..."
    
    # 这里可以集成钉钉、企业微信等通知
    # curl -X POST "https://your-webhook-url" -d "部署完成"
    
    log "✓ 通知发送完成"
}

# 回滚到上一个版本
rollback() {
    log "开始回滚..."
    
    local latest_backup=$(ls -t ${BACKUP_PATH}/${APP_NAME}_*.tar.gz | head -1)
    
    if [ -z "$latest_backup" ]; then
        error "没有找到备份文件"
    fi
    
    # 停止服务
    pm2 stop ${APP_NAME}
    
    # 恢复备份
    rm -rf ${DEPLOY_PATH}/*
    tar -xzf "$latest_backup" -C ${DEPLOY_PATH}
    
    # 重启服务
    pm2 start ${APP_NAME}
    
    log "✓ 回滚完成"
}

# 主函数
main() {
    log "========================================="
    log "开始部署 ${APP_NAME}"
    log "========================================="
    
    check_root
    check_commands
    backup_current
    pull_code
    install_dependencies
    build_app
    migrate_database
    restart_services
    health_check
    cleanup_old_backups
    send_notification
    
    log "========================================="
    log "部署完成！"
    log "========================================="
}

# 处理命令行参数
case "${1:-deploy}" in
    deploy)
        main
        ;;
    rollback)
        rollback
        ;;
    *)
        echo "用法: $0 {deploy|rollback}"
        exit 1
        ;;
esac
