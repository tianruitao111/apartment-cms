#!/bin/bash

###############################################################################
# 系统监控脚本
# 用途：监控服务器和应用状态，异常时发送告警
###############################################################################

# 配置
APP_NAME="apartment-manager"
ALERT_EMAIL="admin@example.com"
ALERT_WEBHOOK="https://your-webhook-url"

# 阈值配置
CPU_THRESHOLD=80
MEMORY_THRESHOLD=80
DISK_THRESHOLD=80
API_RESPONSE_THRESHOLD=2000  # 毫秒

# 检查CPU使用率
check_cpu() {
    local cpu_usage=$(top -bn1 | grep "Cpu(s)" | sed "s/.*, *\([0-9.]*\)%* id.*/\1/" | awk '{print 100 - $1}')
    local cpu_int=${cpu_usage%.*}
    
    if [ $cpu_int -gt $CPU_THRESHOLD ]; then
        send_alert "CPU使用率过高: ${cpu_usage}%"
    fi
}

# 检查内存使用率
check_memory() {
    local memory_usage=$(free | grep Mem | awk '{print ($3/$2) * 100.0}')
    local memory_int=${memory_usage%.*}
    
    if [ $memory_int -gt $MEMORY_THRESHOLD ]; then
        send_alert "内存使用率过高: ${memory_usage}%"
    fi
}

# 检查磁盘使用率
check_disk() {
    local disk_usage=$(df -h / | awk 'NR==2 {print $5}' | sed 's/%//')
    
    if [ $disk_usage -gt $DISK_THRESHOLD ]; then
        send_alert "磁盘使用率过高: ${disk_usage}%"
    fi
}

# 检查应用状态
check_app() {
    if ! pm2 list | grep -q "${APP_NAME}.*online"; then
        send_alert "应用 ${APP_NAME} 未运行"
    fi
}

# 检查API响应时间
check_api_response() {
    local response_time=$(curl -o /dev/null -s -w '%{time_total}\n' http://localhost:3000/health | awk '{print $1*1000}')
    local response_int=${response_time%.*}
    
    if [ $response_int -gt $API_RESPONSE_THRESHOLD ]; then
        send_alert "API响应时间过长: ${response_time}ms"
    fi
}

# 检查数据库连接
check_database() {
    if ! mysql -u${DB_USER} -p${DB_PASSWORD} -e "SELECT 1" > /dev/null 2>&1; then
        send_alert "数据库连接失败"
    fi
}

# 检查Redis连接
check_redis() {
    if ! redis-cli -a ${REDIS_PASSWORD} ping > /dev/null 2>&1; then
        send_alert "Redis连接失败"
    fi
}

# 发送告警
send_alert() {
    local message=$1
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    
    echo "[${timestamp}] ALERT: ${message}"
    
    # 发送邮件告警
    echo "${message}" | mail -s "[${APP_NAME}] 系统告警" ${ALERT_EMAIL}
    
    # 发送Webhook告警
    curl -X POST ${ALERT_WEBHOOK} \
        -H "Content-Type: application/json" \
        -d "{\"text\":\"[${APP_NAME}] ${message}\"}"
}

# 主函数
main() {
    check_cpu
    check_memory
    check_disk
    check_app
    check_api_response
    check_database
    check_redis
}

main
