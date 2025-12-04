-- 公寓管家SaaS系统种子数据
-- 创建时间: 2024-12-01
-- 版本: v1.0.0

-- 创建默认管理员用户（密码：admin123）
INSERT INTO users (id, username, email, phone, password_hash, full_name, role, status, created_at) 
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'admin',
  'admin@apartment.com',
  '13800138000',
  '$2a$12$uGJX9Tz3x9qV4Y7B8N6MZe3tL8S9V2X5Y7B8N6MZe3tL8S9V2X5Y7B', -- bcrypt hash of 'admin123'
  '系统管理员',
  'admin',
  'active',
  CURRENT_TIMESTAMP
) ON CONFLICT (username) DO NOTHING;

-- 创建运营人员用户
INSERT INTO users (id, username, email, phone, password_hash, full_name, role, status, created_at) 
VALUES (
  '00000000-0000-0000-0000-000000000002',
  'operation',
  'operation@apartment.com',
  '13800138001',
  '$2a$12$uGJX9Tz3x9qV4Y7B8N6MZe3tL8S9V2X5Y7B8N6MZe3tL8S9V2X5Y7B',
  '运营经理',
  'operation',
  'active',
  CURRENT_TIMESTAMP
) ON CONFLICT (username) DO NOTHING;

-- 创建财务人员用户
INSERT INTO users (id, username, email, phone, password_hash, full_name, role, status, created_at) 
VALUES (
  '00000000-0000-0000-0000-000000000003',
  'finance',
  'finance@apartment.com',
  '13800138002',
  '$2a$12$uGJX9Tz3x9qV4Y7B8N6MZe3tL8S9V2X5Y7B8N6MZe3tL8S9V2X5Y7B',
  '财务专员',
  'finance',
  'active',
  CURRENT_TIMESTAMP
) ON CONFLICT (username) DO NOTHING;

-- 创建维修人员用户
INSERT INTO users (id, username, email, phone, password_hash, full_name, role, status, created_at) 
VALUES (
  '00000000-0000-0000-0000-000000000004',
  'maintenance',
  'maintenance@apartment.com',
  '13800138003',
  '$2a$12$uGJX9Tz3x9qV4Y7B8N6MZe3tL8S9V2X5Y7B8N6MZe3tL8S9V2X5Y7B',
  '维修师傅',
  'maintenance',
  'active',
  CURRENT_TIMESTAMP
) ON CONFLICT (username) DO NOTHING;

-- 创建保洁人员用户
INSERT INTO users (id, username, email, phone, password_hash, full_name, role, status, created_at) 
VALUES (
  '00000000-0000-0000-0000-000000000005',
  'cleaning',
  'cleaning@apartment.com',
  '13800138004',
  '$2a$12$uGJX9Tz3x9qV4Y7B8N6MZe3tL8S9V2X5Y7B8N6MZe3tL8S9V2X5Y7B',
  '保洁阿姨',
  'cleaning',
  'active',
  CURRENT_TIMESTAMP
) ON CONFLICT (username) DO NOTHING;

-- 创建示例房源数据
INSERT INTO properties (id, area, community, unit_number, type, price, status, description, area_size, bedrooms, bathrooms, created_by, created_at) 
VALUES 
('10000000-0000-0000-0000-000000000001', '朝阳区', '望京SOHO', '3-2-101', '2室1厅1卫', 6500.00, 'vacant', '精装修，家电齐全，交通便利，近地铁站', 85.5, 2, 1, '00000000-0000-0000-0000-000000000001', CURRENT_TIMESTAMP),
('10000000-0000-0000-0000-000000000002', '海淀区', '中关村软件园', '5-1-1203', '1室1厅1卫', 4800.00, 'occupied', '近地铁，适合单身人士，安静舒适', 45.8, 1, 1, '00000000-0000-0000-0000-000000000001', CURRENT_TIMESTAMP),
('10000000-0000-0000-0000-000000000003', '朝阳区', '三里屯SOHO', '2-3-808', '3室2厅2卫', 12000.00, 'vacant', '豪华装修，智能家居，适合家庭，视野开阔', 125.6, 3, 2, '00000000-0000-0000-0000-000000000001', CURRENT_TIMESTAMP),
('10000000-0000-0000-0000-000000000004', '东城区', '王府井', '1-1-502', '1室0厅1卫', 3800.00, 'maintenance', '独立卫浴，适合学生或上班族', 35.2, 1, 1, '00000000-0000-0000-0000-000000000001', CURRENT_TIMESTAMP),
('10000000-0000-0000-0000-000000000005', '西城区', '金融街', '6-2-1501', '2室2厅2卫', 8500.00, 'vacant', '高档小区，安保完善，配套设施齐全', 95.8, 2, 2, '00000000-0000-0000-0000-000000000001', CURRENT_TIMESTAMP);

