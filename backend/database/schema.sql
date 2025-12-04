-- 公寓管家SaaS系统数据库表结构
-- 创建时间: 2024-01-01
-- 版本: v1.0.0

-- 启用必要的扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    avatar_url VARCHAR(255),
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'operation', 'finance', 'maintenance', 'cleaning')),
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled', 'suspended')),
    wechat_openid VARCHAR(100),
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建用户表索引
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_wechat_openid ON users(wechat_openid);

-- 房源表
CREATE TABLE IF NOT EXISTS properties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    area VARCHAR(100) NOT NULL,
    community VARCHAR(100) NOT NULL,
    unit_number VARCHAR(50) NOT NULL,
    type VARCHAR(50) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'vacant' CHECK (status IN ('occupied', 'vacant', 'maintenance', 'draft')),
    description TEXT,
    images TEXT[] DEFAULT '{}',
    floor_plan VARCHAR(255),
    area_size DECIMAL(8,2),
    bedrooms INTEGER DEFAULT 1,
    bathrooms INTEGER DEFAULT 1,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(area, community, unit_number)
);

-- 创建房源表索引
CREATE INDEX idx_properties_area ON properties(area);
CREATE INDEX idx_properties_community ON properties(community);
CREATE INDEX idx_properties_status ON properties(status);
CREATE INDEX idx_properties_price ON properties(price);
CREATE INDEX idx_properties_created_by ON properties(created_by);

-- 房产设备表
CREATE TABLE IF NOT EXISTS property_assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    brand VARCHAR(100),
    model VARCHAR(100),
    purchase_date DATE,
    warranty_end DATE,
    status VARCHAR(20) DEFAULT 'normal' CHECK (status IN ('normal', 'damaged', 'replaced')),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建房产设备表索引
CREATE INDEX idx_property_assets_property_id ON property_assets(property_id);
CREATE INDEX idx_property_assets_status ON property_assets(status);

-- 租客表
CREATE TABLE IF NOT EXISTS tenants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    id_card VARCHAR(18) UNIQUE NOT NULL,
    email VARCHAR(100),
    emergency_contact VARCHAR(100),
    emergency_phone VARCHAR(20),
    property_id UUID REFERENCES properties(id),
    entry_date DATE,
    contract_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (contract_status IN ('active', 'pending', 'expired')),
    source VARCHAR(20) CHECK (source IN ('self', 'channel', 'agent')),
    channel_id UUID,
    notes TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建租客表索引
CREATE INDEX idx_tenants_phone ON tenants(phone);
CREATE INDEX idx_tenants_id_card ON tenants(id_card);
CREATE INDEX idx_tenants_property_id ON tenants(property_id);
CREATE INDEX idx_tenants_contract_status ON tenants(contract_status);
CREATE INDEX idx_tenants_source ON tenants(source);

-- 合同表
CREATE TABLE IF NOT EXISTS contracts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    property_id UUID NOT NULL REFERENCES properties(id),
    contract_number VARCHAR(50) UNIQUE NOT NULL,
    tenant_name VARCHAR(100) NOT NULL,
    property_name VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'signing', 'active', 'rejected', 'expired')),
    sign_status JSONB DEFAULT '{}',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    monthly_rent DECIMAL(10,2) NOT NULL,
    deposit_amount DECIMAL(10,2),
    contract_url VARCHAR(255),
    signed_pdf_url VARCHAR(255),
    last_reminded TIMESTAMP,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建合同表索引
CREATE INDEX idx_contracts_tenant_id ON contracts(tenant_id);
CREATE INDEX idx_contracts_property_id ON contracts(property_id);
CREATE INDEX idx_contracts_status ON contracts(status);
CREATE INDEX idx_contracts_start_date ON contracts(start_date);
CREATE INDEX idx_contracts_end_date ON contracts(end_date);

-- 账单表
CREATE TABLE IF NOT EXISTS bills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    property_id UUID NOT NULL REFERENCES properties(id),
    contract_id UUID REFERENCES contracts(id),
    bill_number VARCHAR(50) UNIQUE NOT NULL,
    tenant_name VARCHAR(100) NOT NULL,
    property_unit VARCHAR(100) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('Rent', 'Utility', 'Repair', 'Deposit', 'Commission', 'LateFee')),
    description TEXT,
    due_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'unpaid' CHECK (status IN ('paid', 'unpaid', 'overdue')),
    late_fee_amount DECIMAL(10,2) DEFAULT 0,
    payment_id UUID,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建账单表索引
CREATE INDEX idx_bills_tenant_id ON bills(tenant_id);
CREATE INDEX idx_bills_property_id ON bills(property_id);
CREATE INDEX idx_bills_contract_id ON bills(contract_id);
CREATE INDEX idx_bills_type ON bills(type);
CREATE INDEX idx_bills_status ON bills(status);
CREATE INDEX idx_bills_due_date ON bills(due_date);

