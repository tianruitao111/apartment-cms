
export type PropertyStatus = 'occupied' | 'vacant' | 'maintenance' | 'draft';

export interface Property {
  id: string;
  area: string;
  community: string;
  unitNumber: string; // e.g., "3-2-101"
  type: string; // e.g., "2 Bed 1 Bath"
  price: number;
  status: PropertyStatus;
  images: string[];
  assets: Asset[];
}

export interface Asset {
  id: string;
  name: string;
  brand: string;
  purchaseDate: string;
  warrantyEnd: string;
}

export interface Tenant {
  id: string;
  name: string;
  phone: string;
  idCard: string;
  propertyId: string;
  entryDate: string;
  contractStatus: 'active' | 'pending' | 'expired';
  source?: string; // e.g., 'self', 'channel'
  channelId?: string;
}

export interface Contract {
  id: string;
  tenantName: string;
  propertyName: string;
  status: 'pending' | 'signing' | 'active' | 'rejected' | 'expired'; // Expanded status
  signStatus?: { // New: E-Sign Details
      step: 'sent' | 'viewed' | 'signed_tenant' | 'sealed' | 'complete';
      tenantSignTime?: string;
      sealTime?: string;
      pdfUrl?: string;
  };
  startDate: string;
  endDate: string;
  lastReminded?: string;
}

export interface Bill {
  id: string;
  tenantName: string;
  propertyUnit: string;
  amount: number;
  type: 'Rent' | 'Utility' | 'Repair' | 'Deposit' | 'Commission' | 'LateFee'; // Added LateFee
  dueDate: string;
  status: 'paid' | 'unpaid' | 'overdue';
  lateFeeAmount?: number; // New field
  paymentId?: string; // Linked transaction
}

export interface Transaction { // New Type for Payment Records
    id: string;
    billId: string;
    amount: number;
    method: 'wechat' | 'alipay' | 'bank_transfer' | 'cash';
    status: 'success' | 'failed' | 'pending';
    paidAt: string;
    payerName: string;
}

export interface Ticket {
  id: string;
  propertyUnit: string;
  issue: string;
  priority: 'urgent' | 'normal';
  status: 'pending' | 'assigned' | 'completed';
  createdAt: string;
  type?: 'repair' | 'clean'; // Added type
}

export interface MaintenanceStaff {
  id: string;
  name: string;
  phone: string;
  type: 'internal' | 'external';
  skills: string[];
  area: string[];
  rating: number;
  acceptanceRate: number;
}

export interface Employee {
  id: string;
  name: string;
  phone: string;
  role: 'admin' | 'operation' | 'finance' | 'maintenance' | 'cleaning'; // Added roles
  status: 'active' | 'disabled';
  lastLogin: string;
}

export interface ChannelPaymentInfo {
  bankName: string;
  accountName: string;
  accountNumber: string;
}

export interface Channel {
  id: string;
  name: string;
  type: 'company' | 'individual'; // Company (Linkjia) or Individual (Broker)
  phone: string;
  commissionRate: number; // percentage of 1 month rent
  totalReferrals: number;
  totalCommissionPaid: number;
  status: 'active' | 'blacklisted';
  paymentInfo?: ChannelPaymentInfo;
  // New fields for Settlement Logic
  settlementMode: 'company' | 'agent'; // 'company' = Corporate Settlement, 'agent' = Individual Settlement
  adminName?: string; // Admin Name for Company type
  adminPhone?: string; // Admin Phone for login
}

export interface ChannelAgent {
  id: string;
  channelId: string;
  name: string;
  phone: string;
  position: string; // e.g., "Senior Agent"
  totalDeals: number;
  status: 'active' | 'inactive';
  wechatBound?: boolean; // New field
  autoPushVacancy?: boolean; // New field
  role: 'admin' | 'agent'; // 'admin' can see team stats, 'agent' sees self only
}

export interface PromotionChannel {
  id: string;
  platform: '58' | 'anjuke' | 'xhs' | 'xianyu' | 'gaode';
  name: string; // e.g. "58同城-北京"
  accountName: string; // e.g. "wangjing_rent_01"
  status: 'connected' | 'expired' | 'disconnected';
  lastSync?: string;
  managerId?: string;
}

export interface PushMessage {
  id: string;
  title: string;
  body: string;
  type: 'vacancy' | 'policy' | 'system';
  target: ('internal' | 'external')[];
  createdAt: string;
  propertyIds?: string[];
  isRead?: boolean;
}

export interface StatMetric {
  label: string;
  value: string | number;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  icon: 'money' | 'home' | 'alert';
}

// IoT Types
export interface SmartDevice {
  id: string;
  propertyId: string;
  name: string; // e.g. "主卧门锁"
  type: 'lock' | 'meter_elec' | 'meter_water';
  brand: string;
  status: 'online' | 'offline';
  battery?: number; // percentage
  signalStrength: 'high' | 'medium' | 'low';
  lastSync: string;
  reading?: number; // for meters
}

export interface DeviceLog {
  id: string;
  deviceId: string;
  deviceName: string;
  type: 'alert' | 'info' | 'command';
  content: string; // "Remote Open", "Password Created"
  operator?: string; // "Admin", "System", "Tenant"
  timestamp: string;
}

// SaaS Platform Types
export interface FeatureConfig {
  marketing: boolean;
  finance_advanced: boolean;
  channels_external: boolean;
}

export interface Merchant {
  id: string;
  name: string;
  plan: 'basic' | 'pro' | 'flagship';
  expiryDate: string;
  propertyLimit: number;
  propertyCount: number;
  features: FeatureConfig;
  status: 'active' | 'suspended';
}