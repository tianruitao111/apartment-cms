#!/bin/bash

# ==================== 第一阶段环境配置脚本 ====================
# 用途：自动配置开发环境，安装依赖，初始化数据库
# 使用方法：chmod +x setup-phase1.sh && ./setup-phase1.sh

set -e  # 遇到错误立即退出

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 打印带颜色的消息
print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_header() {
    echo ""
    echo "=========================================="
    echo "  $1"
    echo "=========================================="
    echo ""
}

# 检查命令是否存在
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# 检查端口是否被占用
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null 2>&1; then
        return 0
    else
        return 1
    fi
}

# 主函数
main() {
    print_header "第一阶段环境配置"
    
    # 1. 检查系统环境
    print_info "检查系统环境..."
    
    # 检查Node.js
    if command_exists node; then
        NODE_VERSION=$(node -v)
        print_success "Node.js 已安装: $NODE_VERSION"
    else
        print_error "Node.js 未安装，请先安装 Node.js 18+!"
        exit 1
    fi
    
    # 检查npm
    if command_exists npm; then
        NPM_VERSION=$(npm -v)
        print_success "npm 已安装: $NPM_VERSION"
    else
        print_error "npm 未安装!"
        exit 1
    fi
    
    # 2. 检查PostgreSQL
    print_info "检查 PostgreSQL..."
    if command_exists psql; then
        PG_VERSION=$(psql --version)
        print_success "PostgreSQL 已安装: $PG_VERSION"
    else
        print_warning "PostgreSQL 未安装"
        read -p "是否安装 PostgreSQL? (y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            if [[ "$OSTYPE" == "darwin"* ]]; then
                # macOS
                print_info "使用 Homebrew 安装 PostgreSQL..."
                brew install postgresql@14
                brew services start postgresql@14
            elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
                # Linux
                print_info "使用 apt 安装 PostgreSQL..."
                sudo apt-get update
                sudo apt-get install -y postgresql postgresql-contrib
                sudo systemctl start postgresql
            fi
            print_success "PostgreSQL 安装完成"
        else
            print_warning "跳过 PostgreSQL 安装，将使用 SQLite"
        fi
    fi
    
    # 3. 检查Redis
    print_info "检查 Redis..."
    if command_exists redis-cli; then
        REDIS_VERSION=$(redis-cli --version)
        print_success "Redis 已安装: $REDIS_VERSION"
    else
        print_warning "Redis 未安装"
        read -p "是否安装 Redis? (y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            if [[ "$OSTYPE" == "darwin"* ]]; then
                # macOS
                print_info "使用 Homebrew 安装 Redis..."
                brew install redis
                brew services start redis
            elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
                # Linux
                print_info "使用 apt 安装 Redis..."
                sudo apt-get update
                sudo apt-get install -y redis-server
                sudo systemctl start redis
            fi
            print_success "Redis 安装完成"
        else
            print_warning "跳过 Redis 安装，缓存功能将受限"
        fi
    fi
    
    # 4. 安装项目依赖
    print_header "安装项目依赖"
    
    # 后端依赖
    print_info "安装后端依赖..."
    cd "$(dirname "$0")/.."
    npm install
    print_success "后端依赖安装完成"
    
    # 前端依赖
    print_info "安装前端依赖..."
    cd ..
    npm install
    print_success "前端依赖安装完成"
    
    # 5. 配置环境变量
    print_header "配置环境变量"
    
    cd backend
    if [ ! -f .env ]; then
        print_info "创建 .env 文件..."
        cp .env.example .env
        print_success ".env 文件创建完成"
        print_warning "请编辑 .env 文件，填写必要的配置信息"
    else
        print_info ".env 文件已存在"
    fi
    
    # 6. 初始化数据库
    print_header "初始化数据库"
    
    if command_exists psql; then
        read -p "是否初始化 PostgreSQL 数据库? (y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            print_info "创建数据库..."
            
            # 读取配置
            DB_NAME=$(grep DB_NAME .env | cut -d '=' -f2)
            DB_USER=$(grep DB_USER .env | cut -d '=' -f2)
            
            # 创建数据库
            psql -U postgres -c "CREATE DATABASE $DB_NAME;" 2>/dev/null || print_warning "数据库可能已存在"
            
            # 执行SQL脚本
            if [ -f database/schema.sql ]; then
                print_info "执行数据库脚本..."
                psql -U $DB_USER -d $DB_NAME -f database/schema.sql
                print_success "数据库初始化完成"
            fi
        fi
    else
        print_info "使用 SQLite 数据库"
        if [ -f scripts/initDatabase.js ]; then
            print_info "初始化 SQLite 数据库..."
            node scripts/initDatabase.js
            print_success "SQLite 数据库初始化完成"
        fi
    fi
    
    # 7. 检查端口占用
    print_header "检查端口占用"
    
    BACKEND_PORT=3006
    FRONTEND_PORT=5173
    
    if check_port $BACKEND_PORT; then
        print_warning "端口 $BACKEND_PORT 已被占用"
    else
        print_success "端口 $BACKEND_PORT 可用"
    fi
    
    if check_port $FRONTEND_PORT; then
        print_warning "端口 $FRONTEND_PORT 已被占用"
    else
        print_success "端口 $FRONTEND_PORT 可用"
    fi
    
    # 8. 创建必要的目录
    print_header "创建必要的目录"
    
    mkdir -p uploads/properties
    mkdir -p uploads/tenants
    mkdir -p uploads/contracts
    mkdir -p logs
    mkdir -p backups
    
    print_success "目录创建完成"
    
    # 9. 测试连接
    print_header "测试服务连接"
    
    # 测试PostgreSQL
    if command_exists psql; then
        DB_NAME=$(grep DB_NAME .env | cut -d '=' -f2)
        DB_USER=$(grep DB_USER .env | cut -d '=' -f2)
        if psql -U $DB_USER -d $DB_NAME -c "SELECT 1;" >/dev/null 2>&1; then
            print_success "PostgreSQL 连接成功"
        else
            print_warning "PostgreSQL 连接失败，请检查配置"
        fi
    fi
    
    # 测试Redis
    if command_exists redis-cli; then
        if redis-cli ping >/dev/null 2>&1; then
            print_success "Redis 连接成功"
        else
            print_warning "Redis 连接失败，请检查服务状态"
        fi
    fi
    
    # 10. 完成提示
    print_header "配置完成"
    
    echo ""
    print_success "第一阶段环境配置完成！"
    echo ""
    print_info "下一步操作："
    echo "  1. 编辑 backend/.env 文件，配置必要的参数"
    echo "  2. 启动后端服务: cd backend && npm run dev"
    echo "  3. 启动前端服务: npm run dev"
    echo "  4. 访问 http://localhost:5173"
    echo ""
    print_info "数据库迁移（可选）："
    echo "  如需从 SQLite 迁移到 PostgreSQL："
    echo "  cd backend && node scripts/migrate-to-postgresql.js"
    echo ""
    print_info "查看开发进度："
    echo "  cat PHASE1_PROGRESS.md"
    echo ""
    
    # 询问是否立即启动
    read -p "是否立即启动开发服务器? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_info "启动后端服务..."
        cd backend
        npm run dev &
        BACKEND_PID=$!
        
        sleep 3
        
        print_info "启动前端服务..."
        cd ..
        npm run dev &
        FRONTEND_PID=$!
        
        echo ""
        print_success "服务已启动！"
        print_info "后端服务: http://localhost:$BACKEND_PORT"
        print_info "前端服务: http://localhost:$FRONTEND_PORT"
        echo ""
        print_warning "按 Ctrl+C 停止服务"
        
        # 等待用户中断
        wait
    fi
}

# 捕获中断信号
trap 'print_warning "配置已中断"; exit 1' INT TERM

# 运行主函数
main

exit 0
