// pages/property/list.ts
import { request } from '../../utils/request';

// 房源类型定义
interface Property {
  id: string;
  name: string;
  address: string;
  roomCount: number;
  tenantCount: number;
  status: string;
  createTime: string;
}

Page({
  data: {
    properties: [] as Property[],
    loading: false,
    page: 1,
    pageSize: 10,
    hasMore: true,
    filters: {
      status: '',
      search: ''
    },
    statusOptions: [
      { label: '全部状态', value: '' },
      { label: '空闲', value: 'available' },
      { label: '已出租', value: 'rented' },
      { label: '维护中', value: 'maintenance' },
      { label: '待装修', value: 'pending' }
    ],
    showFilter: false
  },

  onShow() {
    // 每次显示页面时重置并重新加载数据
    this.setData({
      page: 1,
      properties: [],
      hasMore: true
    });
    this.loadProperties();
  },

  // 加载房源列表
  async loadProperties(isLoadMore = false) {
    if (this.data.loading || (!this.data.hasMore && isLoadMore)) return;
    
    this.setData({ loading: true });
    
    try {
      const { page, pageSize, filters } = this.data;
      const currentPage = isLoadMore ? page + 1 : 1;
      
      const result = await request({
        url: '/properties',
        method: 'GET',
        data: {
          page: currentPage,
          pageSize,
          status: filters.status,
          keyword: filters.search
        }
      });
      
      if (result.success) {
        const newData = result.data?.list || [];
        const hasMore = newData.length === pageSize;
        
        this.setData({
          properties: isLoadMore ? [...this.data.properties, ...newData] : newData,
          page: currentPage,
          hasMore
        });
      }
    } catch (error) {
      console.error('加载房源失败:', error);
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.setData({
      page: 1,
      properties: [],
      hasMore: true
    });
    
    this.loadProperties().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 上拉加载更多
  onReachBottom() {
    if (!this.data.loading && this.data.hasMore) {
      this.loadProperties(true);
    }
  },

  // 查看房源详情
  viewPropertyDetail(e: WechatMiniprogram.Touch) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/property/detail?id=${id}`
    });
  },

  // 新增房源
  addProperty() {
    wx.navigateTo({
      url: '/pages/property/edit'
    });
  },

  // 搜索房源
  onSearch(e: WechatMiniprogram.Input) {
    const { value } = e.detail;
    this.setData({
      filters: {
        ...this.data.filters,
        search: value
      },
      page: 1,
      properties: [],
      hasMore: true
    });
    
    this.loadProperties();
  },

  // 打开筛选面板
  openFilter() {
    this.setData({
      showFilter: true
    });
  },

  // 关闭筛选面板
  closeFilter() {
    this.setData({
      showFilter: false
    });
  },

  // 选择状态
  selectStatus(e: WechatMiniprogram.Touch) {
    const { value } = e.currentTarget.dataset;
    this.setData({
      filters: {
        ...this.data.filters,
        status: value
      },
      page: 1,
      properties: [],
      hasMore: true,
      showFilter: false
    });
    
    this.loadProperties();
  },

  // 重置筛选
  resetFilters() {
    this.setData({
      filters: {
        status: '',
        search: ''
      },
      page: 1,
      properties: [],
      hasMore: true,
      showFilter: false
    });
    
    this.loadProperties();
  }
});

export {};