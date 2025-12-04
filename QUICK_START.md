# 🚀 快速开始指南 - 第一阶段

## 📋 前置要求

### 必需软件
- ✅ Node.js 18+ 
- ✅ npm 或 yarn
- ⚠️ PostgreSQL 14+ (推荐，可选SQLite)
- ⚠️ Redis 6+ (推荐，可选)

### 可选软件
- Git
- Docker (用于容器化部署)
- VS Code (推荐IDE)

---

## 🎯 方式一：自动配置（推荐）

### 一键配置环境
```bash
# 进入项目目录
cd "/Users/tianmaxingkong/Desktop/开发小程序/copy-of-公寓管家-cms (2)"

# 运行配置脚本
cd backend/scripts
./setup-phase1.sh
```

脚本会自动完成：
- ✅ 检查系统环境
- ✅ 安装项目依赖
- ✅ 配置环境变量
- ✅ 初始化数据库
- ✅ 启动开发服务器

---

## 🔧 方式二：手动配置

### 1. 安装依赖

#### 后端依赖
```bash
cd backend
npm install
```

#### 前端依赖
```bash
cd ..
npm install
```

### 2. 配置环境变量

```bash
cd backend
cp .env.example .env
```

编辑 `.env` 文件，配置必要参数：
```env
# 数据库配置
DB_HOST=localhost
DB_PORT=5432
DB_NAME=apartment_management
DB_USER=your_username
DB_PASSWORD=your_password

# JWT密钥
JWT_SECRET=your-super-secret-jwt-key

# Redis配置（可选）
REDIS_HOST=localhost
REDIS_PORT=6379
```

### 3. 初始化数据库

#### 使用PostgreSQL（推荐）
```bash
# 创建数据库
createdb apartment_management

# 执行SQL脚本
psql -d apartment_management -f database/schema.sql
```

#### 使用SQLite（开发环境）
```bash
node scripts/initDatabase.js
```

### 4. 启动服务

#### 启动后端
```bash
cd backend
npm run dev
```
后端服务运行在：http://localhost:3006

#### 启动前端
```bash
# 新开一个终端
cd ..
npm run dev
```
前端服务运行在：http://localhost:5173

---

## 🗄️ 数据库迁移（SQLite → PostgreSQL）

如果你已经有SQLite数据，想迁移到PostgreSQL：

### 1. 安装PostgreSQL
```bash
# macOS
brew install postgresql@14
brew services start postgresql@14

# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### 2. 创建数据库
```bash
# 创建数据库
createdb apartment_management

# 执行表结构
psql -d apartment_management -f backend/database/schema.sql
```

### 3. 执行迁移
```bash
cd backend
node scripts/migrate-to-postgresql.js
```

迁移脚本会：
- ✅ 自动读取SQLite数据
- ✅ 转换数据类型
- ✅ 批量插入PostgreSQL
- ✅ 验证数据完整性

---

## 🔴 Redis配置（可选但推荐）

### 1. 安装Redis
```bash
# macOS
brew install redis
brew services start redis

# Ubuntu/Debian
sudo apt update
sudo apt install redis-server
sudo systemctl start redis
```

### 2. 测试连接
```bash
redis-cli ping
# 应该返回: PONG
```

### 3. 配置环境变量
在 `backend/.env` 中添加：
```env
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=  # 如果设置了密码
```

---

## 💳 支付配置（生产环境必需）

### 微信支付
1. 申请微信支付商户号：https://pay.weixin.qq.com
2. 获取配置信息：
   - APP_ID
   - MCH_ID (商户号)
   - API_KEY (API密钥)
3. 配置到 `.env`：
```env
WECHAT_APP_ID=wx1234567890abcdef
WECHAT_MCH_ID=1234567890
WECHAT_API_KEY=your_api_key_32_characters
WECHAT_NOTIFY_URL=https://yourdomain.com/api/v1/payment/wechat/notify
```

### 支付宝
1. 申请支付宝商户：https://open.alipay.com
2. 生成RSA密钥对
3. 配置到 `.env`：
```env
ALIPAY_APP_ID=2021001234567890
ALIPAY_PRIVATE_KEY=your_private_key
ALIPAY_PUBLIC_KEY=alipay_public_key
ALIPAY_NOTIFY_URL=https://yourdomain.com/api/v1/payment/alipay/notify
```

---

## 🧪 测试功能

### 1. 测试API
```bash
# 健康检查
curl http://localhost:3006/health

# 登录测试
curl -X POST http://localhost:3006/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### 2. 测试数据库连接
```bash
cd backend
node -e "require('./src/config/database.enhanced').healthCheck().then(console.log)"
```

