-- =============================================
-- 第四阶段：系统集成 - 数据库表设计
-- =============================================

-- 1. 短信记录表
CREATE TABLE IF NOT EXISTS sms_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  phone VARCHAR(20) NOT NULL COMMENT '手机号',
  content TEXT NOT NULL COMMENT '短信内容',
  template_code VARCHAR(50) COMMENT '模板代码',
  template_params JSON COMMENT '模板参数',
  provider VARCHAR(20) NOT NULL COMMENT '服务商(aliyun/tencent)',
  biz_id VARCHAR(100) COMMENT '业务ID',
  status VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态(pending/success/failed)',
  error_code VARCHAR(50) COMMENT '错误代码',
  error_message TEXT COMMENT '错误信息',
  retry_count INT DEFAULT 0 COMMENT '重试次数',
  sent_at DATETIME COMMENT '发送时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_phone (phone),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='短信发送记录表';

-- 2. 邮件记录表
CREATE TABLE IF NOT EXISTS email_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  to_email VARCHAR(255) NOT NULL COMMENT '收件人邮箱',
  cc_email VARCHAR(500) COMMENT '抄送邮箱',
  subject VARCHAR(255) NOT NULL COMMENT '邮件主题',
  content TEXT NOT NULL COMMENT '邮件内容',
  html_content TEXT COMMENT 'HTML内容',
  template_code VARCHAR(50) COMMENT '模板代码',
  template_params JSON COMMENT '模板参数',
  attachments JSON COMMENT '附件列表',
  status VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态(pending/success/failed)',
  error_message TEXT COMMENT '错误信息',
  retry_count INT DEFAULT 0 COMMENT '重试次数',
  sent_at DATETIME COMMENT '发送时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_to_email (to_email),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='邮件发送记录表';