-- 交易记录表（增强版）
CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bill_id UUID REFERENCES bills(id),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    transaction_number VARCHAR(50) UNIQUE NOT NULL,
    order_id VARCHAR(100) UNIQUE, -- 支付平台订单号
    amount DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('WECHAT_PAY', 'ALIPAY', 'BANK_TRANSFER', 'CASH')),
    status VARCHAR(20) NOT NULL CHECK (status IN ('PENDING', 'SUCCESS', 'FAILED', 'CANCELLED', 'REFUNDED')),
    payer_name VARCHAR(100) NOT NULL,
    payer_phone VARCHAR(20),
    payment_time TIMESTAMP,
    payment_transaction_id VARCHAR(100), -- 支付平台交易流水号
    refunded_amount DECIMAL(10,2) DEFAULT 0,
    payment_details JSONB DEFAULT '{}',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建交易记录表索引
CREATE INDEX idx_transactions_bill_id ON transactions(bill_id);
CREATE INDEX idx_transactions_tenant_id ON transactions(tenant_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_payment_time ON transactions(payment_time);
CREATE INDEX idx_transactions_order_id ON transactions(order_id);
CREATE INDEX idx_transactions_payment_method ON transactions(payment_method);

-- 退款记录表
CREATE TABLE IF NOT EXISTS refunds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaction_id UUID NOT NULL REFERENCES transactions(id),
    refund_no VARCHAR(50) UNIQUE NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'SUCCESS', 'FAILED', 'CANCELLED')),
    refund_transaction_id VARCHAR(100), -- 支付平台退款流水号
    completed_at TIMESTAMP,
    failed_reason TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建退款记录表索引
CREATE INDEX idx_refunds_transaction_id ON refunds(transaction_id);
CREATE INDEX idx_refunds_refund_no ON refunds(refund_no);
CREATE INDEX idx_refunds_status ON refunds(status);
CREATE INDEX idx_refunds_created_at ON refunds(created_at);

-- 对账单表
CREATE TABLE IF NOT EXISTS reconciliations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reconciliation_no VARCHAR(50) UNIQUE NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('WECHAT_PAY', 'ALIPAY', 'ALL')),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')),
    local_total_amount DECIMAL(12,2) DEFAULT 0,
    local_transaction_count INTEGER DEFAULT 0,
    third_party_total_amount DECIMAL(12,2) DEFAULT 0,
    third_party_transaction_count INTEGER DEFAULT 0,
    matched_count INTEGER DEFAULT 0,
    unmatched_count INTEGER DEFAULT 0,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建对账单表索引
CREATE INDEX idx_reconciliations_reconciliation_no ON reconciliations(reconciliation_no);
CREATE INDEX idx_reconciliations_start_date ON reconciliations(start_date);
CREATE INDEX idx_reconciliations_end_date ON reconciliations(end_date);
CREATE INDEX idx_reconciliations_payment_method ON reconciliations(payment_method);
CREATE INDEX idx_reconciliations_status ON reconciliations(status);