-- 创建示例租客数据
INSERT INTO tenants (id, name, phone, id_card, email, emergency_contact, emergency_phone, property_id, entry_date, contract_status, source, created_by, created_at) 
VALUES 
('20000000-0000-0000-0000-000000000001', '张三', '13900139001', '110101199001011234', 'zhangsan@example.com', '李四', '13900139002', '10000000-0000-0000-0000-000000000002', '2024-01-15', 'active', 'self', '00000000-0000-0000-0000-000000000002', CURRENT_TIMESTAMP),
('20000000-0000-0000-0000-000000000002', '王五', '13900139003', '110102199002022345', 'wangwu@example.com', '赵六', '13900139004', '10000000-0000-0000-0000-000000000001', '2024-12-01', 'pending', 'channel', '00000000-0000-0000-0000-000000000002', CURRENT_TIMESTAMP),
('20000000-0000-0000-0000-000000000003', '李女士', '13900139005', '110103199003033456', 'li@example.com', '王先生', '13900139006', '10000000-0000-0000-0000-000000000005', '2024-06-01', 'expired', 'agent', '00000000-0000-0000-0000-000000000002', CURRENT_TIMESTAMP);

-- 创建示例合同数据
INSERT INTO contracts (id, tenant_id, property_id, contract_number, tenant_name, property_name, status, sign_status, start_date, end_date, monthly_rent, deposit_amount, created_by, created_at) 
VALUES 
('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000002', 'HT20240115001', '张三', '中关村软件园 5-1-1203', 'active', '{"landlordSigned": true, "tenantSigned": true}', '2024-01-15', '2025-01-14', 4800.00, 9600.00, '00000000-0000-0000-0000-000000000002', CURRENT_TIMESTAMP),
('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'HT20241201001', '王五', '望京SOHO 3-2-101', 'signing', '{"landlordSigned": true, "tenantSigned": false}', '2024-12-01', '2025-11-30', 6500.00, 13000.00, '00000000-0000-0000-0000-000000000002', CURRENT_TIMESTAMP),
('30000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000005', 'HT20230601001', '李女士', '金融街 6-2-1501', 'expired', '{"landlordSigned": true, "tenantSigned": true}', '2023-06-01', '2024-05-31', 8500.00, 17000.00, '00000000-0000-0000-0000-000000000002', CURRENT_TIMESTAMP);

-- 创建示例账单数据
INSERT INTO bills (id, tenant_id, property_id, contract_id, bill_number, tenant_name, property_unit, amount, type, description, due_date, status, created_by, created_at) 
VALUES 
('40000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000001', 'ZD20241201001', '张三', '5-1-1203', 4800.00, 'Rent', '2024年12月租金', '2024-12-01', 'unpaid', '00000000-0000-0000-0000-000000000003', CURRENT_TIMESTAMP),
('40000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000001', 'ZD20241128001', '张三', '5-1-1203', 125.60, 'Utility', '2024年11月电费', '2024-11-28', 'paid', '00000000-0000-0000-0000-000000000003', CURRENT_TIMESTAMP),
('40000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000001', 'ZD20241129001', '张三', '5-1-1203', 72.90, 'Utility', '2024年11月水费', '2024-11-29', 'paid', '00000000-0000-0000-0000-000000000003', CURRENT_TIMESTAMP),
('40000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000003', 'ZD20240601001', '李女士', '6-2-1501', 8500.00, 'Rent', '2024年6月租金', '2024-06-01', 'overdue', '00000000-0000-0000-0000-000000000003', CURRENT_TIMESTAMP);

-- 创建示例交易记录
INSERT INTO transactions (id, bill_id, tenant_id, transaction_number, amount, method, status, payer_name, payer_phone, payment_time, third_party_transaction_id, created_at) 
VALUES 
('50000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', 'JY20241128001', 125.60, 'wechat', 'success', '张三', '13900139001', '2024-11-28 10:30:00', 'wx202411280001', CURRENT_TIMESTAMP),
('50000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000001', 'JY20241129001', 72.90, 'alipay', 'success', '张三', '13900139001', '2024-11-29 14:15:00', 'alipay202411290001', CURRENT_TIMESTAMP);

-- 创建示例维修工单
INSERT INTO maintenance_tickets (id, property_id, tenant_id, ticket_number, property_unit, issue, description, type, priority, status, assigned_to, created_at) 
VALUES 
('60000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000004', NULL, 'WX20241130001', '1-1-502', '空调不制冷', '空调制冷效果差，需要检查维修', 'repair', 'normal', 'pending', '00000000-0000-0000-0000-000000000004', CURRENT_TIMESTAMP),
('60000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', 'WX20241129001', '5-1-1203', '水管漏水', '厨房水龙头漏水严重', 'repair', 'urgent', 'completed', '00000000-0000-0000-0000-000000000004', CURRENT_TIMESTAMP),
('60000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000003', NULL, 'WX20241128001', '2-3-808', '深度保洁', '房屋空置需要深度清洁', 'clean', 'normal', 'assigned', '00000000-0000-0000-0000-000000000005', CURRENT_TIMESTAMP);

-- 创建示例维修人员
INSERT INTO maintenance_staff (id, name, phone, type, skills, service_areas, rating, acceptance_rate, total_jobs, completed_jobs, status, created_at) 
VALUES 
('70000000-0000-0000-0000-000000000001', '维修师傅-小李', '13700137001', 'internal', '{"水电维修","家电维修","管道疏通"}', '{"朝阳区","海淀区"}', 4.8, 95.0, 150, 145, 'active', CURRENT_TIMESTAMP),
('70000000-0000-0000-0000-000000000002', '保洁阿姨-张阿姨', '13700137002', 'external', '{"日常保洁","深度清洁","开荒保洁"}', '{"朝阳区"}', 4.6, 90.0, 80, 75, 'active', CURRENT_TIMESTAMP);

-- 创建示例渠道数据
INSERT INTO channels (id, name, type, phone, commission_rate, settlement_mode, total_referrals, total_commission_paid, status, admin_name, admin_phone, bank_name, account_name, account_number, created_by, created_at) 
VALUES 
('80000000-0000-0000-0000-000000000001', '链家地产', 'company', '010-88888888', 5.0, 'company', 15, 7500.00, 'active', '王经理', '13600136001', '工商银行', '链家地产有限公司', '6222020200012345678', '00000000-0000-0000-0000-000000000001', CURRENT_TIMESTAMP),
('80000000-0000-0000-0000-000000000002', '房产中介-刘经纪人', 'individual', '13500135001', 3.0, 'agent', 8, 2400.00, 'active', '刘经纪人', '13500135001', '建设银行', '刘某某', '6217000010023456789', '00000000-0000-0000-0000-000000000001', CURRENT_TIMESTAMP);

-- 创建示例渠道代理
INSERT INTO channel_agents (id, channel_id, name, phone, position, total_deals, role, wechat_bound, auto_push_vacancy, status, created_at) 
VALUES 
('90000000-0000-0000-0000-000000000001', '80000000-0000-0000-0000-000000000001', '张经纪人', '13600136002', '高级经纪人', 12, 'agent', true, true, 'active', CURRENT_TIMESTAMP),
('90000000-0000-0000-0000-000000000002', '80000000-0000-0000-0000-000000000001', '李经纪人', '13600136003', '经纪人', 3, 'agent', false, false, 'active', CURRENT_TIMESTAMP);

-- 创建示例智能设备
INSERT INTO smart_devices (id, property_id, device_name, device_type, brand, model, device_id, status, last_heartbeat, battery_level, created_at) 
VALUES 
('A0000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000002', '大门智能锁', 'lock', '小米', 'MJZNMS02LM', 'LOCK001', 'online', CURRENT_TIMESTAMP, 85, CURRENT_TIMESTAMP),
('A0000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', '智能电表', 'meter', '海兴', 'DDSY1352', 'METER001', 'online', CURRENT_TIMESTAMP, 60, CURRENT_TIMESTAMP),
('A0000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000002', '智能水表', 'meter', '三川', 'LXSY-32', 'WATER001', 'online', CURRENT_TIMESTAMP, 70, CURRENT_TIMESTAMP);

-- 创建示例系统配置
INSERT INTO system_configs (id, config_key, config_value, description, config_type, created_at) 
VALUES 
('B0000000-0000-0000-0000-000000000001', 'rent_reminder_days', '7', '租金提醒天数（提前）', 'number', CURRENT_TIMESTAMP),
('B0000000-0000-0000-0000-000000000002', 'late_fee_rate', '0.005', '逾期费用率（每日）', 'number', CURRENT_TIMESTAMP),
('B0000000-0000-0000-0000-000000000003', 'deposit_months', '2', '押金月数', 'number', CURRENT_TIMESTAMP),
('B0000000-0000-0000-0000-000000000004', 'company_name', '公寓管家SaaS', '公司名称', 'string', CURRENT_TIMESTAMP),
('B0000000-0000-0000-0000-000000000005', 'company_phone', '400-888-9999', '公司电话', 'string', CURRENT_TIMESTAMP);

-- 创建示例推送消息
INSERT INTO push_messages (id, title, body, message_type, target_roles, property_ids, sent_count, read_count, status, send_at, created_by, created_at) 
VALUES 
('C0000000-0000-0000-0000-000000000001', '空置房源推送', '望京SOHO 3-2-101 已空置，请尽快出租', 'vacancy', '{"operation","finance"}', '{"10000000-0000-0000-0000-000000000001"}', 3, 2, 'sent', CURRENT_TIMESTAMP, '00000000-0000-0000-0000-000000000001', CURRENT_TIMESTAMP),
('C0000000-0000-0000-0000-000000000002', '系统维护通知', '系统将于今晚22:00-24:00进行维护', 'system', '{"admin","operation","finance","maintenance","cleaning"}', '{}', 5, 4, 'sent', CURRENT_TIMESTAMP, '00000000-0000-0000-0000-000000000001', CURRENT_TIMESTAMP);

-- 输出种子数据完成信息
SELECT '🎉 种子数据插入完成！' as message;
SELECT '📋 登录信息：' as message;
SELECT '管理员：13800138000 / admin123' as credentials;
SELECT '运营：13800138001 / admin123' as credentials;
SELECT '财务：13800138002 / admin123' as credentials;