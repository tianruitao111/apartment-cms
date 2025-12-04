#!/bin/bash

# 公寓管家 SaaS 系统 - 本地快速启动脚本

set -e

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 项目根目录
PROJECT_ROOT="/Users/tianmaxingkong/Desktop/开发小程序/copy-of-公寓管家-cms (2)"

echo -e "${BLUE}🚀 公寓管家 SaaS 系统 - 本地启动${NC}"
echo "================================"

# 检查 Node.js
echo -e "\n${YELLOW}[1/5] 检查 Node.js...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js 未安装${NC}"
    echo "请先安装 Node.js: brew install node"
    exit 1
fi
echo -e "${GREEN}✅ Node.js 版本: $(node -v)${NC}"

# 检查 npm
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm 未安装${NC}"
    exit 1
fi
echo -e "${GREEN}✅ npm 版本: $(npm -v)${NC}"

# 检查端口占用
echo -e "\n${YELLOW}[2/5] 检查端口占用...${NC}"

check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1 ; then
        echo -e "${YELLOW}⚠️  端口 $port 已被占用${NC}"
        read -p "是否杀死占用进程？(y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            kill -9 $(lsof -t -i:$port) 2>/dev/null || true
            echo -e "${GREEN}✅ 已释放端口 $port${NC}"
        else
            echo -e "${RED}❌ 请手动释放端口 $port${NC}"
            exit 1
        fi
    else
        echo -e "${GREEN}✅ 端口 $port 可用${NC}"
    fi
}

check_port 5173
check_port 3006

# 安装依赖
echo -e "\n${YELLOW}[3/5] 检查依赖...${NC}"

# 检查前端依赖
if [ ! -d "$PROJECT_ROOT/node_modules" ]; then
    echo -e "${YELLOW}正在安装前端依赖...${NC}"
    cd "$PROJECT_ROOT"
    npm install
    echo -e "${GREEN}✅ 前端依赖安装完成${NC}"
else
    echo -e "${GREEN}✅ 前端依赖已存在${NC}"
fi

# 检查后端依赖
if [ ! -d "$PROJECT_ROOT/backend/node_modules" ]; then
    echo -e "${YELLOW}正在安装后端依赖...${NC}"
    cd "$PROJECT_ROOT/backend"
    npm install
    echo -e "${GREEN}✅ 后端依赖安装完成${NC}"
else
    echo -e "${GREEN}✅ 后端依赖已存在${NC}"
fi

# 检查环境配置
echo -e "\n${YELLOW}[4/5] 检查环境配置...${NC}"
if [ ! -f "$PROJECT_ROOT/backend/.env" ]; then
    echo -e "${YELLOW}⚠️  .env 文件不存在，创建默认配置...${NC}"
    cat > "$PROJECT_ROOT/backend/.env" << 'EOF'
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=apartment_management
DB_USER=apartment_user
DB_PASSWORD=apartment_pass123

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Server Configuration
PORT=3006
NODE_ENV=development

# API Configuration
API_VERSION=v1

# CORS Configuration
CORS_ORIGIN=http://localhost:5173

# File Upload Configuration
UPLOAD_MAX_SIZE=10MB
UPLOAD_ALLOWED_TYPES=image/jpeg,image/png,image/gif,application/pdf

# Redis Configuration (Optional)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
EOF
    echo -e "${GREEN}✅ 已创建默认 .env 文件${NC}"
else
    echo -e "${GREEN}✅ .env 文件已存在${NC}"
fi

# 启动服务
echo -e "\n${YELLOW}[5/5] 启动服务...${NC}"

# 创建日志目录
mkdir -p "$PROJECT_ROOT/logs"

# 启动后端
echo -e "${BLUE}启动后端服务...${NC}"
cd "$PROJECT_ROOT/backend"
npm run dev > "$PROJECT_ROOT/logs/backend.log" 2>&1 &
BACKEND_PID=$!
echo -e "${GREEN}✅ 后端服务已启动 (PID: $BACKEND_PID)${NC}"

# 等待后端启动
echo -e "${YELLOW}等待后端服务就绪...${NC}"
sleep 5

# 检查后端是否启动成功
if ps -p $BACKEND_PID > /dev/null; then
    echo -e "${GREEN}✅ 后端服务运行正常${NC}"
else
    echo -e "${RED}❌ 后端服务启动失败${NC}"
    echo "查看日志: cat $PROJECT_ROOT/logs/backend.log"
    exit 1
fi

# 启动前端
echo -e "${BLUE}启动前端服务...${NC}"
cd "$PROJECT_ROOT"
npm run dev > "$PROJECT_ROOT/logs/frontend.log" 2>&1 &
FRONTEND_PID=$!
echo -e "${GREEN}✅ 前端服务已启动 (PID: $FRONTEND_PID)${NC}"

# 保存 PID
echo $BACKEND_PID > "$PROJECT_ROOT/logs/backend.pid"
echo $FRONTEND_PID > "$PROJECT_ROOT/logs/frontend.pid"

# 等待前端启动
sleep 3

echo ""
echo -e "${GREEN}================================${NC}"
echo -e "${GREEN}🎉 系统启动成功！${NC}"
echo -e "${GREEN}================================${NC}"
echo ""
echo -e "${BLUE}📱 前端地址:${NC} http://localhost:5173"
echo -e "${BLUE}🔌 后端地址:${NC} http://localhost:3006"
echo -e "${BLUE}📊 健康检查:${NC} http://localhost:3006/health"
echo ""
echo -e "${YELLOW}📝 日志文件:${NC}"
echo -e "   前端: $PROJECT_ROOT/logs/frontend.log"
echo -e "   后端: $PROJECT_ROOT/logs/backend.log"
echo ""
echo -e "${YELLOW}🛑 停止服务:${NC}"
echo -e "   ./stop-local.sh"
echo ""
echo -e "${YELLOW}💡 提示:${NC}"
echo -e "   - 服务在后台运行"
echo -e "   - 可以关闭此终端窗口"
echo -e "   - 使用 stop-local.sh 停止服务"
echo ""

# 询问是否打开浏览器
read -p "是否在浏览器中打开系统？(y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    open http://localhost:5173
fi

echo -e "${GREEN}✨ 启动完成！${NC}"
