import { request } from '../../utils/request';

// 租客表单接口
export interface TenantForm {
  name: string;
  phone: string;
  idCard?: string;
  gender?: 'male' | 'female' | 'unknown';
  birthday?: string;
  avatar?: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relation: string;
  };
  notes?: string;
}

Page({
  data: {
    tenantId: '',
    isEditMode: false,
    loading: false,
    saving: false,
    tenantForm: {
      name: '',
      phone: '',
      idCard: '',
      gender: 'unknown',
      birthday: '',
      avatar: '',
      emergencyContact: {
        name: '',
        phone: '',
        relation: '',
      },
      notes: '',
    } as TenantForm,
    genderOptions: [
      { label: '男', value: 'male' },
      { label: '女', value: 'female' },
      { label: '未知', value: 'unknown' },
    ],
  },

  onLoad(options: any) {
    if (options.id) {
      this.setData({ tenantId: options.id, isEditMode: true });
      this.loadTenantData();
    }
  },

  // 加载租客数据（编辑模式）
  async loadTenantData() {
    const { tenantId } = this.data;
    this.setData({ loading: true });

    try {
      const response = await request({
        url: `/api/tenants/${tenantId}`,
        method: 'GET',
      });

      const tenant = response.data;
      this.setData({
        tenantForm: {
          name: tenant.name || '',
          phone: tenant.phone || '',
          idCard: tenant.idCard || '',
          gender: tenant.gender || 'unknown',
          birthday: tenant.birthday || '',
          avatar: tenant.avatar || '',
          emergencyContact: tenant.emergencyContact || {
            name: '',
            phone: '',
            relation: '',
          },
          notes: tenant.notes || '',
        },
        loading: false,
      });
    } catch (error) {
      console.error('加载租客数据失败:', error);
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none',
      });
      this.setData({ loading: false });
    }
  },

  // 表单输入处理
  onInput(e: WechatMiniprogram.Touch) {
    const { field } = e.currentTarget.dataset;
    const { value } = e.detail;
    
    // 处理嵌套字段
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      this.setData({
        [`tenantForm.${parent}.${child}`]: value,
      });
    } else {
      this.setData({
        [`tenantForm.${field}`]: value,
      });
    }
  },

  // 选择性别
  selectGender(e: WechatMiniprogram.Touch) {
    const { gender } = e.currentTarget.dataset;
    this.setData({
      'tenantForm.gender': gender,
    });
  },

  // 上传头像
  uploadAvatar() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: async (res) => {
        const tempFilePath = res.tempFilePaths[0];
        
        wx.showLoading({ title: '上传中...' });
        try {
          // 使用wx.uploadFile进行文件上传
          wx.uploadFile({
            url: '/api/upload/avatar',
            filePath: tempFilePath,
            name: 'file',
            success: (uploadRes) => {
              const uploadResult = JSON.parse(uploadRes.data);
              this.setData({
                'tenantForm.avatar': uploadResult.data?.url || tempFilePath
              });
              wx.hideLoading();
              wx.showToast({ title: '上传成功', icon: 'success' });
            },
            fail: (err) => {
              console.error('头像上传失败:', err);
              wx.hideLoading();
              // 上传失败时仍使用本地临时文件路径
              this.setData({ 'tenantForm.avatar': tempFilePath });
              wx.showToast({
                title: '上传失败，请重试',
                icon: 'none'
              });
            }
          });
        } catch (error) {
          console.error('头像上传失败:', error);
          wx.hideLoading();
          this.setData({ 'tenantForm.avatar': tempFilePath });
          wx.showToast({
            title: '上传失败，请重试',
            icon: 'none'
          });
        }
      },
    });
  },

  // 表单验证
  validateForm(): boolean {
    const { name, phone } = this.data.tenantForm;
    
    if (!name.trim()) {
      wx.showToast({ title: '请输入租客姓名', icon: 'none' });
      return false;
    }
    
    if (!phone.trim()) {
      wx.showToast({ title: '请输入手机号码', icon: 'none' });
      return false;
    }
    
    // 简单的手机号验证
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      wx.showToast({ title: '请输入正确的手机号码', icon: 'none' });
      return false;
    }
    
    return true;
  },

  // 保存租客信息
  async saveTenant() {
    if (!this.validateForm()) return;
    
    this.setData({ saving: true });
    const { tenantForm, isEditMode, tenantId } = this.data;
    
    try {
      if (isEditMode) {
        // 更新租客信息
        await request({
          url: `/api/tenants/${tenantId}`,
          method: 'PUT',
          data: tenantForm,
        });
        wx.showToast({ title: '更新成功', icon: 'success' });
      } else {
        // 新增租客
        await request({
          url: '/api/tenants',
          method: 'POST',
          data: tenantForm,
        });
        wx.showToast({ title: '添加成功', icon: 'success' });
      }
      
      // 返回上一页
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    } catch (error) {
      console.error(isEditMode ? '更新租客失败' : '添加租客失败:', error);
      wx.showToast({ 
        title: isEditMode ? '更新失败，请重试' : '添加失败，请重试', 
        icon: 'none' 
      });
    } finally {
      this.setData({ saving: false });
    }
  },

  // 返回上一页
  onBack() {
    wx.navigateBack();
  },
});