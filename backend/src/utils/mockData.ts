// Mock data for testing purposes
import { Employee, Property, Tenant } from '@prisma/client';

// Mock employees
export const mockEmployees: any[] = [
  {
    id: 'emp-1',
    name: '管理员',
    phone: '13800138000',
    password: 'password', // Simple password for mock data
    role: 'admin',
    status: 'active',
    lastLogin: new Date(),
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'emp-2',
    name: '运营人员',
    phone: '13800138001',
    password: 'password', // Simple password for mock data
    role: 'operation',
    status: 'active',
    lastLogin: new Date(),
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

// Mock properties
export const mockProperties: Property[] = [
  {
    id: 'prop-1',
    area: '朝阳区',
    community: '阳光花园',
    unitNumber: '3-2-101',
    type: '2室1厅',
    price: 5000,
    status: 'occupied',
    images: ['image1.jpg', 'image2.jpg'],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'prop-2',
    area: '海淀区',
    community: '海淀黄庄',
    unitNumber: '1-1-501',
    type: '1室1厅',
    price: 4500,
    status: 'vacant',
    images: ['image3.jpg', 'image4.jpg'],
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

// Mock tenants
export const mockTenants: Tenant[] = [
  {
    id: 'tenant-1',
    name: '张三',
    phone: '13900139000',
    idCard: '110101199001011234',
    propertyId: 'prop-1',
    entryDate: new Date(),
    contractStatus: 'active',
    source: 'self',
    channelId: null,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'tenant-2',
    name: '李四',
    phone: '13900139001',
    idCard: '110101199102022345',
    propertyId: 'prop-2',
    entryDate: new Date(),
    contractStatus: 'pending',
    source: 'channel',
    channelId: 'channel-1',
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

// Mock contracts
export const mockContracts: any[] = [
  {
    id: 'contract-1',
    tenantId: 'tenant-1',
    tenantName: '张三',
    propertyId: 'prop-1',
    propertyName: '阳光花园 3-2-101',
    status: 'active',
    signStep: 'complete',
    tenantSignTime: new Date(),
    sealTime: new Date(),
    startDate: new Date('2025-01-01'),
    endDate: new Date('2026-01-01'),
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'contract-2',
    tenantId: 'tenant-2',
    tenantName: '李四',
    propertyId: 'prop-2',
    propertyName: '海淀黄庄 1-1-501',
    status: 'pending',
    signStep: 'sent',
    startDate: new Date('2025-12-01'),
    endDate: new Date('2026-12-01'),
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

// Mock bills
export const mockBills: any[] = [
  {
    id: 'bill-1',
    tenantId: 'tenant-1',
    tenantName: '张三',
    propertyId: 'prop-1',
    propertyUnit: '阳光花园 3-2-101',
    amount: 5000,
    type: 'Rent',
    dueDate: new Date('2025-01-01'),
    status: 'paid',
    lateFeeAmount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    transactions: ['tx-1']
  },
  {
    id: 'bill-2',
    tenantId: 'tenant-1',
    tenantName: '张三',
    propertyId: 'prop-1',
    propertyUnit: '阳光花园 3-2-101',
    amount: 500,
    type: 'Utility',
    dueDate: new Date('2025-01-15'),
    status: 'paid',
    lateFeeAmount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    transactions: ['tx-2']
  },
  {
    id: 'bill-3',
    tenantId: 'tenant-2',
    tenantName: '李四',
    propertyId: 'prop-2',
    propertyUnit: '海淀黄庄 1-1-501',
    amount: 4500,
    type: 'Rent',
    dueDate: new Date('2025-01-01'),
    status: 'unpaid',
    lateFeeAmount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    transactions: []
  }
];

// Mock transactions
export const mockTransactions: any[] = [
  {
    id: 'tx-1',
    billId: 'bill-1',
    amount: 5000,
    method: 'wechat',
    status: 'success',
    paidAt: new Date('2025-01-01'),
    payerName: '张三',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'tx-2',
    billId: 'bill-2',
    amount: 500,
    method: 'alipay',
    status: 'success',
    paidAt: new Date('2025-01-15'),
    payerName: '张三',
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

// Mock database operations
export const mockDb = {
  employee: {
    findFirst: async (args: any) => {
      if (args.where.phone) {
        return mockEmployees.find(emp => emp.phone === args.where.phone) || null;
      }
      return mockEmployees[0];
    },
    findUnique: async (args: any) => {
      return mockEmployees.find(emp => emp.id === args.where.id) || null;
    },
    update: async (args: any) => {
      const index = mockEmployees.findIndex(emp => emp.id === args.where.id);
      if (index !== -1) {
        mockEmployees[index] = { ...mockEmployees[index], ...args.data };
        return mockEmployees[index];
      }
      return null;
    }
  },
  property: {
    findMany: async (args: any) => {
      return mockProperties;
    },
    findUnique: async (args: any) => {
      return mockProperties.find(prop => prop.id === args.where.id) || null;
    },
    create: async (args: any) => {
      const newProperty = {
        id: `prop-${Date.now()}`,
        ...args.data,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      mockProperties.push(newProperty as any);
      return newProperty;
    },
    update: async (args: any) => {
      const index = mockProperties.findIndex(prop => prop.id === args.where.id);
      if (index !== -1) {
        mockProperties[index] = { ...mockProperties[index], ...args.data, updatedAt: new Date() };
        return mockProperties[index];
      }
      return null;
    },
    delete: async (args: any) => {
      const index = mockProperties.findIndex(prop => prop.id === args.where.id);
      if (index !== -1) {
        const deletedProperty = mockProperties[index];
        mockProperties.splice(index, 1);
        return deletedProperty;
      }
      return null;
    }
  },
  tenant: {
    findMany: async (args: any) => {
      return mockTenants;
    },
    findUnique: async (args: any) => {
      return mockTenants.find(tenant => tenant.id === args.where.id) || null;
    },
    create: async (args: any) => {
      const newTenant = {
        id: `tenant-${Date.now()}`,
        ...args.data,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      mockTenants.push(newTenant as any);
      return newTenant;
    },
    update: async (args: any) => {
      const index = mockTenants.findIndex(tenant => tenant.id === args.where.id);
      if (index !== -1) {
        mockTenants[index] = { ...mockTenants[index], ...args.data, updatedAt: new Date() };
        return mockTenants[index];
      }
      return null;
    },
    delete: async (args: any) => {
      const index = mockTenants.findIndex(tenant => tenant.id === args.where.id);
      if (index !== -1) {
        const deletedTenant = mockTenants[index];
        mockTenants.splice(index, 1);
        return deletedTenant;
      }
      return null;
    }
  },
  contract: {
    findMany: async (args: any) => {
      return mockContracts;
    },
    findUnique: async (args: any) => {
      return mockContracts.find(contract => contract.id === args.where.id) || null;
    },
    create: async (args: any) => {
      // Get tenant and property names for the contract
      const tenant = mockTenants.find(t => t.id === args.data.tenantId);
      const property = mockProperties.find(p => p.id === args.data.propertyId);
      
      const newContract = {
        id: `contract-${Date.now()}`,
        tenantName: tenant?.name || 'Unknown Tenant',
        propertyName: `${property?.community || ''} ${property?.unitNumber || ''}`,
        ...args.data,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      mockContracts.push(newContract as any);
      return newContract;
    },
    update: async (args: any) => {
      const index = mockContracts.findIndex(contract => contract.id === args.where.id);
      if (index !== -1) {
        mockContracts[index] = { ...mockContracts[index], ...args.data, updatedAt: new Date() };
        return mockContracts[index];
      }
      return null;
    },
    delete: async (args: any) => {
      const index = mockContracts.findIndex(contract => contract.id === args.where.id);
      if (index !== -1) {
        const deletedContract = mockContracts[index];
        mockContracts.splice(index, 1);
        return deletedContract;
      }
      return null;
    }
  },
  bill: {
    findMany: async (args: any) => {
      // If include.transactions is true, return bills with full transaction objects
      if (args.include?.transactions) {
        return mockBills.map(bill => ({
          ...bill,
          transactions: mockTransactions.filter(tx => bill.transactions.includes(tx.id))
        }));
      }
      return mockBills;
    },
    findUnique: async (args: any) => {
      const bill = mockBills.find(bill => bill.id === args.where.id);
      if (!bill) return null;
      
      // If include.transactions is true, return bill with full transaction objects
      if (args.include?.transactions) {
        return {
          ...bill,
          transactions: mockTransactions.filter(tx => bill.transactions.includes(tx.id))
        };
      }
      return bill;
    },
    create: async (args: any) => {
      // Get tenant and property names for the bill
      const tenant = mockTenants.find(t => t.id === args.data.tenantId);
      const property = mockProperties.find(p => p.id === args.data.propertyId);
      
      const newBill = {
        id: `bill-${Date.now()}`,
        tenantName: tenant?.name || 'Unknown Tenant',
        propertyUnit: `${property?.community || ''} ${property?.unitNumber || ''}`,
        lateFeeAmount: 0,
        transactions: [],
        ...args.data,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      mockBills.push(newBill as any);
      return newBill;
    },
    update: async (args: any) => {
      const index = mockBills.findIndex(bill => bill.id === args.where.id);
      if (index !== -1) {
        mockBills[index] = { ...mockBills[index], ...args.data, updatedAt: new Date() };
        return mockBills[index];
      }
      return null;
    },
    delete: async (args: any) => {
      const index = mockBills.findIndex(bill => bill.id === args.where.id);
      if (index !== -1) {
        const deletedBill = mockBills[index];
        mockBills.splice(index, 1);
        return deletedBill;
      }
      return null;
    }
  },
  transaction: {
    findMany: async (args: any) => {
      return mockTransactions;
    },
    findUnique: async (args: any) => {
      return mockTransactions.find(transaction => transaction.id === args.where.id) || null;
    },
    create: async (args: any) => {
      const newTransaction = {
        id: `tx-${Date.now()}`,
        ...args.data,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      mockTransactions.push(newTransaction as any);
      
      // Update bill's transactions array
      const billIndex = mockBills.findIndex(bill => bill.id === newTransaction.billId);
      if (billIndex !== -1) {
        mockBills[billIndex].transactions.push(newTransaction.id);
        mockBills[billIndex].updatedAt = new Date();
        
        // Update bill status if transaction is successful
        if (newTransaction.status === 'success') {
          mockBills[billIndex].status = 'paid';
        }
      }
      
      return newTransaction;
    }
  }
};