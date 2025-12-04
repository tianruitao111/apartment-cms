#!/bin/bash

# 公寓管家 SaaS 系统 - 停止服务脚本

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 项目根目录
PROJECT_ROOT="/Users/tianmaxingkong/Desktop/开发小程序/copy-of-公寓管家-cms (2)"

echo -e "${BLUE}🛑 停止公寓管家 SaaS 系统${NC}"
echo "================================"

# 读取 PID 文件并停止进程
stop_service() {
    local service_name=$1
    local pid_file="$PROJECT_ROOT/logs/${service_name}.pid"
    
    if [ -f "$pid_file" ]; then
        local pid=$(cat "$pid_file")
        if ps -p $pid > /dev/null 2>&1; then
            echo -e "${YELLOW}停止 ${service_name} 服务 (PID: $pid)...${NC}"
            kill $pid 2>/dev/null || kill -9 $pid 2>/dev/null
            rm "$pid_file"
            echo -e "${GREEN}✅ ${service_name} 服务已停止${NC}"
        else
            echo -e "${YELLOW}⚠️  ${service_name} 服务未运行${NC}"
            rm "$pid_file"
        fi
    else
        echo -e "${YELLOW}⚠️  未找到 ${service_name} PID 文件${NC}"
    fi
}

# 停止后端服务
stop_service "backend"

# 停止前端服务
stop_service "frontend"

# 额外检查端口占用
echo -e "\n${YELLOW}检查端口占用...${NC}"

kill_port() {
    local port=$1
    local pids=$(lsof -t -i:$port 2>/dev/null)
    if [ ! -z "$pids" ]; then
        echo -e "${YELLOW}发现端口 $port 仍被占用，正在清理...${NC}"
        echo "$pids" | xargs kill -9 2>/dev/null || true
        echo -e "${GREEN}✅ 端口 $port 已释放${NC}"
    else
        echo -e "${GREEN}✅ 端口 $port 未被占用${NC}"
    fi
}

kill_port 5173
kill_port 3006

echo ""
echo -e "${GREEN}================================${NC}"
echo -e "${GREEN}✅ 所有服务已停止${NC}"
echo -e "${GREEN}================================${NC}"
