# 🚀 本地快速部署指南

由于 Docker 镜像下载较慢，这里提供本地直接运行的方案。

## 📋 前置要求

- ✅ Node.js (已安装)
- ✅ npm (已安装)
- ⚠️ MySQL (可选，可使用 SQLite)
- ⚠️ Redis (可选)

---

## 🎯 方案一：最简单部署（推荐）

### 1. 安装前端依赖并启动

```bash
cd "/Users/tianmaxingkong/Desktop/开发小程序/copy-of-公寓管家-cms (2)"

# 安装依赖
npm install

# 启动前端开发服务器
npm run dev
```

前端将在 `http://localhost:5173` 运行

### 2. 安装后端依赖并启动

打开新终端窗口：

```bash
cd "/Users/tianmaxingkong/Desktop/开发小程序/copy-of-公寓管家-cms (2)/backend"

# 安装依赖
npm install

# 启动后端服务器
npm run dev
```

后端将在 `http://localhost:3006` 运行

### 3. 访问系统

打开浏览器访问：`http://localhost:5173`

---

## 🎯 方案二：完整部署（带数据库）

### 1. 安装 MySQL

```bash
# 使用 Homebrew 安装
brew install mysql

# 启动 MySQL
brew services start mysql

# 设置 root 密码
mysql_secure_installation
```

### 2. 创建数据库

```bash
mysql -u root -p

# 在 MySQL 中执行
CREATE DATABASE apartment_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'apartment_user'@'localhost' IDENTIFIED BY 'apartment_pass123';
GRANT ALL PRIVILEGES ON apartment_management.* TO 'apartment_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 3. 导入数据库结构

```bash
cd "/Users/tianmaxingkong/Desktop/开发小程序/copy-of-公寓管家-cms (2)/backend"

# 导入基础表结构
mysql -u apartment_user -p apartment_management < database/schema.sql

# 导入第三阶段表结构
mysql -u apartment_user -p apartment_management < database/phase3-schema.sql

# 导入第四阶段表结构
mysql -u apartment_user -p apartment_management < database/phase4-schema.sql
```

### 4. 配置环境变量

编辑 `backend/.env` 文件：

```bash
# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_NAME=apartment_management
DB_USER=apartment_user
DB_PASSWORD=apartment_pass123

# 其他配置保持不变
PORT=3006
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

### 5. 启动服务

```bash
# 启动后端
cd backend
npm install
npm run dev

# 启动前端（新终端）
cd ..
npm install
npm run dev
```

---

## 🎯 方案三：安装 Redis（可选）

### 1. 安装 Redis

```bash
brew install redis
```

### 2. 启动 Redis

```bash
# 启动 Redis 服务
brew services start redis

# 或者前台运行
redis-server
```

### 3. 测试 Redis

```bash
redis-cli ping
# 应该返回：PONG
```

### 4. 更新环境变量

编辑 `backend/.env`：

```bash
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
```

---

## 📊 服务状态检查

### 检查端口占用

```bash
# 检查前端端口
lsof -i :5173

# 检查后端端口
lsof -i :3006

# 检查 MySQL
lsof -i :3306

# 检查 Redis
lsof -i :6379
```

### 查看服务日志

```bash
# 后端日志
cd backend
npm run dev

# 前端日志
npm run dev
```

---

## 🔧 常见问题

### Q1: 端口被占用

```bash
# 杀死占用端口的进程
kill -9 $(lsof -t -i:5173)
kill -9 $(lsof -t -i:3006)
```

### Q2: MySQL 连接失败

```bash
# 检查 MySQL 是否运行
brew services list | grep mysql

# 重启 MySQL
brew services restart mysql
```

### Q3: 依赖安装失败

```bash
# 清除缓存重新安装
rm -rf node_modules package-lock.json
npm install
```

### Q4: TypeScript 编译错误

```bash
# 重新构建
cd backend
npm run build
```

---

## 🎊 快速启动脚本

创建一个启动脚本 `start.sh`：

```bash
#!/bin/bash

echo "🚀 启动公寓管家 SaaS 系统..."

# 启动后端
cd backend
npm run dev &
BACKEND_PID=$!

# 等待后端启动
sleep 3

# 启动前端
cd ..
npm run dev &
FRONTEND_PID=$!

echo "✅ 服务已启动！"
echo "前端: http://localhost:5173"
echo "后端: http://localhost:3006"
echo ""
echo "按 Ctrl+C 停止所有服务"

# 等待用户中断
wait
```

使用方法：

```bash
chmod +x start.sh
./start.sh
```

---

## 📞 需要帮助？

如果遇到问题，请检查：

1. Node.js 版本是否 >= 14
2. 端口 5173 和 3006 是否被占用
3. 数据库连接配置是否正确
4. 环境变量文件 `.env` 是否存在

---

## 🎯 下一步

系统启动后，您可以：

1. 访问前端页面：`http://localhost:5173`
2. 测试 API 接口：`http://localhost:3006/api/v1/health`
3. 查看 API 文档：`http://localhost:3006/api-docs`
4. 开始开发和测试功能

祝您使用愉快！🎉