-- 3. 通知模板表
CREATE TABLE IF NOT EXISTS notification_templates (
  id INT PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(50) NOT NULL UNIQUE COMMENT '模板代码',
  name VARCHAR(100) NOT NULL COMMENT '模板名称',
  type VARCHAR(20) NOT NULL COMMENT '类型(sms/email/system)',
  title VARCHAR(255) COMMENT '标题',
  content TEXT NOT NULL COMMENT '内容模板',
  variables JSON COMMENT '变量列表',
  status VARCHAR(20) DEFAULT 'active' COMMENT '状态(active/inactive)',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_code (code),
  INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知模板表';

-- 4. 站内信表
CREATE TABLE IF NOT EXISTS system_notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL COMMENT '用户ID',
  title VARCHAR(255) NOT NULL COMMENT '标题',
  content TEXT NOT NULL COMMENT '内容',
  type VARCHAR(20) NOT NULL COMMENT '类型(system/order/payment/repair)',
  link_url VARCHAR(500) COMMENT '跳转链接',
  is_read BOOLEAN DEFAULT FALSE COMMENT '是否已读',
  read_at DATETIME COMMENT '阅读时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_is_read (is_read),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='站内信表';

-- 5. 文件管理表
CREATE TABLE IF NOT EXISTS files (
  id INT PRIMARY KEY AUTO_INCREMENT,
  filename VARCHAR(255) NOT NULL COMMENT '文件名',
  original_name VARCHAR(255) NOT NULL COMMENT '原始文件名',
  file_path VARCHAR(500) NOT NULL COMMENT '文件路径',
  file_url VARCHAR(500) NOT NULL COMMENT '访问URL',
  file_size BIGINT NOT NULL COMMENT '文件大小(字节)',
  file_type VARCHAR(50) NOT NULL COMMENT '文件类型(image/video/document)',
  mime_type VARCHAR(100) COMMENT 'MIME类型',
  category VARCHAR(50) COMMENT '分类(property/contract/repair/avatar)',
  uploader_id INT NOT NULL COMMENT '上传者ID',
  uploader_type VARCHAR(20) NOT NULL COMMENT '上传者类型(user/admin)',
  access_level VARCHAR(20) DEFAULT 'private' COMMENT '访问级别(public/private)',
  access_count INT DEFAULT 0 COMMENT '访问次数',
  storage_provider VARCHAR(20) DEFAULT 'aliyun' COMMENT '存储服务商',
  is_deleted BOOLEAN DEFAULT FALSE COMMENT '是否删除',
  deleted_at DATETIME COMMENT '删除时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_uploader (uploader_id, uploader_type),
  INDEX idx_category (category),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文件管理表';

-- 6. 智能门锁表
CREATE TABLE IF NOT EXISTS smart_locks (
  id INT PRIMARY KEY AUTO_INCREMENT,
  property_id INT NOT NULL COMMENT '房源ID',
  lock_id VARCHAR(100) NOT NULL UNIQUE COMMENT '门锁ID',
  lock_name VARCHAR(100) NOT NULL COMMENT '门锁名称',
  manufacturer VARCHAR(50) NOT NULL COMMENT '厂商(kejixia/yunding/sciener)',
  model VARCHAR(50) COMMENT '型号',
  mac_address VARCHAR(50) COMMENT 'MAC地址',
  status VARCHAR(20) DEFAULT 'online' COMMENT '状态(online/offline/fault)',
  battery_level INT COMMENT '电量(0-100)',
  signal_strength INT COMMENT '信号强度',
  firmware_version VARCHAR(50) COMMENT '固件版本',
  last_online_at DATETIME COMMENT '最后在线时间',
  installed_at DATETIME COMMENT '安装时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (property_id) REFERENCES properties(id),
  INDEX idx_property_id (property_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='智能门锁表';

-- 7. 门锁密码表
CREATE TABLE IF NOT EXISTS lock_passwords (
  id INT PRIMARY KEY AUTO_INCREMENT,
  lock_id INT NOT NULL COMMENT '门锁ID',
  password VARCHAR(20) NOT NULL COMMENT '密码',
  password_type VARCHAR(20) NOT NULL COMMENT '类型(permanent/temporary/one-time)',
  user_id INT COMMENT '关联用户ID',
  user_name VARCHAR(50) COMMENT '用户姓名',
  valid_from DATETIME NOT NULL COMMENT '生效时间',
  valid_to DATETIME COMMENT '失效时间',
  status VARCHAR(20) DEFAULT 'active' COMMENT '状态(active/expired/deleted)',
  created_by INT NOT NULL COMMENT '创建者ID',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (lock_id) REFERENCES smart_locks(id),
  INDEX idx_lock_id (lock_id),
  INDEX idx_user_id (user_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='门锁密码表';

-- 8. 开锁记录表
CREATE TABLE IF NOT EXISTS lock_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  lock_id INT NOT NULL COMMENT '门锁ID',
  user_id INT COMMENT '用户ID',
  user_name VARCHAR(50) COMMENT '用户姓名',
  unlock_type VARCHAR(20) NOT NULL COMMENT '开锁方式(password/fingerprint/card/remote/app)',
  unlock_method VARCHAR(50) COMMENT '具体方式',
  unlock_time DATETIME NOT NULL COMMENT '开锁时间',
  status VARCHAR(20) NOT NULL COMMENT '状态(success/failed)',
  error_message TEXT COMMENT '错误信息',
  ip_address VARCHAR(50) COMMENT 'IP地址',
  location VARCHAR(255) COMMENT '位置',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (lock_id) REFERENCES smart_locks(id),
  INDEX idx_lock_id (lock_id),
  INDEX idx_user_id (user_id),
  INDEX idx_unlock_time (unlock_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='开锁记录表';

-- 9. 智能电表/水表表
CREATE TABLE IF NOT EXISTS smart_meters (
  id INT PRIMARY KEY AUTO_INCREMENT,
  property_id INT NOT NULL COMMENT '房源ID',
  meter_id VARCHAR(100) NOT NULL UNIQUE COMMENT '电表/水表ID',
  meter_name VARCHAR(100) NOT NULL COMMENT '名称',
  meter_type VARCHAR(20) NOT NULL COMMENT '类型(electric/water/gas)',
  manufacturer VARCHAR(50) COMMENT '厂商',
  model VARCHAR(50) COMMENT '型号',
  current_reading DECIMAL(10,2) NOT NULL DEFAULT 0 COMMENT '当前读数',
  last_reading DECIMAL(10,2) DEFAULT 0 COMMENT '上次读数',
  reading_time DATETIME COMMENT '读数时间',
  unit VARCHAR(20) COMMENT '单位(kWh/m³)',
  status VARCHAR(20) DEFAULT 'normal' COMMENT '状态(normal/abnormal/offline)',
  installed_at DATETIME COMMENT '安装时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (property_id) REFERENCES properties(id),
  INDEX idx_property_id (property_id),
  INDEX idx_meter_type (meter_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='智能电表/水表表';

-- 10. 抄表记录表
CREATE TABLE IF NOT EXISTS meter_readings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  meter_id INT NOT NULL COMMENT '电表/水表ID',
  reading_value DECIMAL(10,2) NOT NULL COMMENT '读数',
  usage_amount DECIMAL(10,2) COMMENT '用量',
  reading_time DATETIME NOT NULL COMMENT '读数时间',
  reading_type VARCHAR(20) NOT NULL COMMENT '读数类型(auto/manual)',
  operator_id INT COMMENT '操作员ID',
  remark TEXT COMMENT '备注',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (meter_id) REFERENCES smart_meters(id),
  INDEX idx_meter_id (meter_id),
  INDEX idx_reading_time (reading_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='抄表记录表';

-- 11. 智能摄像头表
CREATE TABLE IF NOT EXISTS smart_cameras (
  id INT PRIMARY KEY AUTO_INCREMENT,
  property_id INT NOT NULL COMMENT '房源ID',
  camera_id VARCHAR(100) NOT NULL UNIQUE COMMENT '摄像头ID',
  camera_name VARCHAR(100) NOT NULL COMMENT '摄像头名称',
  manufacturer VARCHAR(50) COMMENT '厂商',
  model VARCHAR(50) COMMENT '型号',
  location VARCHAR(255) COMMENT '安装位置',
  rtsp_url VARCHAR(500) COMMENT 'RTSP流地址',
  status VARCHAR(20) DEFAULT 'online' COMMENT '状态(online/offline)',
  is_recording BOOLEAN DEFAULT FALSE COMMENT '是否录像',
  installed_at DATETIME COMMENT '安装时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (property_id) REFERENCES properties(id),
  INDEX idx_property_id (property_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='智能摄像头表';

-- 12. 摄像头告警记录表
CREATE TABLE IF NOT EXISTS camera_alerts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  camera_id INT NOT NULL COMMENT '摄像头ID',
  alert_type VARCHAR(20) NOT NULL COMMENT '告警类型(motion/face/abnormal)',
  alert_time DATETIME NOT NULL COMMENT '告警时间',
  snapshot_url VARCHAR(500) COMMENT '快照URL',
  video_url VARCHAR(500) COMMENT '视频URL',
  is_handled BOOLEAN DEFAULT FALSE COMMENT '是否处理',
  handler_id INT COMMENT '处理人ID',
  handle_time DATETIME COMMENT '处理时间',
  handle_remark TEXT COMMENT '处理备注',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (camera_id) REFERENCES smart_cameras(id),
  INDEX idx_camera_id (camera_id),
  INDEX idx_alert_time (alert_time),
  INDEX idx_is_handled (is_handled)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='摄像头告警记录表';

-- =============================================
-- 初始化数据
-- =============================================

-- 插入通知模板
INSERT INTO notification_templates (code, name, type, title, content, variables) VALUES
('SMS_VERIFY_CODE', '验证码短信', 'sms', NULL, '您的验证码是：${code}，${minutes}分钟内有效。', '["code", "minutes"]'),
('SMS_CONTRACT_SIGN', '合同签署通知', 'sms', NULL, '您的租房合同已生成，请及时登录小程序查看并签署。', '[]'),
('SMS_PAYMENT_REMIND', '缴费提醒', 'sms', NULL, '您有一笔${amount}元的账单即将到期，到期日期：${dueDate}，请及时缴纳。', '["amount", "dueDate"]'),
('SMS_REPAIR_ACCEPT', '报修受理通知', 'sms', NULL, '您的报修申请已受理，工单号：${orderNo}，我们将尽快为您处理。', '["orderNo"]'),
('EMAIL_WELCOME', '欢迎邮件', 'email', '欢迎使用公寓管家', '<h1>欢迎，${userName}！</h1><p>感谢您注册公寓管家系统。</p>', '["userName"]'),
('EMAIL_CONTRACT', '合同邮件', 'email', '租房合同', '<h2>尊敬的${userName}：</h2><p>您的租房合同已生成，请查看附件。</p>', '["userName"]'),
('SYSTEM_PAYMENT_SUCCESS', '支付成功通知', 'system', '支付成功', '您已成功支付${amount}元，订单号：${orderNo}', '["amount", "orderNo"]'),
('SYSTEM_REPAIR_COMPLETE', '报修完成通知', 'system', '报修已完成', '您的报修工单（${orderNo}）已完成，感谢您的耐心等待。', '["orderNo"]');

-- 创建索引优化
ALTER TABLE sms_logs ADD INDEX idx_phone_status (phone, status);
ALTER TABLE email_logs ADD INDEX idx_email_status (to_email, status);
ALTER TABLE files ADD INDEX idx_uploader_category (uploader_id, category);
ALTER TABLE lock_records ADD INDEX idx_lock_time (lock_id, unlock_time);
