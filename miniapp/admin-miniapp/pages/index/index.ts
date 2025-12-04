// pages/index/index.ts
import { request } from '../../utils/request';

Page({
  data: {
    userInfo: null,
    statistics: {
      totalProperties: 0,
      totalTenants: 0,
      pendingMaintenance: 0,
      upcomingBills: 0
    },
    quickActions: [
      { id: 'add-property', name: '新增房源', icon: '../../images/add-property.png', url: '/pages/property/edit' },
      { id: 'add-tenant', name: '新增租客', icon: '../../images/add-tenant.png', url: '/pages/tenant/detail?mode=add' },
      { id: 'add-contract', name: '新增合同', icon: '../../images/add-contract.png', url: '/pages/contract/detail?mode=add' },
      { id: 'add-maintenance', name: '新增维修', icon: '../../images/add-maintenance.png', url: '/pages/maintenance/detail?mode=add' }
    ],
    recentActivities: [] as any[]
  },

  onShow() {
    // 检查登录状态
    const app = getApp() as any;
    if (!app.globalData.isLoggedIn) {
      wx.redirectTo({
        url: '/pages/login/login'
      });
      return;
    }
    
    this.setData({
      userInfo: app.globalData.userInfo
    });
    
    // 加载首页数据
    this.loadDashboardData();
  },

  // 加载仪表盘数据
  async loadDashboardData() {
    try {
      // 获取统计数据
      const statsResult = await request({
        url: '/dashboard/statistics',
        method: 'GET'
      });
      
      if (statsResult.success) {
        this.setData({
          statistics: statsResult.data
        });
      }
      
      // 获取最近活动
      const activitiesResult = await request({
        url: '/dashboard/activities',
        method: 'GET',
        data: {
          limit: 5
        }
      });
      
      if (activitiesResult.success) {
        this.setData({
          recentActivities: activitiesResult.data
        });
      }
    } catch (error) {
      console.error('加载仪表盘数据失败:', error);
      wx.showToast({
        title: '数据加载失败',
        icon: 'none'
      });
    }
  },

  // 处理快捷操作点击
  handleQuickAction(e: WechatMiniprogram.Touch) {
    const { url } = e.currentTarget.dataset;
    wx.navigateTo({
      url
    });
  },

  // 跳转到统计详情
  navigateToStatistics() {
    wx.navigateTo({
      url: '/pages/statistics/dashboard'
    });
  },

  // 跳转到房源管理
  navigateToProperties() {
    wx.switchTab({
      url: '/pages/property/list'
    });
  },

  // 跳转到租客管理
  navigateToTenants() {
    wx.switchTab({
      url: '/pages/tenant/list'
    });
  },

  // 跳转到账单管理
  navigateToBills() {
    wx.switchTab({
      url: '/pages/finance/bill-list'
    });
  },

  // 跳转到维修管理
  navigateToMaintenance() {
    wx.navigateTo({
      url: '/pages/maintenance/list'
    });
  },

  // 跳转到通知页面
  navigateToNotifications() {
    wx.navigateTo({
      url: '/pages/notification/list'
    });
  }
});

export {};