-- 对账明细表
CREATE TABLE IF NOT EXISTS reconciliation_details (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reconciliation_id UUID NOT NULL REFERENCES reconciliations(id) ON DELETE CASCADE,
    transaction_id UUID REFERENCES transactions(id),
    order_id VARCHAR(100),
    payment_transaction_id VARCHAR(100),
    local_amount DECIMAL(10,2) DEFAULT 0,
    local_status VARCHAR(20) DEFAULT 'NOT_FOUND',
    third_party_amount DECIMAL(10,2) DEFAULT 0,
    third_party_status VARCHAR(20) DEFAULT 'NOT_FOUND',
    status VARCHAR(20) NOT NULL CHECK (status IN ('MATCHED', 'UNMATCHED', 'DISCREPANCY', 'IGNORED')),
    discrepancy_reason TEXT,
    fixed_at TIMESTAMP,
    fixed_by VARCHAR(20) CHECK (fixed_by IN ('SYSTEM', 'MANUAL')),
    fix_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建对账明细表索引
CREATE INDEX idx_reconciliation_details_reconciliation_id ON reconciliation_details(reconciliation_id);
CREATE INDEX idx_reconciliation_details_transaction_id ON reconciliation_details(transaction_id);
CREATE INDEX idx_reconciliation_details_order_id ON reconciliation_details(order_id);
CREATE INDEX idx_reconciliation_details_payment_transaction_id ON reconciliation_details(payment_transaction_id);
CREATE INDEX idx_reconciliation_details_status ON reconciliation_details(status);

-- 催收记录表
CREATE TABLE IF NOT EXISTS collection_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bill_id UUID NOT NULL REFERENCES bills(id),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    collection_type VARCHAR(20) NOT NULL CHECK (collection_type IN ('AUTO_DEDUCTION', 'REMINDER', 'WARNING', 'LEGAL')),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SENT', 'SUCCESS', 'FAILED')),
    amount DECIMAL(10,2) NOT NULL,
    attempt_count INTEGER DEFAULT 1,
    next_attempt_time TIMESTAMP,
    result_details JSONB DEFAULT '{}',
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建催收记录表索引
CREATE INDEX idx_collection_records_bill_id ON collection_records(bill_id);
CREATE INDEX idx_collection_records_tenant_id ON collection_records(tenant_id);
CREATE INDEX idx_collection_records_collection_type ON collection_records(collection_type);
CREATE INDEX idx_collection_records_status ON collection_records(status);
CREATE INDEX idx_collection_records_next_attempt_time ON collection_records(next_attempt_time);

-- 维修工单表
CREATE TABLE IF NOT EXISTS maintenance_tickets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id),
    tenant_id UUID REFERENCES tenants(id),
    ticket_number VARCHAR(50) UNIQUE NOT NULL,
    property_unit VARCHAR(100) NOT NULL,
    issue VARCHAR(200) NOT NULL,
    description TEXT,
    type VARCHAR(20) CHECK (type IN ('repair', 'clean')),
    priority VARCHAR(20) NOT NULL DEFAULT 'normal' CHECK (priority IN ('urgent', 'normal')),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'assigned', 'in_progress', 'completed', 'cancelled')),
    assigned_to UUID REFERENCES users(id),
    images TEXT[] DEFAULT '{}',
    completion_notes TEXT,
    tenant_rating INTEGER CHECK (tenant_rating >= 1 AND tenant_rating <= 5),
    tenant_feedback TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建维修工单表索引
CREATE INDEX idx_maintenance_tickets_property_id ON maintenance_tickets(property_id);
CREATE INDEX idx_maintenance_tickets_tenant_id ON maintenance_tickets(tenant_id);
CREATE INDEX idx_maintenance_tickets_status ON maintenance_tickets(status);
CREATE INDEX idx_maintenance_tickets_priority ON maintenance_tickets(priority);
CREATE INDEX idx_maintenance_tickets_assigned_to ON maintenance_tickets(assigned_to);

-- 维修人员表
CREATE TABLE IF NOT EXISTS maintenance_staff (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('internal', 'external')),
    skills TEXT[] DEFAULT '{}',
    service_areas TEXT[] DEFAULT '{}',
    rating DECIMAL(3,2) DEFAULT 0.0 CHECK (rating >= 0 AND rating <= 5),
    acceptance_rate DECIMAL(5,2) DEFAULT 0.0 CHECK (acceptance_rate >= 0 AND acceptance_rate <= 100),
    total_jobs INTEGER DEFAULT 0,
    completed_jobs INTEGER DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建维修人员表索引
CREATE INDEX idx_maintenance_staff_phone ON maintenance_staff(phone);
CREATE INDEX idx_maintenance_staff_type ON maintenance_staff(type);
CREATE INDEX idx_maintenance_staff_status ON maintenance_staff(status);
CREATE INDEX idx_maintenance_staff_rating ON maintenance_staff(rating);

-- 渠道表
CREATE TABLE IF NOT EXISTS channels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('company', 'individual')),
    phone VARCHAR(20) NOT NULL,
    commission_rate DECIMAL(5,2) NOT NULL CHECK (commission_rate >= 0 AND commission_rate <= 100),
    settlement_mode VARCHAR(20) NOT NULL DEFAULT 'agent' CHECK (settlement_mode IN ('company', 'agent')),
    total_referrals INTEGER DEFAULT 0,
    total_commission_paid DECIMAL(12,2) DEFAULT 0.00,
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'blacklisted', 'inactive')),
    admin_name VARCHAR(100),
    admin_phone VARCHAR(20),
    bank_name VARCHAR(100),
    account_name VARCHAR(100),
    account_number VARCHAR(50),
    notes TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建渠道表索引
CREATE INDEX idx_channels_phone ON channels(phone);
CREATE INDEX idx_channels_type ON channels(type);
CREATE INDEX idx_channels_status ON channels(status);

-- 渠道代理表
CREATE TABLE IF NOT EXISTS channel_agents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    channel_id UUID NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    position VARCHAR(100),
    total_deals INTEGER DEFAULT 0,
    role VARCHAR(20) NOT NULL DEFAULT 'agent' CHECK (role IN ('admin', 'agent')),
    wechat_bound BOOLEAN DEFAULT false,
    auto_push_vacancy BOOLEAN DEFAULT false,
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建渠道代理表索引
CREATE INDEX idx_channel_agents_channel_id ON channel_agents(channel_id);
CREATE INDEX idx_channel_agents_phone ON channel_agents(phone);
CREATE INDEX idx_channel_agents_status ON channel_agents(status);

