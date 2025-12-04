/**
 * 租客端首页
 */

import { getPropertyList } from '../../services/property';
import { showToast } from '../../utils/wechat';

Page({
  data: {
    searchKeyword: '',
    banners: [
      {
        id: 1,
        image: 'https://via.placeholder.com/750x300',
        url: '/pages/property/list'
      },
      {
        id: 2,
        image: 'https://via.placeholder.com/750x300',
        url: '/pages/service/activity'
      }
    ],
    properties: [],
    notices: [
      {
        id: 1,
        title: '关于物业费调整的通知',
        date: '2024-12-01'
      },
      {
        id: 2,
        title: '春节放假通知',
        date: '2024-11-30'
      }
    ],
    loading: false
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    // 页面显示时刷新数据
    if (this.data.properties.length > 0) {
      this.loadData();
    }
  },

  onPullDownRefresh() {
    this.loadData().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  /**
   * 加载数据
   */
  async loadData() {
    try {
      this.setData({ loading: true });

      // 加载推荐房源
      const res = await getPropertyList({
        page: 1,
        pageSize: 6,
        status: 'vacant'
      });

      if (res.success) {
        this.setData({
          properties: res.data.list.map((item: any) => ({
            ...item,
            statusText: this.getStatusText(item.status)
          }))
        });
      }
    } catch (error: any) {
      showToast(error.message || '加载失败', 'error');
    } finally {
      this.setData({ loading: false });
    }
  },

  /**
   * 搜索
   */
  onSearch(e: any) {
    const keyword = e.detail;
    if (!keyword.trim()) {
      showToast('请输入搜索关键词', 'none');
      return;
    }

    wx.navigateTo({
      url: `/pages/property/list?keyword=${keyword}`
    });
  },

  /**
   * 搜索输入变化
   */
  onSearchChange(e: any) {
    this.setData({
      searchKeyword: e.detail
    });
  },

  /**
   * 轮播图点击
   */
  onBannerTap(e: any) {
    const url = e.currentTarget.dataset.url;
    if (url) {
      wx.navigateTo({ url });
    }
  },

  /**
   * 页面跳转
   */
  navigateTo(e: any) {
    const url = e.currentTarget.dataset.url;
    if (url) {
      wx.navigateTo({ url });
    }
  },

  /**
   * 获取状态文本
   */
  getStatusText(status: string): string {
    const statusMap: Record<string, string> = {
      'vacant': '空置',
      'occupied': '已租',
      'maintenance': '维护中'
    };
    return statusMap[status] || status;
  }
});
