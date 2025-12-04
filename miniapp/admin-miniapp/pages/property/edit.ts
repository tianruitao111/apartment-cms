// pages/property/edit.ts
import { request } from '../../utils/request';

// 房源编辑类型定义
interface PropertyForm {
  id?: string;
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
}

Page({
  data: {
    propertyForm: {
      id: '',
      name: '',
      address: '',
      roomCount: 1,
      area: 0,
      floor: 1,
      totalFloors: 1,
      propertyType: 'apartment',
      rentalPrice: 0,
      deposit: 0,
      status: 'available',
      description: '',
      facilities: [] as string[],
      images: [] as string[]
    },
    isEditMode: false,
    loading: false,
    saving: false,
    propertyTypes: [
      { label: '公寓', value: 'apartment' },
      { label: '别墅', value: 'villa' },
      { label: '商铺', value: 'shop' },
      { label: '办公室', value: 'office' },
      { label: '其他', value: 'other' }
    ],
    statusOptions: [
      { label: '空闲', value: 'available' },
      { label: '已出租', value: 'rented' },
      { label: '维护中', value: 'maintenance' },
      { label: '待装修', value: 'pending' }
    ],
    facilitiesOptions: [
      '冰箱', '空调', '洗衣机', '热水器', '电视', '宽带',
      '沙发', '床', '衣柜', '书桌', '独立卫浴', '厨房',
      '电梯', '停车位', '24小时安保'
    ],
    showFacilitiesSelector: false,
    showImageUploader: false
  },

  onLoad(options: { id?: string }) {
    const { id } = options;
    
    if (id) {
      // 编辑模式
      this.setData({
        isEditMode: true
      });
      this.loadPropertyData(id);
    }
  },

  // 加载房源数据（编辑模式）
  async loadPropertyData(id: string) {
    try {
      this.setData({ loading: true });
      
      const result = await request({
        url: `/properties/${id}`,
        method: 'GET'
      });
      
      if (result.success) {
        const property = result.data;
        this.setData({
          'propertyForm': {
            id: property.id,
            name: property.name,
            address: property.address,
            roomCount: property.roomCount || 1,
            area: property.area || 0,
            floor: property.floor || 1,
            totalFloors: property.totalFloors || 1,
            propertyType: property.propertyType || 'apartment',
            rentalPrice: property.rentalPrice || 0,
            deposit: property.deposit || 0,
            status: property.status || 'available',
            description: property.description || '',
            facilities: property.facilities || [],
            images: property.images || []
          }
        });
      } else {
        wx.showToast({
          title: '加载失败',
          icon: 'none'
        });
        wx.navigateBack();
      }
    } catch (error) {
      console.error('加载房源数据失败:', error);
      wx.showToast({
        title: '网络错误',
        icon: 'none'
      });
      wx.navigateBack();
    } finally {
      this.setData({ loading: false });
    }
  },

  // 表单输入处理
  onInput(e: WechatMiniprogram.Input) {
    const { field } = e.currentTarget.dataset;
    const { value } = e.detail;
    
    this.setData({
      [`propertyForm.${field}`]: field.includes('Count') || field === 'area' || field === 'floor' || field === 'totalFloors' || field === 'rentalPrice' || field === 'deposit' 
        ? Number(value) || 0 
        : value
    });
  },

  // 选择房源类型
  selectPropertyType(e: WechatMiniprogram.Touch) {
    const { value } = e.currentTarget.dataset;
    this.setData({
      'propertyForm.propertyType': value
    });
  },

  // 选择状态
  selectStatus(e: WechatMiniprogram.Touch) {
    const { value } = e.currentTarget.dataset;
    this.setData({
      'propertyForm.status': value
    });
  },

  // 打开设施选择器
  openFacilitiesSelector() {
    this.setData({
      showFacilitiesSelector: true
    });
  },

  // 关闭设施选择器
  closeFacilitiesSelector() {
    this.setData({
      showFacilitiesSelector: false
    });
  },

  // 选择设施
  toggleFacility(e: WechatMiniprogram.Touch) {
    const { facility } = e.currentTarget.dataset;
    const { facilities } = this.data.propertyForm;
    const index = facilities.indexOf(facility);
    
    if (index > -1) {
      // 移除设施
      facilities.splice(index, 1);
    } else {
      // 添加设施
      facilities.push(facility);
    }
    
    this.setData({
      'propertyForm.facilities': facilities
    });
  },

  // 上传图片
  async uploadImage() {
    try {
      const { tempFilePaths } = await wx.chooseImage({
        count: 9 - this.data.propertyForm.images.length,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera']
      });
      
      // 显示上传中提示
      wx.showLoading({
        title: '上传中...',
        mask: true
      });
      
      // 上传图片到服务器
      const uploadTasks = tempFilePaths.map(filePath => {
        return new Promise<string>((resolve, reject) => {
          wx.uploadFile({
            url: `${wx.getStorageSync('apiBaseUrl')}/upload/image`,
            filePath,
            name: 'file',
            header: {
              'Authorization': `Bearer ${wx.getStorageSync('token')}`
            },
            success: (res) => {
              const result = JSON.parse(res.data);
              if (result.success) {
                resolve(result.data.url);
              } else {
                reject(new Error('上传失败'));
              }
            },
            fail: (error) => {
              reject(error);
            }
          });
        });
      });
      
      // 等待所有上传任务完成
      const uploadedUrls = await Promise.all(uploadTasks);
      
      // 更新图片列表
      this.setData({
        'propertyForm.images': [...this.data.propertyForm.images, ...uploadedUrls]
      });
      
      wx.hideLoading();
      wx.showToast({
        title: '上传成功',
        icon: 'success'
      });
    } catch (error) {
      console.error('上传图片失败:', error);
      wx.hideLoading();
      wx.showToast({
        title: '上传失败',
        icon: 'none'
      });
    }
  },

  // 删除图片
  removeImage(e: WechatMiniprogram.Touch) {
    const { index } = e.currentTarget.dataset;
    const { images } = this.data.propertyForm;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这张图片吗？',
      success: (res) => {
        if (res.confirm) {
          images.splice(index, 1);
          this.setData({
            'propertyForm.images': images
          });
        }
      }
    });
  },

  // 预览图片
  previewImage(e: WechatMiniprogram.Touch) {
    const { index } = e.currentTarget.dataset;
    const { images } = this.data.propertyForm;
    
    wx.previewImage({
      current: images[index],
      urls: images
    });
  },

  // 表单验证
  validateForm(): boolean {
    const { name, address, area, rentalPrice } = this.data.propertyForm;
    
    if (!name.trim()) {
      wx.showToast({
        title: '请输入房源名称',
        icon: 'none'
      });
      return false;
    }
    
    if (!address.trim()) {
      wx.showToast({
        title: '请输入房源地址',
        icon: 'none'
      });
      return false;
    }
    
    if (area <= 0) {
      wx.showToast({
        title: '请输入有效的面积',
        icon: 'none'
      });
      return false;
    }
    
    if (rentalPrice <= 0) {
      wx.showToast({
        title: '请输入有效的租金',
        icon: 'none'
      });
      return false;
    }
    
    return true;
  },

  // 保存房源
  async saveProperty() {
    if (!this.validateForm()) return;
    
    try {
      this.setData({ saving: true });
      
      const { propertyForm } = this.data;
      const url = propertyForm.id ? `/properties/${propertyForm.id}` : '/properties';
      const method = propertyForm.id ? 'PUT' : 'POST';
      
      const result = await request({
        url,
        method,
        data: propertyForm
      });
      
      if (result.success) {
        wx.showToast({
          title: propertyForm.id ? '更新成功' : '添加成功',
          icon: 'success'
        });
        
        // 延迟返回列表页
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      } else {
        wx.showToast({
          title: result.message || '操作失败',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('保存房源失败:', error);
      wx.showToast({
        title: '网络错误，请重试',
        icon: 'none'
      });
    } finally {
      this.setData({ saving: false });
    }
  },

  // 返回
  onBack() {
    wx.navigateBack();
  }
});

export {};