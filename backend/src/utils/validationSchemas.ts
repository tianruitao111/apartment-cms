import { z } from 'zod';

// Auth验证模式
export const authSchemas = {
  // 登录验证
  login: z.object({
    identifier: z.string().min(1, '用户名/手机号/邮箱不能为空'),
    password: z.string().min(6, '密码长度不能少于6位')
  }),
  
  // 手机号验证码登录
  phoneLogin: z.object({
    phone: z.string().regex(/^1[3-9]\d{9}$/, '手机号格式不正确'),
    code: z.string().length(6, '验证码必须为6位')
  }),
  
  // 邮箱验证码登录
  emailLogin: z.object({
    email: z.string().email('邮箱格式不正确'),
    code: z.string().length(6, '验证码必须为6位')
  }),
  
  // 注册验证
  register: z.object({
    name: z.string().min(1, '姓名不能为空'),
    phone: z.string().regex(/^1[3-9]\d{9}$/, '手机号格式不正确'),
    email: z.string().email('邮箱格式不正确').optional(),
    password: z.string().min(6, '密码长度不能少于6位'),
    role: z.enum(['admin', 'operation', 'finance', 'maintenance']).optional()
  }),
  
  // 验证码注册
  registerWithCode: z.object({
    name: z.string().min(1, '姓名不能为空'),
    phone: z.string().regex(/^1[3-9]\d{9}$/, '手机号格式不正确'),
    email: z.string().email('邮箱格式不正确').optional(),
    password: z.string().min(6, '密码长度不能少于6位'),
    code: z.string().length(6, '验证码必须为6位'),
    role: z.enum(['admin', 'operation', 'finance', 'maintenance']).optional()
  }),
  
  // 发送验证码
  sendCode: z.object({
    target: z.string().min(1, '目标不能为空'),
    type: z.enum(['sms', 'email'])
  }),
  
  // 刷新令牌验证
  refreshToken: z.object({
    refreshToken: z.string().min(1, '刷新令牌不能为空')
  }),
  
  // 修改密码验证
  changePassword: z.object({
    oldPassword: z.string().min(6, '旧密码长度不能少于6位'),
    newPassword: z.string().min(6, '新密码长度不能少于6位')
  }),
  
  // 忘记密码
  forgotPassword: z.object({
    target: z.string().min(1, '目标不能为空'),
    type: z.enum(['sms', 'email'])
  }),
  
  // 重置密码
  resetPassword: z.object({
    target: z.string().min(1, '目标不能为空'),
    type: z.enum(['sms', 'email']),
    code: z.string().length(6, '验证码必须为6位'),
    newPassword: z.string().min(6, '新密码长度不能少于6位')
  })
};

// Property验证模式
export const propertySchemas = {
  // 创建房源验证
  create: z.object({
    area: z.string().min(1, '区域不能为空'),
    community: z.string().min(1, '小区名称不能为空'),
    unitNumber: z.string().min(1, '单元号不能为空'),
    type: z.string().min(1, '房源类型不能为空'),
    price: z.number().positive('价格必须大于0'),
    status: z.enum(['VACANT', 'OCCUPIED', 'MAINTENANCE']).optional(),
    description: z.string().optional(),
    floor: z.number().optional(),
    totalFloor: z.number().optional(),
    orientation: z.string().optional(),
    buildingArea: z.number().optional(),
    usableArea: z.number().optional(),
    images: z.string().optional()
  }),
  
  // 更新房源验证
  update: z.object({
    area: z.string().min(1, '区域不能为空').optional(),
    community: z.string().min(1, '小区名称不能为空').optional(),
    unitNumber: z.string().min(1, '单元号不能为空').optional(),
    type: z.string().min(1, '房源类型不能为空').optional(),
    price: z.number().positive('价格必须大于0').optional(),
    status: z.enum(['VACANT', 'OCCUPIED', 'MAINTENANCE']).optional(),
    description: z.string().optional(),
    floor: z.number().optional(),
    totalFloor: z.number().optional(),
    orientation: z.string().optional(),
    buildingArea: z.number().optional(),
    usableArea: z.number().optional(),
    images: z.string().optional()
  }),
  
  // 房源列表查询验证
  list: z.object({
    page: z.string().regex(/^\d+$/, '页码必须是数字').optional(),
    limit: z.string().regex(/^\d+$/, '每页数量必须是数字').optional(),
    status: z.string().optional(),
    area: z.string().optional()
  }).optional()
};