### 3. 测试Redis连接
```bash
redis-cli ping
```

---

## 📊 查看开发进度

```bash
# 查看第一阶段进度
cat PHASE1_PROGRESS.md

# 查看第一阶段总结
cat PHASE1_SUMMARY.md

# 查看完整开发计划
cat 应用计划.md
```

---

## 🐛 常见问题

### 1. 端口被占用
```bash
# 查看端口占用
lsof -i :3006  # 后端端口
lsof -i :5173  # 前端端口

# 杀死进程
kill -9 <PID>
```

### 2. 数据库连接失败
```bash
# 检查PostgreSQL状态
brew services list  # macOS
sudo systemctl status postgresql  # Linux

# 重启PostgreSQL
brew services restart postgresql@14  # macOS
sudo systemctl restart postgresql  # Linux
```

### 3. Redis连接失败
```bash
# 检查Redis状态
brew services list  # macOS
sudo systemctl status redis  # Linux

# 重启Redis
brew services restart redis  # macOS
sudo systemctl restart redis  # Linux
```

### 4. 依赖安装失败
```bash
# 清除缓存
npm cache clean --force

# 删除node_modules重新安装
rm -rf node_modules package-lock.json
npm install
```

### 5. 权限问题
```bash
# 给脚本添加执行权限
chmod +x backend/scripts/*.sh

# 修复文件所有权
sudo chown -R $USER:$USER .
```

---

## 📁 项目结构

```
公寓管家-cms/
├── backend/                    # 后端代码
│   ├── src/
│   │   ├── config/            # 配置文件
│   │   │   ├── database.enhanced.ts    # 数据库优化
│   │   │   ├── cache.strategy.ts       # 缓存策略
│   │   │   └── redis.ts                # Redis配置
│   │   ├── controllers/       # 控制器
│   │   ├── services/          # 业务逻辑
│   │   │   └── payment.enhanced.ts     # 支付服务
│   │   ├── middleware/        # 中间件
│   │   │   └── security.ts             # 安全中间件
│   │   └── routes/            # 路由
│   ├── scripts/               # 脚本
│   │   ├── setup-phase1.sh            # 环境配置脚本
│   │   └── migrate-to-postgresql.js   # 数据迁移脚本
│   ├── database/              # 数据库文件
│   │   └── schema.sql         # 表结构
│   ├── .env.example           # 环境变量示例
│   └── package.json
├── pages/                     # 前端页面
├── components/                # 前端组件
├── services/                  # 前端服务
├── 应用计划.md                 # 完整开发计划
├── PHASE1_PROGRESS.md         # 第一阶段进度
├── PHASE1_SUMMARY.md          # 第一阶段总结
├── QUICK_START.md             # 快速开始（本文档）
└── package.json
```

---

## 🎯 下一步

### 本周任务
1. ✅ 完成环境配置
2. ⏳ 数据库迁移到PostgreSQL
3. ⏳ Redis缓存部署
4. ⏳ 支付功能测试

### 下周任务
1. ⏳ 前端界面优化
2. ⏳ 性能测试
3. ⏳ 安全测试
4. ⏳ 第一阶段验收

---

## 📞 获取帮助

### 查看文档
- 开发计划：`应用计划.md`
- 进度跟踪：`PHASE1_PROGRESS.md`
- 阶段总结：`PHASE1_SUMMARY.md`

### 查看日志
```bash
# 后端日志
cd backend
npm run dev

# 查看数据库日志
tail -f /usr/local/var/log/postgresql@14.log  # macOS
sudo tail -f /var/log/postgresql/postgresql-14-main.log  # Linux
```

### 调试模式
```bash
# 启用调试日志
export DEBUG=*
npm run dev
```

---

## ✅ 验证安装

运行以下命令验证所有服务正常：

```bash
# 1. 检查Node.js
node -v  # 应该 >= 18.0.0

# 2. 检查PostgreSQL
psql --version  # 应该 >= 14.0

# 3. 检查Redis
redis-cli --version  # 应该 >= 6.0

# 4. 测试后端API
curl http://localhost:3006/health

# 5. 访问前端
open http://localhost:5173
```

---

## 🎉 完成！

如果所有步骤都成功，你应该能看到：
- ✅ 后端服务运行在 http://localhost:3006
- ✅ 前端服务运行在 http://localhost:5173
- ✅ 数据库连接正常
- ✅ Redis连接正常（如果配置了）

现在可以开始开发了！🚀

---

**更新时间**: 2024-12-01  
**适用版本**: v1.0.0  
**维护者**: 开发团队
