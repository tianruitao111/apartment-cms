import { request } from '../../utils/request';

// 租客信息接口
export interface Tenant {
  id: string;
  name: string;
  phone: string;
  idCard?: string;
  avatar?: string;
  currentProperty?: string;
  currentPropertyId?: string;
  status: 'active' | 'inactive';
  joinDate: string;
  lastLogin?: string;
}

Page({
  data: {
    tenants: [] as Tenant[],
    loading: false,
    refreshing: false,
    hasMore: true,
    page: 1,
    pageSize: 10,
    searchQuery: '',
    statusFilter: 'all' as 'all' | 'active' | 'inactive',
  },

  onLoad() {
    this.loadTenants();
  },

  onShow() {
    // 每次页面显示时刷新数据
    this.resetData();
    this.loadTenants();
  },

  // 重置数据
  resetData() {
    this.setData({
      tenants: [],
      page: 1,
      hasMore: true,
    });
  },

  // 加载租客列表
  async loadTenants() {
    const { page, pageSize, searchQuery, statusFilter, tenants, hasMore } = this.data;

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
try {
      const response = await request({
        url: '/api/tenants',
        method: 'GET',
        data: params,
      });

      const newTenants = response.data || [];
      const updatedTenants = page === 1 ? newTenants : [...tenants, ...newTenants];

      this.setData({
        tenants: updatedTenants,
        hasMore: newTenants.length === pageSize,
        page: page + 1,
        loading: false,
        refreshing: false,
      });
    } catch (error) {
      console.error('加载租客列表失败:', error);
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
    this.loadTenants();
  },

  // 上拉加载更多
  onReachBottom() {
    this.loadTenants();
  },

  // 搜索
  onSearch(e: WechatMiniprogram.BaseEvent) {
    this.setData({ searchQuery: e.detail.value });
    this.resetData();
    this.loadTenants();
  },

  // 清除搜索
  onClearSearch(): void {
    this.setData({ searchQuery: '' });
    this.resetData();
    this.loadTenants();
  },

  // 筛选状态
  onStatusFilter(e: WechatMiniprogram.BaseEvent) {
    const status = e.currentTarget.dataset.status;
    this.setData({ statusFilter: status });
    this.resetData();
    this.loadTenants();
  },

  // 查看租客详情
  viewTenantDetail(e: WechatMiniprogram.BaseEvent) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/tenant/detail?id=${id}`,
    });
  },

  // 新增租客
  addTenant(): void {
    wx.navigateTo({
      url: '/pages/tenant/add',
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
});