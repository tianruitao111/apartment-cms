-- Performance optimization indexes for better query performance

-- Property indexes
CREATE INDEX IF NOT EXISTS "idx_property_merchant_status" ON "Property" ("merchantId", "status");
CREATE INDEX IF NOT EXISTS "idx_property_community_unit" ON "Property" ("community", "unitNumber");
CREATE INDEX IF NOT EXISTS "idx_property_created_at" ON "Property" ("createdAt" DESC);

-- Contract indexes
CREATE INDEX IF NOT EXISTS "idx_contract_status" ON "Contract" ("status");
CREATE INDEX IF NOT EXISTS "idx_contract_property" ON "Contract" ("propertyId");
CREATE INDEX IF NOT EXISTS "idx_contract_tenant" ON "Contract" ("tenantId");
CREATE INDEX IF NOT EXISTS "idx_contract_end_date" ON "Contract" ("endDate");

-- Tenant indexes
CREATE INDEX IF NOT EXISTS "idx_tenant_phone" ON "Tenant" ("phone");
CREATE INDEX IF NOT EXISTS "idx_tenant_name" ON "Tenant" ("name");

-- Bill indexes
CREATE INDEX IF NOT EXISTS "idx_bill_contract" ON "Bill" ("contractId");
CREATE INDEX IF NOT EXISTS "idx_bill_status" ON "Bill" ("status");
CREATE INDEX IF NOT EXISTS "idx_bill_due_date" ON "Bill" ("dueDate");

-- Ticket indexes
CREATE INDEX IF NOT EXISTS "idx_ticket_property" ON "Ticket" ("propertyId");
CREATE INDEX IF NOT EXISTS "idx_ticket_status" ON "Ticket" ("status");
CREATE INDEX IF NOT EXISTS "idx_ticket_priority" ON "Ticket" ("priority");

-- Payment indexes
CREATE INDEX IF NOT EXISTS "idx_payment_bill" ON "Payment" ("billId");
CREATE INDEX IF NOT EXISTS "idx_payment_status" ON "Payment" ("status");
CREATE INDEX IF NOT EXISTS "idx_payment_created_at" ON "Payment" ("createdAt" DESC);

-- Employee indexes
CREATE INDEX IF NOT EXISTS "idx_employee_merchant" ON "Employee" ("merchantId");
CREATE INDEX IF NOT EXISTS "idx_employee_phone" ON "Employee" ("phone");

-- SmartDevice indexes
CREATE INDEX IF NOT EXISTS "idx_device_property" ON "SmartDevice" ("propertyId");
CREATE INDEX IF NOT EXISTS "idx_device_status" ON "SmartDevice" ("status");

-- Composite indexes for common query patterns
CREATE INDEX IF NOT EXISTS "idx_property_search" ON "Property" ("merchantId", "status", "area");
CREATE INDEX IF NOT EXISTS "idx_contract_active" ON "Contract" ("status", "endDate");