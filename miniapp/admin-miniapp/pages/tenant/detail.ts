import { request } from '../../utils/request';

// 租客详情接口
export interface TenantDetail {
  id: string;
  name: string;
  phone: string;
  idCard?: string;
  avatar?: string;
  gender?: 'male' | 'female' | 'unknown';
  birthday?: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relation: string;
  };
  currentProperty?: {
    id: string;
    name: string;
    address: string;
  };
  status: 'active' | 'inactive';
  joinDate: string;
  lastLogin?: string;
  notes?: string;
  contracts?: ContractInfo[];
  maintenanceRecords?: MaintenanceRecord[];
  billHistory?: BillInfo[];
}

// 合同信息接口
interface ContractInfo {
  id: string;
  contractNumber: string;
  propertyName: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'expired' | 'terminated';
  rent: number;
  deposit: number;
}

// 维修记录接口
interface MaintenanceRecord {
  id: string;
  title: string;
  propertyName: string;
  applyTime: string;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
}

// 账单信息接口
interface BillInfo {
  id: string;
  billNumber: string;
  type: string;
  amount: number;
  dueDate: string;
  status: 'unpaid' | 'paid' | 'overdue';
  createTime: string;
}

Page({
  data: {
    tenantId: '',
    tenant: null as TenantDetail | null,
    loading: true,
    activeTab: 'info', // 'info', 'contracts', 'maintenance', 'bills'
  },

  onLoad(options: any) {
    if (options.id) {
      this.setData({ tenantId: options.id });
      this.loadTenantDetail();
    }
  },

  // 加载租客详情
  async loadTenantDetail() {
    const { tenantId } = this.data;
    this.setData({ loading: true });

    try {
      const response = await request({
        url: `/api/tenants/${tenantId}`,
        method: 'GET',
      });

      this.setData({
        tenant: response.data,
        loading: false,
      });
    } catch (error) {
      console.error('加载租客详情失败:', error);
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none',
      });
      this.setData({ loading: false });
    }
  },

  // 切换标签页
  switchTab(e: any) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ activeTab: tab });
  },

  // 编辑租客信息
  editTenant() {
    wx.navigateTo({
      url: `/pages/tenant/add?id=${this.data.tenantId}`,
    });
  },

  // 查看房源详情
  viewProperty(e: any) {
    const propertyId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/property/detail?id=${propertyId}`,
    });
  },

  // 查看合同详情
  viewContract(e: any) {
    const contractId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/contract/detail?id=${contractId}`,
    });
  },

  // 查看维修详情
  viewMaintenance(e: any) {
    const maintenanceId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/maintenance/detail?id=${maintenanceId}`,
    });
  },

  // 查看账单详情
  viewBill(e: any) {
    const billId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/finance/bill-list?id=${billId}`,
    });
  },

  // 联系租客
  contactTenant() {
    const { phone } = this.data.tenant!;
    wx.makePhoneCall({
      phoneNumber: phone,
    });
  },

  // 修改租客状态
  changeTenantStatus() {
    const { tenant } = this.data;
    const newStatus = tenant?.status === 'active' ? 'inactive' : 'active';
    
    wx.showModal({
      title: '确认修改',
      content: `确定要将租客状态修改为${newStatus === 'active' ? '活跃' : '非活跃'}吗？`,
      success: async (res) => {
        if (res.confirm) {
          try {
            await request({
              url: `/api/tenants/${this.data.tenantId}/status`,
              method: 'PUT',
              data: { status: newStatus },
            });
            
            wx.showToast({
              title: '状态更新成功',
              icon: 'success',
            });
            
            // 重新加载租客详情
            this.loadTenantDetail();
          } catch (error) {
            console.error('修改租客状态失败:', error);
            wx.showToast({
              title: '修改失败，请重试',
              icon: 'none',
            });
          }
        }
      },
    });
  },

  // 返回上一页
  onBack() {
    wx.navigateBack();
  },
});