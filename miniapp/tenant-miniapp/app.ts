/**
 * 租客端小程序入口文件
 */

import { checkUpdate } from './utils/update';
import { initApp } from './utils/init';

App({
  /**
   * 全局数据
   */
  globalData: {
    userInfo: null,
    token: null,
    isLogin: false,
    systemInfo: null,
    apiBaseUrl: 'https://api.yourdomain.com/api/v1', // 生产环境API地址
    // apiBaseUrl: 'http://localhost:3006/api/v1', // 开发环境API地址
  },

  /**
   * 小程序初始化
   */
  onLaunch(options: any) {
    console.log('小程序启动', options);

    // 获取系统信息
    this.getSystemInfo();

    // 初始化应用
    initApp();

    // 检查更新
    checkUpdate();

    // 检查登录状态
    this.checkLoginStatus();
  },

  /**
   * 小程序显示
   */
  onShow(options: any) {
    console.log('小程序显示', options);
  },

  /**
   * 小程序隐藏
   */
  onHide() {
    console.log('小程序隐藏');
  },

  /**
   * 小程序错误
   */
  onError(error: string) {
    console.error('小程序错误:', error);
    
    // 上报错误
    this.reportError(error);
  },

  /**
   * 页面不存在
   */
  onPageNotFound(res: any) {
    console.log('页面不存在:', res);
    
    wx.redirectTo({
      url: '/pages/index/index'
    });
  },

  /**
   * 获取系统信息
   */
  getSystemInfo() {
    try {
      const systemInfo = wx.getSystemInfoSync();
      this.globalData.systemInfo = systemInfo;
      
      console.log('系统信息:', systemInfo);
    } catch (error) {
      console.error('获取系统信息失败:', error);
    }
  },

  /**
   * 检查登录状态
   */
  checkLoginStatus() {
    const token = wx.getStorageSync('token');
    const userInfo = wx.getStorageSync('userInfo');

    if (token && userInfo) {
      this.globalData.token = token;
      this.globalData.userInfo = userInfo;
      this.globalData.isLogin = true;
    } else {
      this.globalData.isLogin = false;
    }
  },

  /**
   * 设置登录状态
   */
  setLoginStatus(token: string, userInfo: any) {
    this.globalData.token = token;
    this.globalData.userInfo = userInfo;
    this.globalData.isLogin = true;

    // 保存到本地
    wx.setStorageSync('token', token);
    wx.setStorageSync('userInfo', userInfo);
  },

  /**
   * 清除登录状态
   */
  clearLoginStatus() {
    this.globalData.token = null;
    this.globalData.userInfo = null;
    this.globalData.isLogin = false;

    // 清除本地存储
    wx.removeStorageSync('token');
    wx.removeStorageSync('userInfo');
  },

  /**
   * 上报错误
   */
  reportError(error: string) {
    // TODO: 接入错误监控平台（如Sentry）
    console.log('上报错误:', error);
  }
});
