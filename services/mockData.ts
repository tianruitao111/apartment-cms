
import { Property, Tenant, Bill, Ticket, Contract, MaintenanceStaff, Employee, Channel, PromotionChannel, Merchant, ChannelAgent, SmartDevice } from '../types';

export const mockProperties: Property[] = [
  {
    id: 'CY-001',
    area: '朝阳区',
    community: '阳光花园',
    unitNumber: '3-2-101',
    type: '两室一厅',
    price: 4500,
    status: 'occupied',
    images: ['https://picsum.photos/400/300'],
    assets: []
  },
  {
    id: 'HD-002',
    area: '海淀区',
    community: '书香公寓',
    unitNumber: '1-1-502',
    type: '一室一厅',
    price: 3200,
    status: 'vacant',
    images: ['https://picsum.photos/400/301'],
    assets: []
  },
  {
    id: 'CY-003',
    area: '朝阳区',
    community: 'CBD 国际公寓',
    unitNumber: 'B-1204',
    type: '开间',
    price: 6000,
    status: 'maintenance',
    images: ['https://picsum.photos/400/302'],
    assets: []
  }
];

export const mockTenants: Tenant[] = [
  {
    id: 'T-001',
    name: '张三',
    phone: '13800138000',
    idCard: '110***199001011234',
    propertyId: 'CY-001',
    entryDate: '2023-01-15',
    contractStatus: 'active',
    source: 'channel',
    channelId: 'CH-001'
  }
];

export const mockContracts: Contract[] = [
  {
    id: 'C-2023001',
    tenantName: '张三',
    propertyName: '阳光花园 3-2-101',
    status: 'active',
    startDate: '2023-01-15',
    endDate: '2024-01-14'
  },
  {
    id: 'C-2023002',
    tenantName: '李四',
    propertyName: '书香公寓 1-1-502',
    status: 'pending',
    startDate: '2023-11-01',
    endDate: '2024-10-31',
    lastReminded: '2023-10-28'
  }
];

export const mockBills: Bill[] = [
  {
    id: 'B-1001',
    tenantName: '张三',
    propertyUnit: '阳光花园 3-2-101',
    amount: 4500,
    type: 'Rent',
    dueDate: '2023-10-05',
    status: 'paid'
  },
  {
    id: 'B-1002',
    tenantName: '张三',
    propertyUnit: '阳光花园 3-2-101',
    amount: 4500,
    type: 'Rent',
    dueDate: '2023-11-05',
    status: 'overdue'
  }
];

export const mockTickets: Ticket[] = [
  {
    id: 'TK-001',
    propertyUnit: 'CBD 国际公寓 B-1204',
    issue: '空调漏水',
    priority: 'urgent',
    status: 'pending',
    createdAt: '2023-10-20',
    type: 'repair'
  },
  {
    id: 'TK-002',
    propertyUnit: '书香公寓 1-1-502',
    issue: '墙面修补',
    priority: 'normal',
    status: 'completed',
    createdAt: '2023-09-10',
    type: 'repair'
  },
  {
    id: 'TK-003',
    propertyUnit: '阳光花园 2-1-102',
    issue: '退租深度保洁',
    priority: 'normal',
    status: 'pending',
    createdAt: '2023-11-01',
    type: 'clean'
  }
];

export const mockStaff: MaintenanceStaff[] = [
  {
    id: 'S-001',
    name: '王师傅',
    phone: '13900000001',
    type: 'internal',
    skills: ['水电', '家电'],
    area: ['朝阳区'],
    rating: 4.8,
    acceptanceRate: 95
  },
  {
    id: 'S-002',
    name: '李工',
    phone: '13900000002',
    type: 'external',
    skills: ['墙体', '防水'],
    area: ['海淀区'],
    rating: 3.5,
    acceptanceRate: 70
  }
];

export const mockEmployees: Employee[] = [
  {
    id: 'EMP-001',
    name: '管理员',
    phone: '13800008888',
    role: 'admin',
    status: 'active',
    lastLogin: '2023-10-28 09:00'
  },
  {
    id: 'EMP-002',
    name: '小刘',
    phone: '13800006666',
    role: 'operation',
    status: 'active',
    lastLogin: '2023-10-28 08:30'
  },
  {
    id: 'EMP-003',
    name: '王姐',
    phone: '13800007777',
    role: 'finance',
    status: 'disabled',
    lastLogin: '2023-09-15 18:00'
  },
  {
    id: 'EMP-004',
    name: '张师傅',
    phone: '13800001111',
    role: 'maintenance',
    status: 'active',
    lastLogin: '2023-11-01 08:00'
  },
  {
    id: 'EMP-005',
    name: '李阿姨',
    phone: '13800002222',
    role: 'cleaning',
    status: 'active',
    lastLogin: '2023-11-01 07:30'
  }
];

