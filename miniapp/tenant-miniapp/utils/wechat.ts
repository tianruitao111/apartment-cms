/**
 * 微信API封装
 */

/**
 * 微信登录
 */
export function wxLogin(): Promise<{ code: string }> {
  return new Promise((resolve, reject) => {
    wx.login({
      success: (res) => {
        if (res.code) {
          resolve({ code: res.code });
        } else {
          reject({ message: '登录失败' });
        }
      },
      fail: reject
    });
  });
}

/**
 * 获取用户信息
 */
export function getUserProfile(): Promise<any> {
  return new Promise((resolve, reject) => {
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: resolve,
      fail: reject
    });
  });
}

/**
 * 获取用户手机号
 */
export function getPhoneNumber(e: any): Promise<any> {
  return new Promise((resolve, reject) => {
    if (e.detail.errMsg === 'getPhoneNumber:ok') {
      resolve(e.detail);
    } else {
      reject({ message: '获取手机号失败' });
    }
  });
}

/**
 * 选择图片
 */
export function chooseImage(count: number = 1, sizeType: string[] = ['compressed']): Promise<string[]> {
  return new Promise((resolve, reject) => {
    wx.chooseImage({
      count,
      sizeType,
      sourceType: ['album', 'camera'],
      success: (res) => {
        resolve(res.tempFilePaths);
      },
      fail: reject
    });
  });
}

/**
 * 预览图片
 */
export function previewImage(urls: string[], current: string = ''): void {
  wx.previewImage({
    urls,
    current: current || urls[0]
  });
}

/**
 * 拨打电话
 */
export function makePhoneCall(phoneNumber: string): Promise<void> {
  return new Promise((resolve, reject) => {
    wx.makePhoneCall({
      phoneNumber,
      success: resolve,
      fail: reject
    });
  });
}

/**
 * 打开地图
 */
export function openLocation(latitude: number, longitude: number, name: string, address: string): Promise<void> {
  return new Promise((resolve, reject) => {
    wx.openLocation({
      latitude,
      longitude,
      name,
      address,
      scale: 18,
      success: resolve,
      fail: reject
    });
  });
}

/**
 * 获取当前位置
 */
export function getLocation(): Promise<{ latitude: number; longitude: number }> {
  return new Promise((resolve, reject) => {
    wx.getLocation({
      type: 'gcj02',
      success: resolve,
      fail: reject
    });
  });
}

/**
 * 扫码
 */
export function scanCode(): Promise<{ result: string }> {
  return new Promise((resolve, reject) => {
    wx.scanCode({
      success: resolve,
      fail: reject
    });
  });
}

/**
 * 显示提示
 */
export function showToast(title: string, icon: 'success' | 'error' | 'loading' | 'none' = 'none', duration: number = 2000): void {
  wx.showToast({
    title,
    icon,
    duration
  });
}

/**
 * 显示模态对话框
 */
export function showModal(title: string, content: string, showCancel: boolean = true): Promise<boolean> {
  return new Promise((resolve) => {
    wx.showModal({
      title,
      content,
      showCancel,
      success: (res) => {
        resolve(res.confirm);
      }
    });
  });
}

/**
 * 显示操作菜单
 */
export function showActionSheet(itemList: string[]): Promise<number> {
  return new Promise((resolve, reject) => {
    wx.showActionSheet({
      itemList,
      success: (res) => {
        resolve(res.tapIndex);
      },
      fail: reject
    });
  });
}

/**
 * 设置导航栏标题
 */
export function setNavigationBarTitle(title: string): void {
  wx.setNavigationBarTitle({
    title
  });
}

/**
 * 显示导航栏加载
 */
export function showNavigationBarLoading(): void {
  wx.showNavigationBarLoading();
}

/**
 * 隐藏导航栏加载
 */
export function hideNavigationBarLoading(): void {
  wx.hideNavigationBarLoading();
}

/**
 * 下拉刷新
 */
export function startPullDownRefresh(): Promise<void> {
  return new Promise((resolve, reject) => {
    wx.startPullDownRefresh({
      success: resolve,
      fail: reject
    });
  });
}

/**
 * 停止下拉刷新
 */
export function stopPullDownRefresh(): void {
  wx.stopPullDownRefresh();
}

/**
 * 设置剪贴板
 */
export function setClipboardData(data: string): Promise<void> {
  return new Promise((resolve, reject) => {
    wx.setClipboardData({
      data,
      success: resolve,
      fail: reject
    });
  });
}

/**
 * 获取剪贴板
 */
export function getClipboardData(): Promise<string> {
  return new Promise((resolve, reject) => {
    wx.getClipboardData({
      success: (res) => {
        resolve(res.data);
      },
      fail: reject
    });
  });
}

/**
 * 保存图片到相册
 */
export function saveImageToPhotosAlbum(filePath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    wx.saveImageToPhotosAlbum({
      filePath,
      success: resolve,
      fail: reject
    });
  });
}

/**
 * 分享到朋友圈
 */
export function shareToTimeline(title: string, imageUrl: string): void {
  wx.showShareMenu({
    withShareTicket: true,
    menus: ['shareAppMessage', 'shareTimeline']
  });
}

/**
 * 微信支付
 */
export function requestPayment(paymentParams: any): Promise<void> {
  return new Promise((resolve, reject) => {
    wx.requestPayment({
      ...paymentParams,
      success: resolve,
      fail: reject
    });
  });
}

/**
 * 授权检查
 */
export function checkAuthorization(scope: string): Promise<boolean> {
  return new Promise((resolve) => {
    wx.getSetting({
      success: (res) => {
        resolve(!!res.authSetting[scope]);
      },
      fail: () => {
        resolve(false);
      }
    });
  });
}

/**
 * 请求授权
 */
export function requestAuthorization(scope: string): Promise<boolean> {
  return new Promise((resolve) => {
    wx.authorize({
      scope,
      success: () => {
        resolve(true);
      },
      fail: () => {
        resolve(false);
      }
    });
  });
}

/**
 * 打开设置页面
 */
export function openSetting(): Promise<any> {
  return new Promise((resolve, reject) => {
    wx.openSetting({
      success: resolve,
      fail: reject
    });
  });
}

export default {
  wxLogin,
  getUserProfile,
  getPhoneNumber,
  chooseImage,
  previewImage,
  makePhoneCall,
  openLocation,
  getLocation,
  scanCode,
  showToast,
  showModal,
  showActionSheet,
  setNavigationBarTitle,
  showNavigationBarLoading,
  hideNavigationBarLoading,
  startPullDownRefresh,
  stopPullDownRefresh,
  setClipboardData,
  getClipboardData,
  saveImageToPhotosAlbum,
  shareToTimeline,
  requestPayment,
  checkAuthorization,
  requestAuthorization,
  openSetting
};
