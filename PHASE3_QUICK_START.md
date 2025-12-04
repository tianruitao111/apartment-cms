# 第三阶段快速启动指南

## 🚀 快速开始

### 前置条件
- Node.js >= 18.0.0
- MySQL >= 8.0
- Redis >= 6.0
- npm 或 yarn

---

## 📦 安装步骤

### 1. 安装依赖
```bash
cd backend
npm install
```

新增的依赖包：
- `socket.io` - WebSocket实时通信
- `bull` - 任务队列
- `node-schedule` - 定时任务

### 2. 数据库迁移
```bash
# 执行第三阶段数据库脚本
mysql -u root -p your_database < database/phase3-schema.sql
```

这将创建20个新表并初始化数据：
- 营销推广系统：10个表
- 智能客服系统：7个表
- 数据分析报表：3个表

### 3. 配置环境变量
```bash
# 编辑 .env 文件
vim .env
```

添加以下配置：
```env
# WebSocket配置
WEBSOCKET_PORT=3001

# Redis配置
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=apartment_manager
```

### 4. 编译TypeScript
```bash
npm run build
```

---

## 🎯 启动服务

### 方式一：开发环境
```bash
# 终端1：启动后端API服务
npm run dev

# 终端2：启动WebSocket服务
npm run websocket
```

### 方式二：生产环境
```bash
# 编译代码
npm run build

# 启动后端API服务
npm start

# 启动WebSocket服务
npm run websocket:prod
```

### 使用PM2管理进程（推荐）
```bash
# 安装PM2
npm install -g pm2

# 启动服务
pm2 start dist/app.js --name "api-server"
pm2 start dist/websocket-server.js --name "websocket-server"

# 查看状态
pm2 status

# 查看日志
pm2 logs

# 重启服务
pm2 restart all
```

---

## ⏰ 配置定时任务

### 自动配置（推荐）
```bash
npm run setup-cron
```

### 手动配置
```bash
# 编辑crontab
crontab -e

# 添加以下任务
# 每天凌晨1点生成统计数据
0 1 * * * cd /path/to/backend && node scripts/generate-daily-stats.js >> logs/cron-stats.log 2>&1

# 每小时标记过期数据
0 * * * * cd /path/to/backend && node scripts/mark-expired.js >> logs/cron-expired.log 2>&1
```

---

## 🧪 测试接口

### 1. 测试优惠券接口
```bash
# 获取优惠券列表
curl http://localhost:3000/api/marketing/coupons

# 创建优惠券（需要管理员权限）
curl -X POST http://localhost:3000/api/marketing/coupons \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "新用户优惠券",
    "type": "full_reduction",
    "amount": 50,
    "minAmount": 100,
    "totalCount": 1000,
    "startTime": "2025-01-20T00:00:00Z",
    "endTime": "2025-02-20T23:59:59Z"
  }'

# 领取优惠券
curl -X POST http://localhost:3000/api/marketing/coupons/receive \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"couponId": 1}'
```

### 2. 测试积分接口
```bash
# 获取用户积分
curl http://localhost:3000/api/marketing/points \
  -H "Authorization: Bearer YOUR_TOKEN"

# 签到
curl -X POST http://localhost:3000/api/marketing/points/sign-in \
  -H "Authorization: Bearer YOUR_TOKEN"

# 获取积分商品列表
curl http://localhost:3000/api/marketing/points/products
```

### 3. 测试FAQ接口
```bash
# 获取FAQ列表
curl http://localhost:3000/api/customer-service/faq

# 搜索FAQ
curl "http://localhost:3000/api/customer-service/faq/search?keyword=租金"

# 获取FAQ分类
curl http://localhost:3000/api/customer-service/faq/categories
```

### 4. 测试数据分析接口
```bash
# 获取运营数据看板（需要管理员权限）
curl http://localhost:3000/api/analytics/dashboard \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# 获取趋势数据
curl "http://localhost:3000/api/analytics/trend?days=30" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### 5. 测试WebSocket连接
```javascript
// 前端代码示例
import io from 'socket.io-client';

const socket = io('http://localhost:3001');

// 认证
socket.emit('authenticate', {
  userId: 1,
  token: 'YOUR_TOKEN'
});

// 监听认证结果
socket.on('authenticated', (data) => {
  console.log('认证成功', data);
});

// 加入会话
socket.emit('join_session', {
  sessionId: 1,
  userId: 1
});

