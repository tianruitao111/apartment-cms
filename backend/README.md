# 公寓管家SaaS系统 - 后端API

一个完整的公寓管理系统后端API，支持支付、合同管理、租户管理等功能。

## 🚀 功能特性

### 核心功能
- ✅ 用户认证与授权
- ✅ 房产管理
- ✅ 租户管理  
- ✅ 合同管理（电子签名支持）
- ✅ 账单管理
- ✅ 支付系统（微信支付、支付宝）
- ✅ 退款管理
- ✅ 自动扣费与催收
- ✅ 对账系统
- ✅ 文件上传
- ✅ 数据统计与报表

### 支付功能
- 微信支付集成
- 支付宝支付集成
- 退款处理
- 支付回调处理
- 支付状态查询
- 支付统计报表

### 合同功能
- 合同模板管理
- 电子签名流程
- 合同状态跟踪
- 合同文件存储

## 📋 系统要求

- Node.js >= 18.0.0
- PostgreSQL >= 12
- Redis >= 6

## 🛠️ 安装与部署

### 1. 克隆项目
```bash
git clone <repository-url>
cd apartment-management-backend
```

### 2. 安装依赖
```bash
npm install
```

### 3. 环境配置
复制 `.env.example` 为 `.env` 并配置相应参数：

```bash
cp .env.example .env
```

### 4. 数据库初始化
```bash
# 创建数据库
npm run db:init

# 运行迁移
npm run migrate

# 导入示例数据
npm run seed
```

### 5. 启动服务
```bash
# 开发模式
npm run dev

# 生产模式
npm start
```

或者使用启动脚本：
```bash
chmod +x start.sh
./start.sh
```

## 📚 API文档

启动服务后，API文档可通过以下地址访问：
- Swagger UI: http://localhost:3006/api-docs
- 健康检查: http://localhost:3006/health
- API测试: http://localhost:3006/api/v1/ping

## 🔧 项目结构

```
backend/
├── src/
│   ├── controllers/          # 控制器层
│   ├── services/            # 业务逻辑层
│   ├── middleware/          # 中间件
│   ├── routes/             # 路由定义
│   ├── database/           # 数据库配置
│   └── utils/              # 工具函数
├── database/
│   ├── schema.sql          # 数据库表结构
│   └── seed.sql           # 示例数据
├── scripts/
│   └── initDatabase.js     # 数据库初始化脚本
└── uploads/                # 文件上传目录
```

## 🔌 API端点

### 认证相关
- `POST /api/v1/auth/login` - 用户登录
- `POST /api/v1/auth/register` - 用户注册
- `POST /api/v1/auth/refresh` - 刷新令牌

### 房产管理
- `GET /api/v1/properties` - 获取房产列表
- `POST /api/v1/properties` - 创建房产
- `GET /api/v1/properties/:id` - 获取房产详情
- `PUT /api/v1/properties/:id` - 更新房产
- `DELETE /api/v1/properties/:id` - 删除房产

### 租户管理
- `GET /api/v1/tenants` - 获取租户列表
- `POST /api/v1/tenants` - 创建租户
- `GET /api/v1/tenants/:id` - 获取租户详情
- `PUT /api/v1/tenants/:id` - 更新租户
- `DELETE /api/v1/tenants/:id` - 删除租户

### 合同管理
- `GET /api/v1/contracts` - 获取合同列表
- `POST /api/v1/contracts` - 创建合同
- `GET /api/v1/contracts/:id` - 获取合同详情
- `PUT /api/v1/contracts/:id` - 更新合同
- `DELETE /api/v1/contracts/:id` - 删除合同
- `POST /api/v1/contracts/:id/send-for-signature` - 发送电子签名

### 支付管理
- `POST /api/v1/payment/orders` - 创建支付订单
- `GET /api/v1/payment/orders/:orderId/status` - 查询支付状态
- `POST /api/v1/payment/refunds` - 申请退款
- `GET /api/v1/payment/refunds/:refundId/status` - 查询退款状态
- `POST /api/v1/payment/auto-deduction` - 触发自动扣费
- `POST /api/v1/payment/collection-notices` - 发送催收通知
- `GET /api/v1/payment/statistics` - 获取支付统计

### 文件上传
- `POST /api/v1/upload/property` - 上传房产图片
- `POST /api/v1/upload/tenant` - 上传租户证件
- `POST /api/v1/upload/contract` - 上传合同文件

## 🔒 安全特性

- JWT身份认证
- 密码加密存储
- 请求速率限制
- 输入验证与清理
- CORS跨域配置
- Helmet安全头设置

## 🧪 测试

```bash
# 运行测试
npm test

# 运行测试并监视文件变化
npm run test:watch
```

## 📊 监控与日志

- Morgan请求日志
- 错误追踪与报告
- 健康检查端点
- 性能监控

## 🤝 贡献

欢迎提交Issue和Pull Request来改进项目。

## 📄 许可证

MIT License

## 📞 技术支持

如有问题请联系开发团队。