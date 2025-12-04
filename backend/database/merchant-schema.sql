-- 商家管理系统数据库表结构
-- 创建时间: 2025-04-03
-- 版本: v1.0.0

-- ============================================-- 1. 商家套餐表-- ============================================
CREATE TABLE IF NOT EXISTS merchant_plans (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    price REAL NOT NULL,
    period TEXT NOT NULL CHECK (period IN ('monthly', 'quarterly', 'yearly')),
    property_limit INTEGER NOT NULL DEFAULT 100,
    tenant_limit INTEGER NOT NULL DEFAULT 500,
    features TEXT NOT NULL DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================-- 2. 商家表-- ============================================
CREATE TABLE IF NOT EXISTS merchants (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    contact TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT UNIQUE,
    address TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'suspended', 'inactive')),
    plan_id TEXT REFERENCES merchant_plans(id),
    expiry_date DATETIME,
    property_count INTEGER NOT NULL DEFAULT 0,
    tenant_count INTEGER NOT NULL DEFAULT 0,
    created_by TEXT REFERENCES users(id),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================-- 3. 商家房源关联表-- ============================================
CREATE TABLE IF NOT EXISTS merchant_properties (
    id TEXT PRIMARY KEY,
    merchant_id TEXT NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    assigned_by TEXT REFERENCES users(id),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(merchant_id, property_id)
);

-- ============================================-- 4. 商家用户表-- ============================================
CREATE TABLE IF NOT EXISTS merchant_users (
    id TEXT PRIMARY KEY,
    merchant_id TEXT NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    username TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    avatar_url TEXT,
    role TEXT NOT NULL CHECK (role IN ('admin', 'operation', 'finance', 'maintenance')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled', 'suspended')),
    last_login DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(merchant_id, username),
    UNIQUE(merchant_id, email)
);

-- ============================================-- 5. 商家统计数据表-- ============================================
CREATE TABLE IF NOT EXISTS merchant_statistics (
    id TEXT PRIMARY KEY,
    merchant_id TEXT NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    stat_date DATE NOT NULL,
    property_count INTEGER DEFAULT 0,
    tenant_count INTEGER DEFAULT 0,
    contract_count INTEGER DEFAULT 0,
    revenue REAL DEFAULT 0,
    expense REAL DEFAULT 0,
    profit REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(merchant_id, stat_date)
);

-- ============================================-- 初始化数据-- ============================================
-- 初始化商家套餐
INSERT INTO merchant_plans (id, name, description, price, period, property_limit, tenant_limit, features, status) VALUES
('1', '试用版', '适合小型公寓管理公司', 0.00, 'monthly', 50, 200, '{"property_management": true, "tenant_management": true, "contract_management": true, "finance_management": false, "marketing": false}', 'active'),
('2', '标准版', '适合中型公寓管理公司', 999.00, 'monthly', 200, 1000, '{"property_management": true, "tenant_management": true, "contract_management": true, "finance_management": true, "marketing": true, "basic_analytics": true}', 'active'),
('3', '企业版', '适合大型公寓管理公司', 2999.00, 'monthly', 1000, 5000, '{"property_management": true, "tenant_management": true, "contract_management": true, "finance_management": true, "marketing": true, "advanced_analytics": true, "custom_features": true, "priority_support": true}', 'active');

-- ============================================-- 更新时间触发器-- ============================================
CREATE TRIGGER update_merchant_plans_updated_at 
BEFORE UPDATE ON merchant_plans 
FOR EACH ROW 
BEGIN
    UPDATE merchant_plans SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER update_merchants_updated_at 
BEFORE UPDATE ON merchants 
FOR EACH ROW 
BEGIN
    UPDATE merchants SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER update_merchant_users_updated_at 
BEFORE UPDATE ON merchant_users 
FOR EACH ROW 
BEGIN
    UPDATE merchant_users SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;