export const mockChannels: Channel[] = [
  {
    id: 'CH-001',
    name: '链家地产 (望京店)',
    type: 'company',
    phone: '010-88888888',
    commissionRate: 50,
    totalReferrals: 12,
    totalCommissionPaid: 18000,
    status: 'active',
    settlementMode: 'company', // Company settlement
    adminName: '李经理',
    adminPhone: '13811112222',
    paymentInfo: {
        bankName: '中国工商银行北京望京支行',
        accountName: '北京链家房地产经纪有限公司',
        accountNumber: '0200 0035 0900 1234 567'
    }
  },
  {
    id: 'CH-002',
    name: '独立经纪人-小张',
    type: 'individual',
    phone: '15000000000',
    commissionRate: 35,
    totalReferrals: 3,
    totalCommissionPaid: 4500,
    status: 'active',
    settlementMode: 'agent', // Individual settlement
    paymentInfo: {
        bankName: '招商银行',
        accountName: '张三',
        accountNumber: '6225 8801 1234 5678'
    }
  }
];

export const mockChannelAgents: ChannelAgent[] = [
  {
    id: 'CA-001',
    channelId: 'CH-001',
    name: '李经理',
    phone: '13811112222',
    position: '店长',
    totalDeals: 5,
    status: 'active',
    wechatBound: true,
    autoPushVacancy: true,
    role: 'admin' // Admin of this channel
  },
  {
    id: 'CA-002',
    channelId: 'CH-001',
    name: '王经纪',
    phone: '13987654321',
    position: '高级经纪人',
    totalDeals: 7,
    status: 'active',
    wechatBound: false,
    autoPushVacancy: false,
    role: 'agent' // Regular agent
  }
];

export const mockPromotionChannels: PromotionChannel[] = [
  {
    id: 'PC-001',
    platform: '58',
    name: '58同城 - 企业号',
    accountName: 'bj_easyapt_01',
    status: 'connected',
    lastSync: '2023-10-29 10:00'
  },
  {
    id: 'PC-002',
    platform: 'anjuke',
    name: '安居客 - 品牌公寓',
    accountName: 'easyapt_official',
    status: 'connected',
    lastSync: '2023-10-29 10:05'
  },
  {
    id: 'PC-003',
    platform: 'xhs',
    name: '小红书 - 望京租房日记',
    accountName: 'easy_life_bj',
    status: 'connected',
    lastSync: '2023-10-28 18:00'
  },
  {
    id: 'PC-004',
    platform: 'xianyu',
    name: '闲鱼 - 房东直租',
    accountName: 'tb_987654321',
    status: 'expired',
    lastSync: '2023-10-01 12:00'
  },
  {
    id: 'PC-005',
    platform: 'gaode',
    name: '高德地图 - 租房频道',
    accountName: 'map_rent_001',
    status: 'connected',
    lastSync: '2023-11-01 09:30'
  },
  {
    id: 'PC-006',
    platform: 'xhs',
    name: '小红书 - 运营二号',
    accountName: 'bj_rent_daily',
    status: 'connected',
    lastSync: '2023-11-02 11:00'
  }
];

export const mockMerchants: Merchant[] = [
  {
    id: 'M-001',
    name: '寓见未来公寓',
    plan: 'flagship',
    expiryDate: '2025-12-31',
    propertyLimit: 1000,
    propertyCount: 128,
    features: {
      marketing: true,
      finance_advanced: true,
      channels_external: true
    },
    status: 'active'
  },
  {
    id: 'M-002',
    name: '安居乐业',
    plan: 'basic',
    expiryDate: '2024-06-30',
    propertyLimit: 50,
    propertyCount: 45,
    features: {
      marketing: false,
      finance_advanced: false,
      channels_external: false
    },
    status: 'active'
  }
];

export const mockSmartDevices: SmartDevice[] = [
  {
    id: 'D-LOCK-001',
    propertyId: 'CY-001',
    name: '3-2-101 大门锁',
    type: 'lock',
    brand: 'Tuya',
    status: 'online',
    battery: 85,
    signalStrength: 'high',
    lastSync: '10分钟前'
  },
  {
    id: 'D-ELEC-001',
    propertyId: 'CY-001',
    name: '3-2-101 电表',
    type: 'meter_elec',
    brand: 'Tuya',
    status: 'online',
    signalStrength: 'medium',
    lastSync: '1小时前',
    reading: 2453.5
  },
  {
    id: 'D-LOCK-002',
    propertyId: 'HD-002',
    name: '1-1-502 智能锁',
    type: 'lock',
    brand: 'TTLock',
    status: 'offline', // Offline
    battery: 15, // Low battery
    signalStrength: 'low',
    lastSync: '3天前'
  }
];