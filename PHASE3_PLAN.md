# 第三阶段开发计划：运营功能

## 📋 阶段概述

**阶段目标**: 构建完整的运营支撑系统，提升用户获取、留存和转化能力

**开发周期**: 2-3周 (2024-12-30 ~ 2025-01-19)

**核心模块**:
1. 营销推广系统
2. 智能客服系统
3. 数据分析报表

---

## 🎯 模块一：营销推广系统

### 1.1 优惠券系统

#### 功能清单
- ✅ 优惠券创建（满减券、折扣券、抵扣券）
- ✅ 优惠券发放（批量发放、定向发放）
- ✅ 优惠券领取（用户主动领取）
- ✅ 优惠券使用（支付时抵扣）
- ✅ 优惠券核销记录
- ✅ 优惠券统计分析

#### 数据库设计
```sql
-- 优惠券模板表
CREATE TABLE coupons (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL COMMENT '优惠券名称',
  type ENUM('full_reduction', 'discount', 'deduction') COMMENT '类型',
  amount DECIMAL(10,2) COMMENT '金额/折扣',
  min_amount DECIMAL(10,2) COMMENT '最低消费',
  total_count INT COMMENT '发行总量',
  received_count INT DEFAULT 0 COMMENT '已领取数量',
  used_count INT DEFAULT 0 COMMENT '已使用数量',
  start_time DATETIME COMMENT '开始时间',
  end_time DATETIME COMMENT '结束时间',
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 用户优惠券表
CREATE TABLE user_coupons (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  coupon_id INT NOT NULL,
  status ENUM('unused', 'used', 'expired') DEFAULT 'unused',
  received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  used_at TIMESTAMP NULL,
  order_id INT NULL COMMENT '使用订单ID'
);
```

---

### 1.2 积分系统

#### 功能清单
- ✅ 积分获取规则配置
- ✅ 积分自动发放（签到、支付、推荐）
- ✅ 积分兑换商品
- ✅ 积分兑换优惠券
- ✅ 积分明细查询
- ✅ 积分统计分析

