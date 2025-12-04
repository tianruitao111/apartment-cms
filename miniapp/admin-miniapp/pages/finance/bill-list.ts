import { request } from '../../utils/request';

// 账单信息接口
export interface Bill {
  id: string;
  billNumber: string;
  tenantName: string;
  tenantPhone: string;
  propertyName: string;
  type: string;
  amount: number;
  dueDate: string;
  status: 'unpaid' | 'paid' | 'overdue';
  createTime: string;
  paymentTime?: string;
  paymentMethod?: string;
}

Page({
  data: {
    bills: [] as Bill[],
    loading: false,
    refreshing: false,
    hasMore: true,
    page: 1,
    pageSize: 10,
    searchQuery: '',
    statusFilter: 'all' as 'all' | 'unpaid' | 'paid' | 'overdue',
    typeFilter: 'all' as 'all' | 'rent' | 'water' | 'electricity' | 'other',
    dateRange: {
      start: '',
      end: '',
    },
    totalAmount: {
      unpaid: 0,
      paid: 0,
      overdue: 0,
      total: 0,
    },
  },

  onLoad() {
    this.loadBills();
    this.loadStatistics();
  },

  onShow() {
    // 每次页面显示时刷新数据
    this.resetData();
    this.loadBills();
    this.loadStatistics();
  },

  // 重置数据
  resetData() {
    this.setData({
      bills: [],
      page: 1,
      hasMore: true,
    });
  },

  // 加载账单统计数据
  async loadStatistics() {
    try {
      const response = await request({
        url: '/api/finance/statistics',
        method: 'GET',
      });

      this.setData({
        totalAmount: response.data || {
          unpaid: 0,
          paid: 0,
          overdue: 0,
          total: 0,
        },
      });
    } catch (error) {
      console.error('加载统计数据失败:', error);
    }
  },

  // 加载账单列表
  async loadBills() {
    const { page, pageSize, searchQuery, statusFilter, typeFilter, bills, hasMore } = this.data;

    if (this.data.loading || !hasMore) return;

    this.setData({ loading: true });

    try {
      const params: any = {
        page,
        pageSize,
      };

      if (searchQuery) {
        params.query = searchQuery;
      }

      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }

      if (typeFilter !== 'all') {
        params.type = typeFilter;
      }

      const response = await request({
        url: '/api/finance/bills',
        method: 'GET',
        data: params,
      });

      const newBills = response.data || [];
      const updatedBills = page === 1 ? newBills : [...bills, ...newBills];

      this.setData({
        bills: updatedBills,
        hasMore: newBills.length === pageSize,
        page: page + 1,
        loading: false,
        refreshing: false,
      });
    } catch (error) {
      console.error('加载账单列表失败:', error);
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none',
      });
      this.setData({ loading: false, refreshing: false });
    }
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.setData({ refreshing: true });
    this.resetData();
    this.loadBills();
    this.loadStatistics();
  },

  // 上拉加载更多
  onReachBottom() {
    this.loadBills();
  },

  // 搜索
  onSearch(e: any) {
    this.setData({ searchQuery: e.detail.value });
    this.resetData();
    this.loadBills();
  },

  // 清除搜索
  onClearSearch(): void {
    this.setData({ searchQuery: '' });
    this.resetData();
    this.loadBills();
  },

  // 筛选状态
  onStatusFilter(e: any) {
    const status = e.currentTarget.dataset.status;
    this.setData({ statusFilter: status });
    this.resetData();
    this.loadBills();
  },

  // 筛选类型
  onTypeFilter(e: any) {
    const type = e.currentTarget.dataset.type;
    this.setData({ typeFilter: type });
    this.resetData();
    this.loadBills();
  },

  // 查看账单详情
  viewBillDetail(e: any) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/finance/payment?id=${id}`,
    });
  },

  // 新增账单
  addBill(): void {
    wx.navigateTo({
      url: '/pages/finance/add-bill',
    });
  },

  // 批量操作
  batchOperation(): void {
    wx.showModal({
      title: '批量操作',
      content: '此功能正在开发中',
      showCancel: false,
    });
  },

  // 获取状态文本
  getStatusText(status: string): string {
    switch (status) {
      case 'unpaid':
        return '未支付';
      case 'paid':
        return '已支付';
      case 'overdue':
        return '已逾期';
      default:
        return '未知';
    }
  },

  // 获取账单类型文本
  getTypeText(type: string): string {
    switch (type) {
      case 'rent':
        return '租金';
      case 'water':
        return '水费';
      case 'electricity':
        return '电费';
      case 'other':
        return '其他';
      default:
        return type;
    }
  },
});