#!/bin/bash

# 公寓管家SaaS系统启动脚本

echo "🚀 启动公寓管家SaaS系统..."
echo "=================================="

# 检查Node.js版本
echo "📋 检查环境..."
node_version=$(node -v)
echo "Node.js版本: $node_version"

# 检查npm版本
npm_version=$(npm -v)
echo "npm版本: $npm_version"

# 检查依赖是否安装
echo "📦 检查依赖..."
if [ ! -d "node_modules" ]; then
    echo "⚠️  未找到node_modules，正在安装依赖..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ 依赖安装失败"
        exit 1
    fi
    echo "✅ 依赖安装完成"
else
    echo "✅ 依赖已安装"
fi

# 检查环境变量文件
echo "🔧 检查环境配置..."
if [ ! -f ".env" ]; then
    echo "⚠️  未找到.env文件，创建默认配置..."
    cat > .env << EOF
# 数据库配置
DATABASE_URL=postgresql://username:password@localhost:5432/apartment_management

# Redis配置
REDIS_URL=redis://localhost:6379

# JWT密钥
JWT_SECRET=your-super-secret-jwt-key-here

# 服务器配置
PORT=3006
NODE_ENV=development

# 支付配置
WECHAT_PAY_APPID=your-wechat-appid
WECHAT_PAY_MCHID=your-wechat-mchid
WECHAT_PAY_KEY=your-wechat-pay-key
ALIPAY_APPID=your-alipay-appid
ALIPAY_PRIVATE_KEY=your-alipay-private-key
ALIPAY_PUBLIC_KEY=your-alipay-public-key

# 文件上传配置
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10mb

# 邮件配置（用于通知）
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EOF
    echo "✅ 默认.env文件已创建，请根据实际情况修改配置"
else
    echo "✅ 环境配置文件已存在"
fi

# 检查数据库连接
echo "🗄️  检查数据库..."
if command -v psql &> /dev/null; then
    echo "📊 PostgreSQL客户端可用"
else
    echo "⚠️  PostgreSQL客户端不可用，请确保PostgreSQL已安装"
fi

# 构建项目
echo "🔨 构建项目..."
npm run build
if [ $? -ne 0 ]; then
    echo "❌ 项目构建失败"
    exit 1
fi

# 启动服务器
echo "🌟 启动服务器..."
echo "=================================="

npm start

# 如果启动失败，尝试开发模式启动
if [ $? -ne 0 ]; then
    echo "⚠️  生产模式启动失败，尝试开发模式..."
    npm run dev
fi