#### 数据库设计
```sql
-- 积分规则表
CREATE TABLE point_rules (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  type ENUM('sign_in', 'payment', 'referral', 'review') COMMENT '类型',
  points INT NOT NULL COMMENT '积分数',
  description TEXT,
  status ENUM('active', 'inactive') DEFAULT 'active'
);

-- 用户积分表
CREATE TABLE user_points (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL UNIQUE,
  total_points INT DEFAULT 0 COMMENT '总积分',
  available_points INT DEFAULT 0 COMMENT '可用积分',
  used_points INT DEFAULT 0 COMMENT '已用积分',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 积分明细表
CREATE TABLE point_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  type ENUM('earn', 'spend', 'expire') COMMENT '类型',
  points INT NOT NULL,
  balance INT NOT NULL COMMENT '余额',
  source VARCHAR(50) COMMENT '来源',
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### 1.3 推荐奖励系统

#### 功能清单
- ✅ 生成推荐码/海报
- ✅ 推荐关系绑定
- ✅ 推荐奖励发放（推荐人+被推荐人）
- ✅ 推荐排行榜
- ✅ 推荐统计分析

#### 数据库设计
```sql
-- 推荐关系表
CREATE TABLE referrals (
  id INT PRIMARY KEY AUTO_INCREMENT,
  referrer_id INT NOT NULL COMMENT '推荐人ID',
  referee_id INT NOT NULL COMMENT '被推荐人ID',
  referral_code VARCHAR(20) COMMENT '推荐码',
  reward_amount DECIMAL(10,2) COMMENT '奖励金额',
  reward_status ENUM('pending', 'paid', 'cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### 1.4 活动营销系统

#### 功能清单
- ✅ 限时优惠活动
- ✅ 拼团活动
- ✅ 秒杀活动
- ✅ 满减活动
- ✅ 活动数据统计

#### 数据库设计
```sql
-- 营销活动表
CREATE TABLE marketing_activities (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  type ENUM('flash_sale', 'group_buy', 'discount', 'full_reduction'),
  description TEXT,
  rules JSON COMMENT '活动规则',
  start_time DATETIME,
  end_time DATETIME,
  status ENUM('draft', 'active', 'ended') DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 活动参与记录
CREATE TABLE activity_participants (
  id INT PRIMARY KEY AUTO_INCREMENT,
  activity_id INT NOT NULL,
  user_id INT NOT NULL,
  property_id INT NULL,
  status ENUM('joined', 'success', 'failed'),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🤖 模块二：智能客服系统

### 2.1 在线客服

#### 功能清单
- ✅ 实时聊天（WebSocket）
- ✅ 消息发送/接收
- ✅ 图片/文件发送
- ✅ 客服分配策略
- ✅ 会话管理
- ✅ 历史记录查询

#### 数据库设计
```sql
-- 客服会话表
CREATE TABLE customer_sessions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  agent_id INT NULL COMMENT '客服ID',
  status ENUM('waiting', 'chatting', 'closed') DEFAULT 'waiting',
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ended_at TIMESTAMP NULL
);

-- 聊天消息表
CREATE TABLE chat_messages (
  id INT PRIMARY KEY AUTO_INCREMENT,
  session_id INT NOT NULL,
  sender_type ENUM('user', 'agent', 'system'),
  sender_id INT NOT NULL,
  message_type ENUM('text', 'image', 'file'),
  content TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### 2.2 智能问答（FAQ）

#### 功能清单
- ✅ 常见问题库管理
- ✅ 问题分类
- ✅ 关键词匹配
- ✅ 智能推荐答案
- ✅ 问题反馈
- ✅ 问题统计分析

#### 数据库设计
```sql
-- FAQ分类表
CREATE TABLE faq_categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  sort_order INT DEFAULT 0,
  status ENUM('active', 'inactive') DEFAULT 'active'
);

-- FAQ问题表
CREATE TABLE faqs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  category_id INT NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  keywords VARCHAR(500) COMMENT '关键词',
  view_count INT DEFAULT 0,
  helpful_count INT DEFAULT 0,
  sort_order INT DEFAULT 0,
  status ENUM('active', 'inactive') DEFAULT 'active'
);

-- FAQ反馈表
CREATE TABLE faq_feedbacks (
  id INT PRIMARY KEY AUTO_INCREMENT,
  faq_id INT NOT NULL,
  user_id INT NOT NULL,
  is_helpful BOOLEAN,
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### 2.3 工单系统

#### 功能清单
- ✅ 工单创建
- ✅ 工单分配
- ✅ 工单处理
- ✅ 工单流转
- ✅ 工单统计

#### 数据库设计
```sql
-- 工单表
CREATE TABLE tickets (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  type ENUM('complaint', 'suggestion', 'inquiry', 'other'),
  title VARCHAR(200) NOT NULL,
  description TEXT,
  priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
  status ENUM('open', 'processing', 'resolved', 'closed') DEFAULT 'open',
  assigned_to INT NULL COMMENT '处理人ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP NULL
);

-- 工单回复表
CREATE TABLE ticket_replies (
  id INT PRIMARY KEY AUTO_INCREMENT,
  ticket_id INT NOT NULL,
  user_id INT NOT NULL,
  user_type ENUM('customer', 'agent'),
  content TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 📊 模块三：数据分析报表

### 3.1 运营数据看板

#### 核心指标
- ✅ 用户数据（新增、活跃、留存）
- ✅ 房源数据（上架、出租率、空置率）
- ✅ 订单数据（成交量、成交额、转化率）
- ✅ 财务数据（收入、支出、利润）
- ✅ 客服数据（咨询量、响应时间、满意度）

#### 数据库设计
```sql
-- 每日统计表
CREATE TABLE daily_statistics (
  id INT PRIMARY KEY AUTO_INCREMENT,
  stat_date DATE NOT NULL UNIQUE,
  new_users INT DEFAULT 0,
  active_users INT DEFAULT 0,
  new_properties INT DEFAULT 0,
  rented_properties INT DEFAULT 0,
  new_orders INT DEFAULT 0,
  order_amount DECIMAL(12,2) DEFAULT 0,
  revenue DECIMAL(12,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### 3.2 用户分析

#### 功能清单
- ✅ 用户画像分析
- ✅ 用户行为分析
- ✅ 用户留存分析
- ✅ 用户流失分析
- ✅ RFM模型分析

---

### 3.3 房源分析

#### 功能清单
- ✅ 房源热度分析
- ✅ 房源出租率分析
- ✅ 房源价格分析
- ✅ 区域分布分析

---

### 3.4 财务报表

#### 功能清单
- ✅ 收入报表（日/周/月/年）
- ✅ 支出报表
- ✅ 利润报表
- ✅ 应收账款报表
- ✅ 账单统计

---

## 🛠️ 技术实现

### 后端技术栈
- Node.js + Express
- MySQL（数据存储）
- Redis（缓存 + 实时数据）
- WebSocket（实时通信）
- Bull（任务队列）
- ECharts（图表生成）

### 前端技术栈
- React + TypeScript
- Ant Design（UI组件）
- ECharts（数据可视化）
- Socket.io（实时通信）

---

## 📅 开发时间表

### Week 1: 营销推广系统（2024-12-30 ~ 2025-01-05）
- Day 1-2: 优惠券系统
- Day 3-4: 积分系统
- Day 5-6: 推荐奖励系统
- Day 7: 活动营销系统

### Week 2: 智能客服系统（2025-01-06 ~ 2025-01-12）
- Day 1-3: 在线客服（WebSocket）
- Day 4-5: 智能问答（FAQ）
- Day 6-7: 工单系统

### Week 3: 数据分析报表（2025-01-13 ~ 2025-01-19）
- Day 1-2: 运营数据看板
- Day 3-4: 用户分析 + 房源分析
- Day 5-6: 财务报表
- Day 7: 测试优化

---

## 📦 交付物清单

### 代码文件
- [ ] 营销推广系统（10个文件）
- [ ] 智能客服系统（8个文件）
- [ ] 数据分析报表（12个文件）
- [ ] 数据库迁移脚本（3个文件）
- [ ] API文档（1个文件）

### 文档
- [ ] 第三阶段开发计划
- [ ] 第三阶段开发总结
- [ ] 运营功能使用手册
- [ ] API接口文档

---

## 🎯 验收标准

### 营销推广系统
- [ ] 优惠券可正常创建、发放、使用
- [ ] 积分可正常获取、消费、兑换
- [ ] 推荐关系可正常绑定、奖励发放
- [ ] 营销活动可正常创建、执行

### 智能客服系统
- [ ] 在线客服可实时聊天
- [ ] FAQ可智能匹配答案
- [ ] 工单可正常创建、处理

### 数据分析报表
- [ ] 运营数据看板实时更新
- [ ] 各类报表数据准确
- [ ] 图表展示清晰美观

---

## 💰 成本估算

### 第三方服务
- 短信服务：¥300/月（营销短信）
- CDN服务：¥200/月（图片加速）
- 数据分析：¥500/月（可选）

### 开发资源
- 后端开发：2人 × 3周
- 前端开发：1人 × 3周
- 测试：1人 × 1周

---

## 🚀 快速开始

### 1. 安装依赖
```bash
cd backend
npm install socket.io bull echarts-node-canvas
```

### 2. 配置环境变量
```bash
# WebSocket配置
WEBSOCKET_PORT=3001

# Redis配置（任务队列）
REDIS_HOST=localhost
REDIS_PORT=6379
```

### 3. 启动服务
```bash
npm run dev
```

---

## 📞 需要协调

### 需要产品
- [ ] 营销活动规则确认
- [ ] 积分兑换规则确认
- [ ] 推荐奖励规则确认
- [ ] 数据报表需求确认

### 需要运营
- [ ] 优惠券发放策略
- [ ] FAQ内容准备
- [ ] 客服话术准备

### 需要设计
- [ ] 营销活动页面设计
- [ ] 数据看板UI设计
- [ ] 客服界面设计

---

## 🎊 预期成果

完成第三阶段后，系统将具备：

✅ **完整的营销能力** - 优惠券、积分、推荐、活动  
✅ **智能的客服系统** - 在线客服、FAQ、工单  
✅ **强大的数据分析** - 多维度报表、实时看板  
✅ **提升用户留存** - 通过营销手段提升活跃度  
✅ **降低运营成本** - 智能客服减少人工成本  
✅ **数据驱动决策** - 通过数据分析优化运营  

**预计完成时间**: 2025-01-19  
**当前状态**: 🟡 准备启动