// 发送消息
socket.emit('send_message', {
  sessionId: 1,
  senderType: 'user',
  senderId: 1,
  messageType: 'text',
  content: '你好，我想咨询一下'
});

// 接收消息
socket.on('new_message', (message) => {
  console.log('收到新消息', message);
});
```

---

## 📊 查看数据

### 查看数据库表
```sql
-- 查看优惠券
SELECT * FROM coupons;

-- 查看用户优惠券
SELECT * FROM user_coupons WHERE user_id = 1;

-- 查看积分规则
SELECT * FROM point_rules;

-- 查看用户积分
SELECT * FROM user_points WHERE user_id = 1;

-- 查看FAQ
SELECT * FROM faqs;

-- 查看每日统计
SELECT * FROM daily_statistics ORDER BY stat_date DESC LIMIT 7;
```

### 查看Redis缓存
```bash
# 连接Redis
redis-cli

# 查看签到记录
KEYS sign_in:*

# 查看缓存数据
GET user:1:points
```

---

## 🐛 常见问题

### 1. WebSocket连接失败
**问题**: 前端无法连接WebSocket服务

**解决方案**:
```bash
# 检查WebSocket服务是否启动
ps aux | grep websocket-server

# 检查端口是否被占用
lsof -i :3001

# 查看WebSocket日志
tail -f logs/websocket.log
```

### 2. 定时任务未执行
**问题**: 统计数据未自动生成

**解决方案**:
```bash
# 检查crontab配置
crontab -l

# 手动执行测试
node scripts/generate-daily-stats.js

# 查看cron日志
tail -f logs/cron-stats.log
```

### 3. 数据库连接失败
**问题**: 无法连接到MySQL

**解决方案**:
```bash
# 检查MySQL服务
systemctl status mysql

# 测试连接
mysql -u root -p -h localhost

# 检查环境变量
cat .env | grep DB_
```

### 4. Redis连接失败
**问题**: 无法连接到Redis

**解决方案**:
```bash
# 检查Redis服务
systemctl status redis

# 测试连接
redis-cli ping

# 检查配置
cat .env | grep REDIS_
```

---

## 📝 开发建议

### 1. 代码规范
```bash
# 运行ESLint检查
npm run lint

# 自动修复
npm run lint -- --fix
```

### 2. 单元测试
```bash
# 运行测试
npm test

# 监听模式
npm run test:watch

# 生成覆盖率报告
npm test -- --coverage
```

### 3. 日志管理
```bash
# 创建日志目录
mkdir -p logs

# 查看实时日志
tail -f logs/app.log
tail -f logs/websocket.log
tail -f logs/cron-stats.log
```

### 4. 性能监控
```bash
# 使用PM2监控
pm2 monit

# 查看内存使用
pm2 list

# 查看详细信息
pm2 show api-server
```

---

## 🔧 调试技巧

### 1. 调试后端API
```bash
# 使用VS Code调试
# 在 .vscode/launch.json 中配置：
{
  "type": "node",
  "request": "launch",
  "name": "Debug Backend",
  "runtimeArgs": ["-r", "ts-node/register"],
  "args": ["${workspaceFolder}/src/app.ts"],
  "env": {
    "NODE_ENV": "development"
  }
}
```

### 2. 调试WebSocket
```bash
# 使用Socket.io客户端测试工具
npm install -g socket.io-client-tool

# 连接测试
socket-io-client http://localhost:3001
```

### 3. 数据库查询优化
```sql
-- 查看慢查询
SHOW VARIABLES LIKE 'slow_query%';

-- 分析查询
EXPLAIN SELECT * FROM coupons WHERE status = 'active';

-- 查看索引
SHOW INDEX FROM coupons;
```

---

## 📚 相关文档

- [第三阶段开发计划](./PHASE3_PLAN.md)
- [第三阶段开发总结](./PHASE3_SUMMARY.md)
- [第三阶段完成报告](./PHASE3_COMPLETION.md)
- [API接口文档](./API_DOCS.md)

---

## 🆘 获取帮助

### 技术支持
- 查看文档：`docs/`目录
- 查看日志：`logs/`目录
- 提交Issue：GitHub Issues

### 联系方式
- 技术负责人：xxx
- 邮箱：xxx@example.com
- 微信群：xxx

---

**最后更新**: 2025-01-19  
**版本**: v1.0.0
