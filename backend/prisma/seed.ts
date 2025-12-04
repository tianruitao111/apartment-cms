import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create default merchant
  const merchant = await prisma.merchant.upsert({
    where: { name: 'Demo Apartment Company' },
    update: {},
    create: {
      name: 'Demo Apartment Company',
      plan: 'PRO',
      expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
      propertyLimit: 50,
      propertyCount: 0,
      features: JSON.stringify({
        marketing: true,
        finance_advanced: true,
        channels_external: true
      }),
      status: 'ACTIVE'
    }
  });

  console.log('✅ Created merchant:', merchant.name);

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const adminEmployee = await prisma.employee.upsert({
    where: { phone: '13800138000' },
    update: {},
    create: {
      merchantId: merchant.id,
      name: 'System Administrator',
      phone: '13800138000',
      email: 'admin@apartment-manager.com',
      password: hashedPassword,
      role: 'ADMIN',
      status: 'ACTIVE',
      lastLogin: new Date()
    }
  });

  console.log('✅ Created admin user:', adminEmployee.name);

  // Create operation staff
  const operationEmployee = await prisma.employee.upsert({
    where: { phone: '13800138001' },
    update: {},
    create: {
      merchantId: merchant.id,
      name: 'Operation Manager',
      phone: '13800138001',
      email: 'operation@apartment-manager.com',
      password: hashedPassword,
      role: 'OPERATION',
      status: 'ACTIVE'
    }
  });

  console.log('✅ Created operation user:', operationEmployee.name);

  // Create finance staff
  const financeEmployee = await prisma.employee.upsert({
    where: { phone: '13800138002' },
    update: {},
    create: {
      merchantId: merchant.id,
      name: 'Finance Manager',
      phone: '13800138002',
      email: 'finance@apartment-manager.com',
      password: hashedPassword,
      role: 'FINANCE',
      status: 'ACTIVE'
    }
  });

  console.log('✅ Created finance user:', financeEmployee.name);

  // Create sample properties
  const properties = await Promise.all([
    prisma.property.create({
      data: {
        merchantId: merchant.id,
        area: '朝阳区',
        community: '望京SOHO',
        unitNumber: '3-2-101',
        type: '2室1厅1卫',
        price: 6500.00,
        status: 'VACANT',
        description: '精装修，家电齐全，交通便利',
        floor: 2,
        totalFloor: 18,
        orientation: '南',
        buildingArea: 85.5,
        usableArea: 72.3,
        images: JSON.stringify([
          '/images/property1-living.jpg',
          '/images/property1-bedroom1.jpg',
          '/images/property1-bedroom2.jpg',
          '/images/property1-kitchen.jpg',
          '/images/property1-bathroom.jpg'
        ])
      }
    }),
    prisma.property.create({
      data: {
        merchantId: merchant.id,
        area: '海淀区',
        community: '中关村软件园',
        unitNumber: '5-1-1203',
        type: '1室1厅1卫',
        price: 4800.00,
        status: 'OCCUPIED',
        description: '近地铁，适合单身人士',
        floor: 12,
        totalFloor: 20,
        orientation: '东南',
        buildingArea: 45.8,
        usableArea: 38.5,
        images: JSON.stringify([
          '/images/property2-living.jpg',
          '/images/property2-bedroom.jpg',
          '/images/property2-bathroom.jpg'
        ])
      }
    }),
    prisma.property.create({
      data: {
        merchantId: merchant.id,
        area: '朝阳区',
        community: '三里屯SOHO',
        unitNumber: '2-3-808',
        type: '3室2厅2卫',
        price: 12000.00,
        status: 'VACANT',
        description: '豪华装修，智能家居，适合家庭',
        floor: 8,
        totalFloor: 15,
        orientation: '南北',
        buildingArea: 125.6,
        usableArea: 108.3,
        images: JSON.stringify([
          '/images/property3-living.jpg',
          '/images/property3-bedroom1.jpg',
          '/images/property3-bedroom2.jpg',
          '/images/property3-bedroom3.jpg',
          '/images/property3-kitchen.jpg'
        ])
      }
    })
  ]);

  console.log(`✅ Created ${properties.length} sample properties`);

  // Update property count
  await prisma.merchant.update({
    where: { id: merchant.id },
    data: { propertyCount: properties.length }
  });

  // Create sample tenants
  const tenants = await Promise.all([
    prisma.tenant.create({
      data: {
        propertyId: properties[1].id,
        name: '张三',
        phone: '13900139001',
        idCard: '110101199001011234',
        emergencyContact: '李四',
        emergencyPhone: '13900139002',
        entryDate: new Date('2024-01-15'),
        contractStatus: 'ACTIVE',
        source: 'SELF',
        notes: '工作稳定，信用良好'
      }
    }),
    prisma.tenant.create({
      data: {
        propertyId: properties[0].id,
        name: '王五',
        phone: '13900139003',
        idCard: '110102199002022345',
        emergencyContact: '赵六',
        emergencyPhone: '13900139004',
        entryDate: new Date('2024-03-01'),
        contractStatus: 'PENDING',
        source: 'CHANNEL',
        notes: '准备签约中'
      }
    })
  ]);

  console.log(`✅ Created ${tenants.length} sample tenants`);

  // Create sample contracts
  const contracts = await Promise.all([
    prisma.contract.create({
      data: {
        propertyId: properties[1].id,
        tenantId: tenants[0].id,
        creatorId: operationEmployee.id,
        tenantName: tenants[0].name,
        propertyName: properties[1].community + ' ' + properties[1].unitNumber,
        status: 'ACTIVE',
        startDate: new Date('2024-01-15'),
        endDate: new Date('2025-01-14'),
        rent: 4800.00,
        deposit: 9600.00,
        paymentMethod: 'monthly'
      }
    }),
    prisma.contract.create({
      data: {
        propertyId: properties[0].id,
        tenantId: tenants[1].id,
        creatorId: operationEmployee.id,
        tenantName: tenants[1].name,
        propertyName: properties[0].community + ' ' + properties[0].unitNumber,
        status: 'SIGNING',
        startDate: new Date('2024-12-01'),
        endDate: new Date('2025-11-30'),
        rent: 6500.00,
        deposit: 13000.00,
        paymentMethod: 'monthly'
      }
    })
  ]);

  console.log(`✅ Created ${contracts.length} sample contracts`);

  // Create sample maintenance staff
  const maintenanceStaff = await Promise.all([
    prisma.maintenanceStaff.create({
      data: {
        merchantId: merchant.id,
        name: '维修师傅-小李',
        phone: '13700137001',
        type: 'INTERNAL',
        skills: ['水电', '家电维修', '管道疏通'],
        area: ['朝阳区', '海淀区'],
        rating: 4.8,
        acceptanceRate: 95.0,
        status: 'ACTIVE'
      }
    }),
    prisma.maintenanceStaff.create({
      data: {
        merchantId: merchant.id,
        name: '保洁阿姨-张阿姨',
        phone: '13700137002',
        type: 'EXTERNAL',
        skills: ['日常保洁', '深度清洁', '开荒保洁'],
        area: ['朝阳区'],
        rating: 4.6,
        acceptanceRate: 90.0,
        status: 'ACTIVE'
      }
    })
  ]);

  console.log(`✅ Created ${maintenanceStaff.length} maintenance staff`);

  // Create sample channels
  const channels = await Promise.all([
    prisma.channel.create({
      data: {
        merchantId: merchant.id,
        name: '链家地产',
        type: 'COMPANY',
        phone: '010-88888888',
        commissionRate: 5.0,
        totalReferrals: 15,
        totalCommission: 7500.00,
        status: 'ACTIVE',
        settlementMode: 'COMPANY',
        adminName: '王经理',
        adminPhone: '13600136001',
        bankName: '工商银行',
        accountName: '链家地产有限公司',
        accountNumber: '6222020200012345678'
      }
    }),
    prisma.channel.create({
      data: {
        merchantId: merchant.id,
        name: '房产中介-刘经纪人',
        type: 'INDIVIDUAL',
        phone: '13500135001',
        commissionRate: 3.0,
        totalReferrals: 8,
        totalCommission: 2400.00,
        status: 'ACTIVE',
        settlementMode: 'AGENT',
        adminName: '刘经纪人',
        adminPhone: '13500135001',
        bankName: '建设银行',
        accountName: '刘某某',
        accountNumber: '6217000010023456789'
      }
    })
  ]);

  console.log(`✅ Created ${channels.length} channels`);

  // Create sample channel agents
  const channelAgents = await Promise.all([
    prisma.channelAgent.create({
      data: {
        channelId: channels[0].id,
        name: '张经纪人',
        phone: '13600136002',
        position: '高级经纪人',
        totalDeals: 12,
        totalCommission: 3600.00,
        status: 'ACTIVE',
        wechatBound: true,
        autoPushVacancy: true,
        role: 'AGENT'
      }
    }),
    prisma.channelAgent.create({
      data: {
        channelId: channels[0].id,
        name: '李经纪人',
        phone: '13600136003',
        position: '经纪人',
        totalDeals: 3,
        totalCommission: 900.00,
        status: 'ACTIVE',
        wechatBound: false,
        autoPushVacancy: false,
        role: 'AGENT'
      }
    })
  ]);

  console.log(`✅ Created ${channelAgents.length} channel agents`);

  // Create sample smart devices
  const smartDevices = await Promise.all([
    prisma.smartDevice.create({
      data: {
        propertyId: properties[1].id,
        name: '大门智能锁',
        type: 'LOCK',
        brand: '小米',
        model: 'MJZNMS02LM',
        status: 'ONLINE',
        battery: 85,
        signalStrength: 'HIGH',
        lastSync: new Date(),
        deviceId: 'LOCK001',
        config: {
          autoLock: true,
          passwordCount: 5,
          fingerprintCount: 10
        }
      }
    }),
    prisma.smartDevice.create({
      data: {
        propertyId: properties[1].id,
        name: '智能电表',
        type: 'METER_ELEC',
        brand: '海兴',
        model: 'DDSY1352',
        status: 'ONLINE',
        signalStrength: 'MEDIUM',
        lastSync: new Date(),
        reading: 125.6,
        unit: 'kWh',
        deviceId: 'METER_ELEC001'
      }
    }),
    prisma.smartDevice.create({
      data: {
        propertyId: properties[1].id,
        name: '智能水表',
        type: 'METER_WATER',
        brand: '三川',
        model: 'LXSY-32',
        status: 'ONLINE',
        signalStrength: 'MEDIUM',
        lastSync: new Date(),
        reading: 18.3,
        unit: 'm³',
        deviceId: 'METER_WATER001'
      }
    })
  ]);

  console.log(`✅ Created ${smartDevices.length} smart devices`);

  // Create some bills for the active contract
  const bills = await Promise.all([
    prisma.bill.create({
      data: {
        contractId: contracts[0].id,
        propertyId: properties[1].id,
        tenantName: tenants[0].name,
        propertyUnit: properties[1].unitNumber,
        amount: 4800.00,
        type: 'RENT',
        dueDate: new Date('2024-12-01'),
        status: 'UNPAID',
        description: '2024年12月租金'
      }
    }),
    prisma.bill.create({
      data: {
        contractId: contracts[0].id,
        propertyId: properties[1].id,
        tenantName: tenants[0].name,
        propertyUnit: properties[1].unitNumber,
        amount: 125.60,
        type: 'UTILITY',
        dueDate: new Date('2024-12-05'),
        status: 'PAID',
        description: '2024年11月电费',
        paymentId: 'TXN001'
      }
    }),
    prisma.bill.create({
      data: {
        contractId: contracts[0].id,
        propertyId: properties[1].id,
        tenantName: tenants[0].name,
        propertyUnit: properties[1].unitNumber,
        amount: 72.90,
        type: 'UTILITY',
        dueDate: new Date('2024-12-05'),
        status: 'PAID',
        description: '2024年11月水费',
        paymentId: 'TXN002'
      }
    })
  ]);

  console.log(`✅ Created ${bills.length} sample bills`);

  // Create sample transactions
  const transactions = await Promise.all([
    prisma.transaction.create({
      data: {
        billId: bills[1].id,
        amount: 125.60,
        method: 'WECHAT',
        status: 'SUCCESS',
        paidAt: new Date('2024-11-28'),
        payerName: tenants[0].name,
        txnId: 'wx202411280001',
        description: '电费支付'
      }
    }),
    prisma.transaction.create({
      data: {
        billId: bills[2].id,
        amount: 72.90,
        method: 'ALIPAY',
        status: 'SUCCESS',
        paidAt: new Date('2024-11-29'),
        payerName: tenants[0].name,
        txnId: 'alipay202411290001',
        description: '水费支付'
      }
    })
  ]);

  console.log(`✅ Created ${transactions.length} sample transactions`);

  // Create some system settings
  const settings = await Promise.all([
    prisma.systemSetting.create({
      data: {
        merchantId: merchant.id,
        key: 'rent_reminder_days',
        value: '7',
        description: '租金提醒天数（提前）'
      }
    }),
    prisma.systemSetting.create({
      data: {
        merchantId: merchant.id,
        key: 'late_fee_rate',
        value: '0.005',
        description: '逾期费用率（每日）'
      }
    }),
    prisma.systemSetting.create({
      data: {
        merchantId: merchant.id,
        key: 'deposit_months',
        value: '2',
        description: '押金月数'
      }
    })
  ]);

  console.log(`✅ Created ${settings.length} system settings`);

  console.log('\n🎉 Database seeded successfully!');
  console.log('\n📋 Login credentials:');
  console.log('Admin: 13800138000 / admin123');
  console.log('Operation: 13800138001 / admin123');
  console.log('Finance: 13800138002 / admin123');
  console.log('\n🏠 Sample properties created:', properties.length);
  console.log('👥 Sample tenants created:', tenants.length);
  console.log('📄 Sample contracts created:', contracts.length);
  console.log('💰 Sample bills created:', bills.length);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });