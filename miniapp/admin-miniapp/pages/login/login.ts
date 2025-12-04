// pages/login/login.ts
Page({
  data: {
    errorMsg: '',
    username: '',
    password: '',
    loading: false,
    showPassword: false,
    loginType: 'credentials' // 'credentials' or 'wechat'
  },

  // 输入用户名
  onUsernameInput(e: any) {
    this.setData({
      username: e.detail.value
    });
  },

  // 输入密码
  onPasswordInput(e: any) {
    this.setData({
      password: e.detail.value
    });
  },

  // 切换密码显示
  togglePasswordVisibility() {
    this.setData({
      showPassword: !this.data.showPassword
    });
  },

  // 切换登录方式
  switchLoginType(e: any) {
    const type = e.currentTarget.dataset.type;
    this.setData({
      loginType: type,
      errorMsg: ''
    });
  },

  // 账号密码登录
  async onCredentialsLogin() {
    const { username, password } = this.data;

    // 简单验证
    if (!username || !password) {
      this.setData({
        errorMsg: '请输入用户名和密码'
      });
      return;
    }

    // 清除错误信息
    this.setData({
      errorMsg: '',
      loading: true
    });

    try {
      const app = getApp() as any;
      const result = await app.loginWithCredentials(username, password);
      
      if (result.success) {
        // 登录成功，跳转到首页
        wx.switchTab({
          url: '/pages/index/index'
        });
      } else {
        this.setData({
          errorMsg: result.message || '登录失败'
        });
      }
    } catch (error: any) {
      this.setData({
        errorMsg: error.message || '登录失败，请重试'
      });
    } finally {
      this.setData({
        loading: false
      });
    }
  },

  // 微信登录
  async onWechatLogin() {
    this.setData({
      errorMsg: '',
      loading: true
    });

    try {
      // 获取微信登录code
      const { code } = await wx.login();
      
      if (!code) {
        throw new Error('获取微信登录凭证失败');
      }

      const app = getApp() as any;
      const result = await app.login(code);
      
      if (result.success) {
        // 登录成功，跳转到首页
        wx.switchTab({
          url: '/pages/index/index'
        });
      } else {
        this.setData({
          errorMsg: result.message || '微信登录失败'
        });
      }
    } catch (error: any) {
      console.error('Wechat login error:', error);
      this.setData({
        errorMsg: error.message || '微信登录失败，请重试'
      });
    } finally {
      this.setData({
        loading: false
      });
    }
  },

  // 登录按钮点击
  onLogin() {
    if (this.data.loginType === 'credentials') {
      this.onCredentialsLogin();
    } else {
      this.onWechatLogin();
    }
  },

  // 忘记密码
  onForgotPassword() {
    wx.showToast({
      title: '请联系管理员重置密码',
      icon: 'none',
      duration: 2000
    });
  },

  // 检查更新
  checkForUpdates() {
    if (wx.canIUse('getUpdateManager')) {
      const updateManager = wx.getUpdateManager();
      
      updateManager.onCheckForUpdate((res) => {
        if (res.hasUpdate) {
          wx.showModal({
            title: '更新提示',
            content: '发现新版本，是否立即更新？',
            success: (modalRes) => {
              if (modalRes.confirm) {
                // 新的版本已经下载好，调用 applyUpdate 应用新版本并重启
                updateManager.onUpdateReady(() => {
                  updateManager.applyUpdate();
                });
              }
            }
          });
        }
      });
    }
  },

  onLoad() {
    // 页面加载时检查更新
    this.checkForUpdates();
    
    // 检查是否已登录，如果已登录则跳转到首页
    const app = getApp() as any;
    if (app.globalData.isLoggedIn) {
      wx.switchTab({
        url: '/pages/index/index'
      });
    }
  }
});

export {};