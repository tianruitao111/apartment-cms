// pages/property/detail.ts
import { request } from '../../utils/request';

// 房源详情类型定义
interface PropertyDetail {
  id: string;
  name: string;
  address: string;
  roomCount: number;
  area: number;
  floor: number;
  totalFloors: number;
  propertyType: string;
  rentalPrice: number;
  deposit: number;
  status: string;
  description: string;
  facilities: string[];
  images: string[];
  currentTenant: {
    id: string;
    name: string;
    phone: string;
  } | null;
  contractInfo: {
    id: string;
    startDate: string;
    endDate: string;
    status: string;
  } | null;
  maintenanceRecords: {
    id: string;
    title: string;
    status: string;
    createTime: string;
  }[];
  createTime: string;
  updateTime: string;
}

Page({
  data: {
    propertyDetail: null as PropertyDetail | null,
    loading: true,
    activeTab: 'info', // 'info', 'contract', 'maintenance'
    currentImageIndex: 0
  },

  onLoad(options: { id: string }) {
    const { id } = options;
    this.loadPropertyDetail(id);
  },

  // 加载房源详情
  async loadPropertyDetail(id: string) {
    try {
      this.setData({ loading: true });
      
      const result = await request({
        url: `/properties/${id}`,
        method: 'GET'
      });
      
      if (result.success) {
        this.setData({
          propertyDetail: result.data
        });
      } else {
        wx.showToast({
          title: '加载失败',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('加载房源详情失败:', error);
      wx.showToast({
        title: '网络错误',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  // 切换标签
  switchTab(e: WechatMiniprogram.Touch) {
    const { tab } = e.currentTarget.dataset;
    this.setData({
      activeTab: tab
    });
  },

  // 查看大图
  viewImage(e: WechatMiniprogram.Touch) {
    const { index } = e.currentTarget.dataset;
    const { images } = this.data.propertyDetail!;
    
    wx.previewImage({
      current: images[index],
      urls: images
    });
  },

  // 编辑房源
  editProperty() {
    const { id } = this.data.propertyDetail!;
    wx.navigateTo({
      url: `/pages/property/edit?id=${id}`
    });
  },

  // 查看租客详情
  viewTenantDetail(e: WechatMiniprogram.Touch) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/tenant/detail?id=${id}`
    });
  },

  // 查看合同详情
  viewContractDetail(e: WechatMiniprogram.Touch) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/contract/detail?id=${id}`
    });
  },

  // 查看维修详情
  viewMaintenanceDetail(e: WechatMiniprogram.Touch) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/maintenance/detail?id=${id}`
    });
  },

  // 新增合同
  addContract() {
    const { id } = this.data.propertyDetail!;
    wx.navigateTo({
      url: `/pages/contract/detail?mode=add&propertyId=${id}`
    });
  },

  // 新增维修
  addMaintenance() {
    const { id } = this.data.propertyDetail!;
    wx.navigateTo({
      url: `/pages/maintenance/detail?mode=add&propertyId=${id}`
    });
  },

  // 拨打电话
  makePhoneCall(e: WechatMiniprogram.Touch) {
    const { phone } = e.currentTarget.dataset;
    wx.makePhoneCall({
      phoneNumber: phone
    });
  },

  // 返回列表
  onBack() {
    wx.navigateBack();
  }
});

export {};