// Tenant验证模式
export const tenantSchemas = {
  // 创建租客验证
  create: z.object({
    name: z.string().min(1, '姓名不能为空'),
    phone: z.string().regex(/^1[3-9]\d{9}$/, '手机号格式不正确'),
    idCard: z.string().regex(/^\d{17}[\dXx]$/, '身份证号格式不正确'),
    propertyId: z.string().min(1, '房源ID不能为空'),
    entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '入住日期格式不正确'),
    exitDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '退租日期格式不正确').optional(),
    contractStatus: z.enum(['ACTIVE', 'EXPIRED', 'TERMINATED']).optional(),
    source: z.string().optional(),
    channelId: z.string().optional(),
    notes: z.string().optional()
  }),
  
  // 更新租客验证
  update: z.object({
    name: z.string().min(1, '姓名不能为空').optional(),
    phone: z.string().regex(/^1[3-9]\d{9}$/, '手机号格式不正确').optional(),
    idCard: z.string().regex(/^\d{17}[\dXx]$/, '身份证号格式不正确').optional(),
    propertyId: z.string().min(1, '房源ID不能为空').optional(),
    entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '入住日期格式不正确').optional(),
    exitDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '退租日期格式不正确').optional(),
    contractStatus: z.enum(['ACTIVE', 'EXPIRED', 'TERMINATED']).optional(),
    source: z.string().optional(),
    channelId: z.string().optional(),
    notes: z.string().optional()
  })
};

// Contract验证模式
export const contractSchemas = {
  // 创建合同验证
  create: z.object({
    tenantId: z.string().min(1, '租客ID不能为空'),
    propertyId: z.string().min(1, '房源ID不能为空'),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '开始日期格式不正确'),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '结束日期格式不正确'),
    monthlyRent: z.number().positive('月租金必须大于0'),
    depositAmount: z.number().nonnegative('押金不能为负数').optional()
  }),
  
  // 签署合同验证
  sign: z.object({
    signerType: z.enum(['landlord', 'tenant']),
    signerName: z.string().min(1, '签署人姓名不能为空'),
    signerIdCard: z.string().regex(/^\d{17}[\dXx]$/, '身份证号格式不正确')
  }),
  
  // 续签合同验证
  renew: z.object({
    newEndDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '新的结束日期格式不正确'),
    newMonthlyRent: z.number().positive('月租金必须大于0').optional()
  }),
  
  // 终止合同验证
  terminate: z.object({
    reason: z.string().min(1, '终止原因不能为空')
  })
};

// Bill验证模式
export const billSchemas = {
  // 创建账单验证
  create: z.object({
    contractId: z.string().min(1, '合同ID不能为空'),
    amount: z.number().positive('金额必须大于0'),
    type: z.string().min(1, '账单类型不能为空'),
    dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '到期日期格式不正确'),
    description: z.string().optional()
  })
};

// MaintenanceTicket验证模式
export const maintenanceSchemas = {
  // 创建维修工单验证
  create: z.object({
    propertyId: z.string().min(1, '房源ID不能为空'),
    issue: z.string().min(1, '问题描述不能为空'),
    priority: z.enum(['LOW', 'NORMAL', 'HIGH', 'URGENT']).optional(),
    type: z.string().min(1, '维修类型不能为空').optional(),
    images: z.string().optional()
  })
};
