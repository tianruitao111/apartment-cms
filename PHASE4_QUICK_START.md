# 第四阶段：系统集成 - 快速启动指南

## 📋 前置准备

### 1. 环境要求
- Node.js >= 16.0.0
- MySQL >= 5.7
- Redis >= 6.0
- 阿里云账号（短信+OSS）
- 腾讯云账号（短信备用，可选）
- SMTP邮箱账号

---

## 🚀 快速开始

### 步骤1：安装依赖

```bash
cd backend
npm install
```

**新增依赖包**：
- `@alicloud/pop-core` - 阿里云短信SDK
- `tencentcloud-sdk-nodejs` - 腾讯云短信SDK
- `nodemailer` - 邮件服务
- `ali-oss` - 阿里云OSS
- `axios` - HTTP客户端
- `ws` - WebSocket
- `multer` - 文件上传
- `uuid` - 唯一ID生成
- `moment` - 时间处理

---

### 步骤2：配置环境变量

编辑 `backend/.env` 文件：

```env
# ========== 短信服务配置 ==========

# 阿里云短信（主要）
ALIYUN_SMS_ACCESS_KEY_ID=your_access_key_id
ALIYUN_SMS_ACCESS_KEY_SECRET=your_access_key_secret
ALIYUN_SMS_SIGN_NAME=公寓管家
ALIYUN_SMS_REGION=cn-hangzhou

# 腾讯云短信（备用）
TENCENT_SMS_SECRET_ID=your_secret_id
TENCENT_SMS_SECRET_KEY=your_secret_key
TENCENT_SMS_APP_ID=your_app_id
TENCENT_SMS_SIGN_NAME=公寓管家

# ========== 邮件服务配置 ==========

# SMTP配置（以QQ邮箱为例）
SMTP_HOST=smtp.qq.com
SMTP_PORT=465
SMTP_USER=your_email@qq.com
SMTP_PASS=your_smtp_password
SMTP_FROM=公寓管家 <your_email@qq.com>

# ========== 对象存储配置 ==========

# 阿里云OSS
ALIYUN_OSS_ACCESS_KEY_ID=your_access_key_id
ALIYUN_OSS_ACCESS_KEY_SECRET=your_access_key_secret
ALIYUN_OSS_BUCKET=apartment-manager
ALIYUN_OSS_REGION=oss-cn-hangzhou
ALIYUN_OSS_ENDPOINT=https://oss-cn-hangzhou.aliyuncs.com
ALIYUN_OSS_CDN_DOMAIN=https://cdn.yourdomain.com

# ========== 智能设备配置 ==========

# 智能门锁（以科技侠为例）
SMART_LOCK_APP_ID=your_app_id
SMART_LOCK_APP_SECRET=your_app_secret
SMART_LOCK_API_URL=https://api.kejixia.com
```

---

### 步骤3：数据库迁移

```bash
# 执行第四阶段数据库脚本
mysql -u root -p your_database < backend/database/phase4-schema.sql
```

**新增数据表**：
- `sms_logs` - 短信发送记录
- `email_logs` - 邮件发送记录
- `notification_templates` - 通知模板
- `system_notifications` - 站内信
- `files` - 文件管理
- `smart_locks` - 智能门锁
- `lock_passwords` - 门锁密码
- `lock_records` - 开锁记录
- `smart_meters` - 智能电表/水表
- `meter_readings` - 抄表记录
- `smart_cameras` - 智能摄像头
- `camera_alerts` - 摄像头告警

---

### 步骤4：启动服务

```bash
# 启动后端API服务
npm run dev

# 启动WebSocket服务（另开终端）
npm run websocket
```

---

## 🔧 第三方服务配置

### 一、阿里云短信配置

#### 1. 开通短信服务
1. 登录阿里云控制台
2. 搜索"短信服务"
3. 开通服务

#### 2. 创建签名
1. 进入短信服务控制台
2. 国内消息 -> 签名管理 -> 添加签名
3. 签名名称：`公寓管家`
4. 签名来源：企业全称
5. 提交审核（1-2个工作日）

#### 3. 创建模板
创建以下模板：

**验证码模板**：
```
您的验证码是：${code}，${minutes}分钟内有效。
```

**合同签署通知**：
```
您的租房合同已生成，请及时登录小程序查看并签署。
```

**缴费提醒**：
```
您有一笔${amount}元的账单即将到期，到期日期：${dueDate}，请及时缴纳。
```

**报修受理通知**：
```
您的报修申请已受理，工单号：${orderNo}，我们将尽快为您处理。
```

#### 4. 获取AccessKey
1. 控制台右上角 -> AccessKey管理
2. 创建AccessKey
3. 保存AccessKeyId和AccessKeySecret

---

### 二、邮件服务配置

#### 使用QQ邮箱（推荐）

1. **开启SMTP服务**
   - 登录QQ邮箱
   - 设置 -> 账户
   - 开启"POP3/SMTP服务"
   - 生成授权码

2. **配置参数**
   ```env
   SMTP_HOST=smtp.qq.com
   SMTP_PORT=465
   SMTP_USER=your_email@qq.com
   SMTP_PASS=授权码（不是邮箱密码）
   ```

#### 使用163邮箱

```env
SMTP_HOST=smtp.163.com
SMTP_PORT=465
SMTP_USER=your_email@163.com
SMTP_PASS=授权码
```

#### 使用企业邮箱

```env
SMTP_HOST=smtp.exmail.qq.com
SMTP_PORT=465
SMTP_USER=your_email@company.com
SMTP_PASS=邮箱密码
```

---

