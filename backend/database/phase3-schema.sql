-- ============================================
-- 第三阶段：运营功能数据库设计
-- ============================================

-- ============================================
-- 一、营销推广系统
-- ============================================

-- 1. 优惠券模板表
CREATE TABLE IF NOT EXISTS coupons (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL COMMENT '优惠券名称',
  type ENUM('full_reduction', 'discount', 'deduction') NOT NULL COMMENT '类型：满减券/折扣券/抵扣券',
  amount DECIMAL(10,2) NOT NULL COMMENT '金额/折扣值',
  min_amount DECIMAL(10,2) DEFAULT 0 COMMENT '最低消费金额',
  max_discount DECIMAL(10,2) NULL COMMENT '最大优惠金额（折扣券用）',
  total_count INT NOT NULL COMMENT '发行总量',
  received_count INT DEFAULT 0 COMMENT '已领取数量',
  used_count INT DEFAULT 0 COMMENT '已使用数量',
  per_user_limit INT DEFAULT 1 COMMENT '每人限领数量',
  start_time DATETIME NOT NULL COMMENT '开始时间',
  end_time DATETIME NOT NULL COMMENT '结束时间',
  valid_days INT DEFAULT 30 COMMENT '领取后有效天数',
  description TEXT COMMENT '使用说明',
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status_time (status, start_time, end_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='优惠券模板表';

-- 2. 用户优惠券表
CREATE TABLE IF NOT EXISTS user_coupons (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  coupon_id INT NOT NULL,
  status ENUM('unused', 'used', 'expired') DEFAULT 'unused',
  received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  used_at TIMESTAMP NULL,
  expired_at TIMESTAMP NULL,
  order_id INT NULL COMMENT '使用订单ID',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (coupon_id) REFERENCES coupons(id) ON DELETE CASCADE,
  INDEX idx_user_status (user_id, status),
  INDEX idx_coupon (coupon_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户优惠券表';

-- 3. 积分规则表
CREATE TABLE IF NOT EXISTS point_rules (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  type ENUM('sign_in', 'payment', 'referral', 'review', 'share', 'complete_profile') NOT NULL COMMENT '类型',
  points INT NOT NULL COMMENT '积分数',
  max_daily_points INT NULL COMMENT '每日最大获取积分',
  description TEXT,
  conditions JSON COMMENT '触发条件',
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='积分规则表';

-- 4. 用户积分表
CREATE TABLE IF NOT EXISTS user_points (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL UNIQUE,
  total_points INT DEFAULT 0 COMMENT '累计总积分',
  available_points INT DEFAULT 0 COMMENT '可用积分',
  used_points INT DEFAULT 0 COMMENT '已用积分',
  expired_points INT DEFAULT 0 COMMENT '过期积分',
  level INT DEFAULT 1 COMMENT '积分等级',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户积分表';

-- 5. 积分明细表
CREATE TABLE IF NOT EXISTS point_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  type ENUM('earn', 'spend', 'expire', 'refund') NOT NULL COMMENT '类型',
  points INT NOT NULL COMMENT '积分变动',
  balance INT NOT NULL COMMENT '变动后余额',
  source VARCHAR(50) NOT NULL COMMENT '来源',
  source_id INT NULL COMMENT '来源ID',
  description TEXT,
  expired_at TIMESTAMP NULL COMMENT '过期时间',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_time (user_id, created_at),
  INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='积分明细表';

-- 6. 积分商品表
CREATE TABLE IF NOT EXISTS point_products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  type ENUM('coupon', 'gift', 'service') NOT NULL,
  points_required INT NOT NULL COMMENT '所需积分',
  stock INT NOT NULL COMMENT '库存',
  exchanged_count INT DEFAULT 0 COMMENT '已兑换数量',
  image_url VARCHAR(500),
  description TEXT,
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='积分商品表';

-- 7. 积分兑换记录表
CREATE TABLE IF NOT EXISTS point_exchanges (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  points_spent INT NOT NULL,
  status ENUM('pending', 'completed', 'cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES point_products(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='积分兑换记录表';

-- 8. 推荐关系表
CREATE TABLE IF NOT EXISTS referrals (
  id INT PRIMARY KEY AUTO_INCREMENT,
  referrer_id INT NOT NULL COMMENT '推荐人ID',
  referee_id INT NOT NULL COMMENT '被推荐人ID',
  referral_code VARCHAR(20) NOT NULL COMMENT '推荐码',
  reward_type ENUM('points', 'coupon', 'cash') DEFAULT 'points',
  reward_amount DECIMAL(10,2) DEFAULT 0 COMMENT '奖励金额',
  reward_status ENUM('pending', 'paid', 'cancelled') DEFAULT 'pending',
  paid_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (referrer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (referee_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY uk_referee (referee_id),
  INDEX idx_referrer (referrer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='推荐关系表';

-- 9. 营销活动表
CREATE TABLE IF NOT EXISTS marketing_activities (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  type ENUM('flash_sale', 'group_buy', 'discount', 'full_reduction', 'lucky_draw') NOT NULL,
  description TEXT,
  rules JSON COMMENT '活动规则',
  banner_url VARCHAR(500),
  start_time DATETIME NOT NULL,
  end_time DATETIME NOT NULL,
  participant_count INT DEFAULT 0 COMMENT '参与人数',
  success_count INT DEFAULT 0 COMMENT '成功人数',
  status ENUM('draft', 'active', 'ended', 'cancelled') DEFAULT 'draft',
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_status_time (status, start_time, end_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='营销活动表';

-- 10. 活动参与记录表
CREATE TABLE IF NOT EXISTS activity_participants (
  id INT PRIMARY KEY AUTO_INCREMENT,
  activity_id INT NOT NULL,
  user_id INT NOT NULL,
  property_id INT NULL,
  status ENUM('joined', 'success', 'failed', 'cancelled') DEFAULT 'joined',
  result JSON COMMENT '参与结果',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (activity_id) REFERENCES marketing_activities(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_activity_user (activity_id, user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='活动参与记录表';

-- ============================================
-- 二、智能客服系统
-- ============================================

-- 11. 客服会话表
CREATE TABLE IF NOT EXISTS customer_sessions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  agent_id INT NULL COMMENT '客服ID',
  source ENUM('web', 'miniapp', 'app') DEFAULT 'web',
  status ENUM('waiting', 'chatting', 'closed') DEFAULT 'waiting',
  satisfaction_rating INT NULL COMMENT '满意度评分 1-5',
  satisfaction_comment TEXT COMMENT '满意度评价',
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ended_at TIMESTAMP NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_status (status),
  INDEX idx_agent (agent_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='客服会话表';

-- 12. 聊天消息表
CREATE TABLE IF NOT EXISTS chat_messages (
  id INT PRIMARY KEY AUTO_INCREMENT,
  session_id INT NOT NULL,
  sender_type ENUM('user', 'agent', 'system') NOT NULL,
  sender_id INT NOT NULL,
  message_type ENUM('text', 'image', 'file', 'voice', 'video') DEFAULT 'text',
  content TEXT NOT NULL,
  file_url VARCHAR(500) NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (session_id) REFERENCES customer_sessions(id) ON DELETE CASCADE,
  INDEX idx_session_time (session_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='聊天消息表';

-- 13. FAQ分类表
CREATE TABLE IF NOT EXISTS faq_categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  icon VARCHAR(100),
  sort_order INT DEFAULT 0,
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='FAQ分类表';

-- 14. FAQ问题表
CREATE TABLE IF NOT EXISTS faqs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  category_id INT NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  keywords VARCHAR(500) COMMENT '关键词，逗号分隔',
  view_count INT DEFAULT 0,
  helpful_count INT DEFAULT 0,
  unhelpful_count INT DEFAULT 0,
  sort_order INT DEFAULT 0,
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES faq_categories(id) ON DELETE CASCADE,
  FULLTEXT INDEX idx_keywords (keywords, question)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='FAQ问题表';

-- 15. FAQ反馈表
CREATE TABLE IF NOT EXISTS faq_feedbacks (
  id INT PRIMARY KEY AUTO_INCREMENT,
  faq_id INT NOT NULL,
  user_id INT NOT NULL,
  is_helpful BOOLEAN NOT NULL,
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (faq_id) REFERENCES faqs(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='FAQ反馈表';

-- 16. 工单表
CREATE TABLE IF NOT EXISTS tickets (
  id INT PRIMARY KEY AUTO_INCREMENT,
  ticket_no VARCHAR(50) NOT NULL UNIQUE COMMENT '工单编号',
  user_id INT NOT NULL,
  type ENUM('complaint', 'suggestion', 'inquiry', 'repair', 'other') NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  attachments JSON COMMENT '附件列表',
  priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
  status ENUM('open', 'processing', 'resolved', 'closed', 'cancelled') DEFAULT 'open',
  assigned_to INT NULL COMMENT '处理人ID',
  resolution TEXT COMMENT '解决方案',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP NULL,
  closed_at TIMESTAMP NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_status (status),
  INDEX idx_assigned (assigned_to)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='工单表';

-- 17. 工单回复表
CREATE TABLE IF NOT EXISTS ticket_replies (
  id INT PRIMARY KEY AUTO_INCREMENT,
  ticket_id INT NOT NULL,
  user_id INT NOT NULL,
  user_type ENUM('customer', 'agent') NOT NULL,
  content TEXT NOT NULL,
  attachments JSON,
  is_internal BOOLEAN DEFAULT FALSE COMMENT '是否内部备注',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
  INDEX idx_ticket_time (ticket_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='工单回复表';

-- ============================================
-- 三、数据分析报表
-- ============================================

-- 18. 每日统计表
CREATE TABLE IF NOT EXISTS daily_statistics (
  id INT PRIMARY KEY AUTO_INCREMENT,
  stat_date DATE NOT NULL UNIQUE,
  -- 用户数据
  new_users INT DEFAULT 0 COMMENT '新增用户',
  active_users INT DEFAULT 0 COMMENT '活跃用户',
  total_users INT DEFAULT 0 COMMENT '累计用户',
  -- 房源数据
  new_properties INT DEFAULT 0 COMMENT '新增房源',
  rented_properties INT DEFAULT 0 COMMENT '出租房源',
  vacant_properties INT DEFAULT 0 COMMENT '空置房源',
  total_properties INT DEFAULT 0 COMMENT '累计房源',
  -- 订单数据
  new_orders INT DEFAULT 0 COMMENT '新增订单',
  completed_orders INT DEFAULT 0 COMMENT '完成订单',
  cancelled_orders INT DEFAULT 0 COMMENT '取消订单',
  order_amount DECIMAL(12,2) DEFAULT 0 COMMENT '订单金额',
  -- 财务数据
  revenue DECIMAL(12,2) DEFAULT 0 COMMENT '收入',
  expense DECIMAL(12,2) DEFAULT 0 COMMENT '支出',
  profit DECIMAL(12,2) DEFAULT 0 COMMENT '利润',
  -- 客服数据
  new_sessions INT DEFAULT 0 COMMENT '新增会话',
  avg_response_time INT DEFAULT 0 COMMENT '平均响应时间（秒）',
  satisfaction_score DECIMAL(3,2) DEFAULT 0 COMMENT '满意度评分',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_date (stat_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='每日统计表';

-- 19. 用户行为日志表
CREATE TABLE IF NOT EXISTS user_behavior_logs (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  action_type VARCHAR(50) NOT NULL COMMENT '行为类型',
  action_target VARCHAR(100) COMMENT '行为目标',
  target_id INT NULL,
  details JSON COMMENT '详细信息',
  ip_address VARCHAR(50),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_time (user_id, created_at),
  INDEX idx_action (action_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户行为日志表';

-- 20. 用户留存分析表
CREATE TABLE IF NOT EXISTS user_retention (
  id INT PRIMARY KEY AUTO_INCREMENT,
  cohort_date DATE NOT NULL COMMENT '用户注册日期',
  day_offset INT NOT NULL COMMENT '天数偏移（1,3,7,14,30）',
  total_users INT NOT NULL COMMENT '该批次总用户数',
  retained_users INT NOT NULL COMMENT '留存用户数',
  retention_rate DECIMAL(5,2) NOT NULL COMMENT '留存率',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_cohort_day (cohort_date, day_offset)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户留存分析表';

-- ============================================
-- 初始化数据
-- ============================================

-- 初始化积分规则
INSERT INTO point_rules (name, type, points, max_daily_points, description, status) VALUES
('每日签到', 'sign_in', 10, 10, '每日签到可获得10积分', 'active'),
('完善资料', 'complete_profile', 50, NULL, '完善个人资料可获得50积分', 'active'),
('支付订单', 'payment', 100, NULL, '每支付100元可获得1积分', 'active'),
('推荐好友', 'referral', 200, NULL, '成功推荐好友可获得200积分', 'active'),
('发表评价', 'review', 20, 100, '发表房源评价可获得20积分', 'active'),
('分享房源', 'share', 5, 50, '分享房源可获得5积分', 'active');

-- 初始化FAQ分类
INSERT INTO faq_categories (name, icon, sort_order, status) VALUES
('租房流程', 'icon-process', 1, 'active'),
('支付问题', 'icon-payment', 2, 'active'),
('合同相关', 'icon-contract', 3, 'active'),
('报修服务', 'icon-repair', 4, 'active'),
('账号安全', 'icon-security', 5, 'active'),
('其他问题', 'icon-other', 6, 'active');

-- 初始化常见问题
INSERT INTO faqs (category_id, question, answer, keywords, sort_order, status) VALUES
(1, '如何预约看房？', '您可以在房源详情页点击"预约看房"按钮，选择合适的时间，我们的工作人员会及时与您联系确认。', '预约,看房,流程', 1, 'active'),
(1, '签约需要准备什么材料？', '需要准备身份证原件、押金和首月租金。如果是公司租赁，还需要提供营业执照复印件。', '签约,材料,证件', 2, 'active'),
(2, '支持哪些支付方式？', '我们支持微信支付、支付宝支付、银行转账等多种支付方式。', '支付,方式,微信,支付宝', 1, 'active'),
(2, '租金什么时候支付？', '租金需要在每月的账单日前支付，具体日期以合同约定为准。', '租金,支付,时间', 2, 'active'),
(3, '可以提前退租吗？', '可以提前退租，但需要提前30天通知我们，并按照合同约定支付违约金。', '退租,提前,违约', 1, 'active'),
(4, '如何申请报修？', '您可以在小程序的"报修"页面提交报修申请，我们会在24小时内安排维修人员上门。', '报修,维修,申请', 1, 'active');

-- 创建工单编号生成函数（存储过程）
DELIMITER //
CREATE PROCEDURE generate_ticket_no(OUT ticket_no VARCHAR(50))
BEGIN
  DECLARE today VARCHAR(8);
  DECLARE seq INT;
  
  SET today = DATE_FORMAT(NOW(), '%Y%m%d');
  
  SELECT COALESCE(MAX(CAST(SUBSTRING(ticket_no, 10) AS UNSIGNED)), 0) + 1 INTO seq
  FROM tickets
  WHERE ticket_no LIKE CONCAT('TK', today, '%');
  
  SET ticket_no = CONCAT('TK', today, LPAD(seq, 4, '0'));
END //
DELIMITER ;
