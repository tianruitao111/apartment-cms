import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create default merchant
  const existingMerchant = await prisma.merchant.findFirst({
    where: { name: 'Demo Apartment Company' }
  });

  if (existingMerchant) {
    console.log('✅ Merchant already exists:', existingMerchant.name);
    return;
  }

  const merchant = await prisma.merchant.create({
    data: {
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
  
  const existingAdmin = await prisma.employee.findFirst({
    where: { phone: '13800138000' }
  });

  if (existingAdmin) {
    console.log('✅ Admin user already exists:', existingAdmin.name);
    return;
  }

  const adminEmployee = await prisma.employee.create({
    data: {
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

  // Create some bills for the active contract
  const bills = await Promise.all([
    prisma.bill.create({
      data: {
        contractId: contracts[0].id,
        propertyId: properties[1].id,
        tenantId: tenants[0].id,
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
        tenantId: tenants[0].id,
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
        tenantId: tenants[0].id,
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