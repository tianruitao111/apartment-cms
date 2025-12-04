# 公寓管家SaaS系统 - 数据库配置指南

## 数据库配置

### 1. 环境配置

编辑 `backend/.env` 文件，配置数据库连接信息：

```env
# 数据库配置
DB_HOST=localhost
DB_PORT=5432
DB_NAME=apartment_management
DB_USER=postgres
DB_PASSWORD=your_password

# 其他配置...
```

### 2. 数据库初始化

运行以下命令来初始化数据库：

```bash
# 进入后端目录
cd backend

# 安装依赖
npm install

# 初始化数据库（创建表结构和插入种子数据）
npm run db:init
```

### 3. 数据库脚本命令

- `npm run db:init` - 初始化数据库（包含表结构和种子数据）
- `npm run db:seed` - 只插入种子数据（表结构已存在时使用）
- `npm run db:reset` - 重置数据库（删除现有数据并重新初始化）

## 数据库结构

### 主要数据表

1. **users** - 用户表
   - 管理员、运营、财务、维修、保洁等角色
   - 包含登录信息和权限管理

2. **properties** - 房源表
   - 房源基本信息、状态、价格等

3. **tenants** - 租客表
   - 租客信息、联系方式、紧急联系人等

4. **contracts** - 合同表
   - 租赁合同信息、签约状态等

5. **bills** - 账单表
   - 租金、水电费等账单信息

6. **transactions** - 交易记录表
   - 支付记录、交易状态等

7. **maintenance_tickets** - 维修工单表
   - 维修请求、进度跟踪等

8. **smart_devices** - 智能设备表
   - 智能门锁、电表、水表等设备信息

9. **channels** - 渠道表
   - 中介渠道、合作方信息

10. **system_configs** - 系统配置表
    - 系统参数、业务规则配置

## 默认登录账号

数据库初始化后会创建以下测试账号：

| 角色 | 手机号 | 密码 | 用户名 |
|------|--------|------|--------|
| 管理员 | 13800138000 | admin123 | admin |
| 运营 | 13800138001 | admin123 | operation |
| 财务 | 13800138002 | admin123 | finance |
| 维修 | 13800138003 | admin123 | maintenance |
| 保洁 | 13800138004 | admin123 | cleaning |

## 开发环境设置

### 使用Docker启动PostgreSQL

```bash
# 启动PostgreSQL容器
docker run --name apartment-pg -e POSTGRES_PASSWORD=password -e POSTGRES_DB=apartment_management -p 5432:5432 -d postgres:15

# 连接到数据库
psql -h localhost -U postgres -d apartment_management
```

### 手动创建数据库

```sql
-- 创建数据库
CREATE DATABASE apartment_management;

-- 创建用户（可选）
CREATE USER apartment_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE apartment_management TO apartment_user;
```

## 生产环境部署

### 环境变量配置

生产环境需要配置以下环境变量：

```env
# 数据库配置
DB_HOST=your-production-db-host
DB_PORT=5432
DB_NAME=apartment_management
DB_USER=your-production-user
DB_PASSWORD=your-production-password

# 安全配置
JWT_SECRET=your-super-secret-jwt-key
NODE_ENV=production

# 其他配置
API_VERSION=v1
```

### 数据库备份与恢复

```bash
# 备份数据库
pg_dump -h localhost -U postgres apartment_management > backup.sql

# 恢复数据库
psql -h localhost -U postgres -d apartment_management < backup.sql
```

## 故障排除

### 常见问题

1. **数据库连接失败**
   - 检查PostgreSQL服务是否运行
   - 验证环境变量配置是否正确
   - 检查防火墙设置

2. **权限错误**
   - 确保数据库用户有足够的权限
   - 检查数据库用户密码是否正确

3. **表结构冲突**
   - 如果表已存在，使用 `npm run db:seed` 只插入数据
   - 需要重置数据库时使用 `npm run db:reset`

### 日志查看

数据库初始化脚本会输出详细的日志信息，包括：
- 连接状态
- 表创建结果
- 数据插入进度
- 错误信息（如果有）

如果需要更多调试信息，可以设置环境变量：

```bash
DEBUG=* npm run db:init
```

## 数据库迁移

如果需要对数据库结构进行修改，请创建迁移文件：

1. 在 `database/migrations/` 目录下创建新的迁移文件
2. 使用 `npm run migrate` 执行迁移
3. 测试迁移结果

**注意：生产环境迁移前请务必备份数据！**