### 三、阿里云OSS配置

#### 1. 开通OSS服务
1. 登录阿里云控制台
2. 搜索"对象存储OSS"
3. 开通服务

#### 2. 创建Bucket
1. 进入OSS控制台
2. 创建Bucket
   - Bucket名称：`apartment-manager`
   - 区域：`华东1（杭州）`
   - 读写权限：`私有`
   - 存储类型：`标准存储`

#### 3. 配置跨域规则
1. 进入Bucket管理
2. 权限管理 -> 跨域设置
3. 添加规则：
   - 来源：`*`
   - 允许Methods：`GET, POST, PUT, DELETE, HEAD`
   - 允许Headers：`*`
   - 暴露Headers：`ETag`

#### 4. 配置CDN加速（可选）
1. 开通CDN服务
2. 添加加速域名
3. 源站类型选择"OSS域名"
4. 配置CNAME解析

---

### 四、智能门锁配置

#### 科技侠门锁

1. **注册开发者账号**
   - 访问：https://open.kejixia.com
   - 注册企业账号

2. **创建应用**
   - 进入开发者中心
   - 创建应用
   - 获取AppId和AppSecret

3. **配置回调地址**
   ```
   https://yourdomain.com/api/smart-lock/callback
   ```

#### 云丁门锁

1. 访问：https://open.yunding.com
2. 注册并创建应用
3. 获取AppKey和AppSecret

#### Sciener门锁

1. 访问：https://open.sciener.com
2. 注册并创建应用
3. 获取ClientId和ClientSecret

---

## 🧪 功能测试

### 1. 测试短信发送

```bash
curl -X POST http://localhost:3000/api/sms/verify-code \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "13800138000",
    "code": "123456"
  }'
```

### 2. 测试邮件发送

```bash
curl -X POST http://localhost:3000/api/email/send \
  -H "Content-Type: application/json" \
  -d '{
    "to": "user@example.com",
    "subject": "测试邮件",
    "html": "<h1>这是一封测试邮件</h1>"
  }'
```

### 3. 测试文件上传

```bash
curl -X POST http://localhost:3000/api/storage/upload \
  -H "Authorization: Bearer your_token" \
  -F "file=@/path/to/file.jpg" \
  -F "category=property"
```

### 4. 测试门锁绑定

```bash
curl -X POST http://localhost:3000/api/smart-lock/bind \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your_token" \
  -d '{
    "propertyId": 1,
    "lockId": "LOCK123456",
    "lockName": "101室门锁",
    "manufacturer": "kejixia"
  }'
```

---

## 📊 监控与日志

### 查看短信发送记录

```bash
curl http://localhost:3000/api/sms/logs?page=1&pageSize=20
```

### 查看邮件发送记录

```bash
curl http://localhost:3000/api/email/logs?page=1&pageSize=20
```

### 查看文件列表

```bash
curl http://localhost:3000/api/storage/list?category=property
```

### 查看开锁记录

```bash
curl http://localhost:3000/api/smart-lock/records?lockId=1
```

---

## 🔍 常见问题

### Q1: 短信发送失败？

**可能原因**：
1. AccessKey配置错误
2. 签名未审核通过
3. 模板未审核通过
4. 账户余额不足

**解决方法**：
1. 检查 `.env` 配置
2. 登录阿里云控制台查看审核状态
3. 充值账户

### Q2: 邮件发送失败？

**可能原因**：
1. SMTP配置错误
2. 授权码错误
3. 端口被防火墙拦截

**解决方法**：
1. 使用 `npm run test-email` 测试配置
2. 重新生成授权码
3. 检查防火墙设置

### Q3: 文件上传失败？

**可能原因**：
1. OSS配置错误
2. Bucket权限不足
3. 文件大小超限

**解决方法**：
1. 检查 `.env` 配置
2. 检查Bucket读写权限
3. 调整文件大小限制

### Q4: 门锁绑定失败？

**可能原因**：
1. 门锁ID错误
2. API配置错误
3. 门锁已被其他账号绑定

**解决方法**：
1. 确认门锁ID正确
2. 检查厂商API配置
3. 联系厂商解绑

---

## 📝 开发建议

### 1. 短信发送
- 使用模板变量，避免硬编码
- 设置发送频率限制，防止恶意调用
- 记录发送日志，便于追踪
- 失败自动重试，提高成功率

### 2. 邮件发送
- 使用HTML模板，提升用户体验
- 添加附件时注意文件大小
- 批量发送时控制并发数
- 定期清理发送记录

### 3. 文件存储
- 上传前验证文件类型和大小
- 使用CDN加速，提升访问速度
- 定期清理过期文件，节省成本
- 敏感文件使用签名URL访问

### 4. 智能门锁
- 临时密码设置合理有效期
- 记录所有开锁操作，便于审计
- 定期检查门锁电量，及时提醒
- 支持多厂商，提高兼容性

---

## 🎯 下一步

完成第四阶段后，可以：

1. **进入第五阶段：测试与部署**
   - 单元测试
   - 集成测试
   - 性能测试
   - 生产环境部署

2. **优化现有功能**
   - 短信模板优化
   - 邮件样式美化
   - 文件上传速度优化
   - 门锁响应速度优化

3. **扩展新功能**
   - 语音通知
   - 微信模板消息
   - 智能电表对接
   - 智能摄像头对接

---

## 📞 技术支持

如遇到问题，请：
1. 查看日志文件：`backend/logs/`
2. 检查环境配置：`backend/.env`
3. 查看API文档：`/api/docs`
4. 联系技术支持

---

**祝开发顺利！** 🚀
