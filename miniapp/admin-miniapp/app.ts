// app.ts
import { request, verifyToken, refreshToken as refreshTokenUtil } from './utils/request';

App({
  globalData: {
    userInfo: null,
    token: '',
    refreshToken: '',
    baseUrl: 'https://api.example.com/v1',
    isLoggedIn: false,
    isRefreshingToken: false
  },

  // 小程序初始化
  onLaunch() {
    // 检查登录状态
    this.checkLoginStatus();
    
    // 初始化云开发环境（如果需要）
    // if (!wx.cloud) {
    //   console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    // } else {
    //   wx.cloud.init({
    //     env: 'your-env-id',
    //     traceUser: true,
    //   });
    // }
    
    // 监听网络状态变化
    this.listenNetworkStatus();
  },

  // 小程序显示
  onShow() {
    console.log('小程序显示');
    // 页面显示时再次检查登录状态
    if (this.globalData.isLoggedIn) {
      this.checkTokenValidity();
    }
  },

  // 小程序隐藏
  onHide() {
    console.log('小程序隐藏');
  },

  // 错误监听
  onError(error) {
    console.error('小程序错误:', error);
    // 可以在这里上报错误到错误监控平台
  },

  // 监听网络状态变化
  listenNetworkStatus() {
    wx.onNetworkStatusChange((res) => {
      if (!res.isConnected) {
        wx.showToast({
          title: '网络连接已断开',
          icon: 'none',
          duration: 2000
        });
      }
    });
  },

  // 检查登录状态
  async checkLoginStatus() {
    const token = wx.getStorageSync('token');
    const refreshToken = wx.getStorageSync('refreshToken');
    const userInfo = wx.getStorageSync('userInfo');

    if (token) {
      // 更新全局数据
      this.globalData.token = token;
      
      if (refreshToken) {
        this.globalData.refreshToken = refreshToken;
      }
      
      // 验证token是否有效
      try {
        const isValid = await verifyToken();
        if (isValid) {
          this.globalData.isLoggedIn = true;
          if (userInfo) {
            this.globalData.userInfo = userInfo;
          } else {
            // 获取用户信息
            await this.fetchUserInfo();
          }
        } else {
          // 尝试刷新token
          await this.refreshToken();
        }
      } catch (error) {
        console.error('Token validation failed:', error);
        this.logout(false);
      }
    }
  },

  // 检查token有效性
  async checkTokenValidity() {
    try {
      const isValid = await verifyToken();
      if (!isValid) {
        // 尝试刷新token
        const refreshed = await this.refreshToken();
        if (!refreshed) {
          this.logout(false);
        }
      }
    } catch (error) {
      console.error('Token validity check failed:', error);
    }
  },

  // 获取用户信息
  async fetchUserInfo() {
    try {
      const res = await request({
        url: '/auth/profile',
        method: 'GET',
        loading: false
      });
      
      if (res.success && res.data.userInfo) {
        this.globalData.userInfo = res.data.userInfo;
        wx.setStorageSync('userInfo', res.data.userInfo);
      }
    } catch (error) {
      console.error('Failed to fetch user info:', error);
    }
  },

  // 账号密码登录
  async loginWithCredentials(username: string, password: string) {
    try {
      const res = await request({
        url: '/api/v1/auth/login',
        method: 'POST',
        data: { username, password },
        loading: true
      });
      
      if (res.success) {
        const { token, refreshToken, user } = res.data;
        // 保存登录状态
        wx.setStorageSync('token', token);
        wx.setStorageSync('refreshToken', refreshToken);
        wx.setStorageSync('userInfo', user);

        // 更新全局数据
        this.globalData.token = token;
        this.globalData.refreshToken = refreshToken;
        this.globalData.userInfo = user;
        this.globalData.isLoggedIn = true;

        wx.showToast({
          title: '登录成功',
          icon: 'success',
          duration: 1500
        });

        return { success: true };
      } else {
        return { success: false, message: res.message || '登录失败' };
      }
    } catch (error: any) {
      console.error('Login failed:', error);
      // 显示错误信息
      wx.showToast({
        title: error.message || '登录失败，请检查用户名和密码',
        icon: 'none',
        duration: 2000
      });
      return { success: false, message: error.message || '登录失败' };
    }
  },

  // 微信登录
  async login(code: string) {
    try {
      const res = await request({
        url: '/api/v1/auth/wechat',
        method: 'POST',
        data: { code },
        loading: true
      });
      
      if (res.success) {
        const { token, refreshToken, user } = res.data;
        // 保存登录状态
        wx.setStorageSync('token', token);
        wx.setStorageSync('refreshToken', refreshToken);
        wx.setStorageSync('userInfo', user);

        // 更新全局数据
        this.globalData.token = token;
        this.globalData.refreshToken = refreshToken;
        this.globalData.userInfo = user;
        this.globalData.isLoggedIn = true;

        wx.showToast({
          title: '微信登录成功',
          icon: 'success',
          duration: 1500
        });

        return { success: true };
      } else {
        return { success: false, message: res.message || '微信登录失败' };
      }
    } catch (error: any) {
      console.error('WeChat login failed:', error);
      wx.showToast({
        title: error.message || '微信登录失败',
        icon: 'none',
        duration: 2000
      });
      return { success: false, message: error.message || '微信登录失败' };
    }
  },

  // 刷新token
  async refreshToken() {
    // 防止重复刷新
    if (this.globalData.isRefreshingToken) {
      return false;
    }

    this.globalData.isRefreshingToken = true;

    try {
      const newToken = await refreshTokenUtil();
      
      if (newToken) {
        this.globalData.token = newToken;
        this.globalData.isLoggedIn = true;
        
        // 如果没有用户信息，尝试获取
        if (!this.globalData.userInfo) {
          await this.fetchUserInfo();
        }
        
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Failed to refresh token:', error);
      this.logout(false);
      return false;
    } finally {
      this.globalData.isRefreshingToken = false;
    }
  },

  // 登出
  logout(showToast = true) {
    // 清除本地存储
    wx.removeStorageSync('token');
    wx.removeStorageSync('refreshToken');
    wx.removeStorageSync('userInfo');
    
    // 清空全局数据
    this.globalData.token = '';
    this.globalData.refreshToken = '';
    this.globalData.userInfo = null;
    this.globalData.isLoggedIn = false;
    
    if (showToast) {
      wx.showToast({
        title: '已退出登录',
        icon: 'none',
        duration: 1500,
        success: () => {
          // 跳转到登录页
          wx.redirectTo({
            url: '/pages/login/login'
          });
        }
      });
    } else {
      // 静默退出，直接跳转
      wx.redirectTo({
        url: '/pages/login/login'
      });
    }
  }
});

export {};