-- 智能设备表
CREATE TABLE IF NOT EXISTS smart_devices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID REFERENCES properties(id),
    device_name VARCHAR(100) NOT NULL,
    device_type VARCHAR(50) NOT NULL CHECK (device_type IN ('lock', 'meter', 'camera', 'sensor')),
    brand VARCHAR(100),
    model VARCHAR(100),
    device_id VARCHAR(100) UNIQUE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'online' CHECK (status IN ('online', 'offline', 'error', 'maintenance')),
    last_heartbeat TIMESTAMP,
    configuration JSONB DEFAULT '{}',
    api_endpoint VARCHAR(255),
    api_key VARCHAR(255),
    battery_level INTEGER CHECK (battery_level >= 0 AND battery_level <= 100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建智能设备表索引
CREATE INDEX idx_smart_devices_property_id ON smart_devices(property_id);
CREATE INDEX idx_smart_devices_device_type ON smart_devices(device_type);
CREATE INDEX idx_smart_devices_status ON smart_devices(status);
CREATE INDEX idx_smart_devices_device_id ON smart_devices(device_id);

-- 设备日志表
CREATE TABLE IF NOT EXISTS device_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_id UUID NOT NULL REFERENCES smart_devices(id) ON DELETE CASCADE,
    device_name VARCHAR(100) NOT NULL,
    log_type VARCHAR(20) NOT NULL CHECK (log_type IN ('info', 'command', 'alert', 'error')),
    content TEXT NOT NULL,
    operator VARCHAR(100),
    operator_type VARCHAR(20) CHECK (operator_type IN ('system', 'user', 'tenant', 'admin')),
    extra_data JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建设备日志表索引
CREATE INDEX idx_device_logs_device_id ON device_logs(device_id);
CREATE INDEX idx_device_logs_log_type ON device_logs(log_type);
CREATE INDEX idx_device_logs_created_at ON device_logs(created_at);

-- 推送消息表
CREATE TABLE IF NOT EXISTS push_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    body TEXT NOT NULL,
    message_type VARCHAR(20) NOT NULL CHECK (message_type IN ('vacancy', 'system', 'payment', 'maintenance', 'contract')),
    target TEXT[] DEFAULT '{}',
    target_roles TEXT[] DEFAULT '{}',
    property_ids TEXT[] DEFAULT '{}',
    sent_count INTEGER DEFAULT 0,
    read_count INTEGER DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'cancelled')),
    send_at TIMESTAMP,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建推送消息表索引
CREATE INDEX idx_push_messages_message_type ON push_messages(message_type);
CREATE INDEX idx_push_messages_status ON push_messages(status);
CREATE INDEX idx_push_messages_send_at ON push_messages(send_at);

-- 系统配置表
CREATE TABLE IF NOT EXISTS system_configs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    config_key VARCHAR(100) UNIQUE NOT NULL,
    config_value TEXT,
    description TEXT,
    config_type VARCHAR(20) DEFAULT 'string' CHECK (config_type IN ('string', 'number', 'boolean', 'json')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建系统配置表索引
CREATE INDEX idx_system_configs_config_key ON system_configs(config_key);

-- 操作日志表
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(50) NOT NULL,
    resource_type VARCHAR(50) NOT NULL,
    resource_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建操作日志表索引
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_resource_type ON audit_logs(resource_type);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- 创建更新时间触发器函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为所有需要的表添加更新时间触发器
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_properties_updated_at BEFORE UPDATE ON properties FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_property_assets_updated_at BEFORE UPDATE ON property_assets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON tenants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_contracts_updated_at BEFORE UPDATE ON contracts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bills_updated_at BEFORE UPDATE ON bills FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_refunds_updated_at BEFORE UPDATE ON refunds FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reconciliations_updated_at BEFORE UPDATE ON reconciliations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_collection_records_updated_at BEFORE UPDATE ON collection_records FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_maintenance_tickets_updated_at BEFORE UPDATE ON maintenance_tickets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_maintenance_staff_updated_at BEFORE UPDATE ON maintenance_staff FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_channels_updated_at BEFORE UPDATE ON channels FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_channel_agents_updated_at BEFORE UPDATE ON channel_agents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_smart_devices_updated_at BEFORE UPDATE ON smart_devices FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_system_configs_updated_at BEFORE UPDATE ON system_configs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_push_messages_updated_at BEFORE UPDATE ON push_messages FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();