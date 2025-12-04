import axios from 'axios';
import { logger } from '@/utils/logger';

// 微信用户信息接口
interface WechatUserInfo {
  openid: string;
  nickname: string;
  sex: number;
  province: string;
  city: string;
  country: string;
  headimgurl: string;
  unionid?: string;
}

// 微信服务配置
const WECHAT_CONFIG = {
  appId: process.env.WECHAT_APP_ID || '',
  appSecret: process.env.WECHAT_APP_SECRET || '',
  redirectUri: process.env.WECHAT_REDIRECT_URI || ''
};

/**
 * 微信认证服务
 */
export class WechatService {
  
  /**
   * 获取微信授权URL
   */
  static getAuthUrl(state: string = 'default'): string {
    const baseUrl = 'https://open.weixin.qq.com/connect/oauth2/authorize';
    const params = new URLSearchParams({
      appid: WECHAT_CONFIG.appId,
      redirect_uri: encodeURIComponent(WECHAT_CONFIG.redirectUri),
      response_type: 'code',
      scope: 'snsapi_userinfo',
      state: state
    });
    
    return `${baseUrl}?${params.toString()}#wechat_redirect`;
  }
  
  /**
   * 通过授权码获取访问令牌
   */
  static async getAccessToken(code: string): Promise<{
    access_token: string;
    expires_in: number;
    refresh_token: string;
    openid: string;
    scope: string;
  }> {
    try {
      const url = 'https://api.weixin.qq.com/sns/oauth2/access_token';
      const params = new URLSearchParams({
        appid: WECHAT_CONFIG.appId,
        secret: WECHAT_CONFIG.appSecret,
        code: code,
        grant_type: 'authorization_code'
      });
      
      const response = await axios.get(`${url}?${params.toString()}`);
      
      if (response.data.errcode) {
        throw new Error(`微信API错误: ${response.data.errmsg} (${response.data.errcode})`);
      }
      
      return response.data;
      
    } catch (error) {
      logger.error('获取微信访问令牌失败:', error);
      throw new Error('微信认证失败');
    }
  }
  
  /**
   * 获取微信用户信息
   */
  static async getUserInfo(accessToken: string, openid: string): Promise<WechatUserInfo> {
    try {
      const url = 'https://api.weixin.qq.com/sns/userinfo';
      const params = new URLSearchParams({
        access_token: accessToken,
        openid: openid,
        lang: 'zh_CN'
      });
      
      const response = await axios.get(`${url}?${params.toString()}`);
      
      if (response.data.errcode) {
        throw new Error(`微信API错误: ${response.data.errmsg} (${response.data.errcode})`);
      }
      
      return response.data;
      
    } catch (error) {
      logger.error('获取微信用户信息失败:', error);
      throw new Error('获取用户信息失败');
    }
  }
  
  /**
   * 刷新访问令牌
   */
  static async refreshAccessToken(refreshToken: string): Promise<{
    access_token: string;
    expires_in: number;
    refresh_token: string;
    openid: string;
    scope: string;
  }> {
    try {
      const url = 'https://api.weixin.qq.com/sns/oauth2/refresh_token';
      const params = new URLSearchParams({
        appid: WECHAT_CONFIG.appId,
        grant_type: 'refresh_token',
        refresh_token: refreshToken
      });
      
      const response = await axios.get(`${url}?${params.toString()}`);
      
      if (response.data.errcode) {
        throw new Error(`微信API错误: ${response.data.errmsg} (${response.data.errcode})`);
      }
      
      return response.data;
      
    } catch (error) {
      logger.error('刷新微信访问令牌失败:', error);
      throw new Error('令牌刷新失败');
    }
  }
  
  /**
   * 验证访问令牌是否有效
   */
  static async validateAccessToken(accessToken: string, openid: string): Promise<boolean> {
    try {
      const url = 'https://api.weixin.qq.com/sns/auth';
      const params = new URLSearchParams({
        access_token: accessToken,
        openid: openid
      });
      
      const response = await axios.get(`${url}?${params.toString()}`);
      
      return response.data.errcode === 0;
      
    } catch (error) {
      logger.error('验证微信访问令牌失败:', error);
      return false;
    }
  }
  
  /**
   * 获取JS-SDK配置
   */
  static async getJsSdkConfig(url: string): Promise<{
    appId: string;
    timestamp: number;
    nonceStr: string;
    signature: string;
  }> {
    try {
      // 获取Access Token
      const accessTokenUrl = 'https://api.weixin.qq.com/cgi-bin/token';
      const accessTokenParams = new URLSearchParams({
        grant_type: 'client_credential',
        appid: WECHAT_CONFIG.appId,
        secret: WECHAT_CONFIG.appSecret
      });
      
      const accessTokenResponse = await axios.get(`${accessTokenUrl}?${accessTokenParams.toString()}`);
      
      if (accessTokenResponse.data.errcode) {
        throw new Error(`获取Access Token失败: ${accessTokenResponse.data.errmsg}`);
      }
      
      const accessToken = accessTokenResponse.data.access_token;
      
      // 获取Ticket
      const ticketUrl = 'https://api.weixin.qq.com/cgi-bin/ticket/getticket';
      const ticketParams = new URLSearchParams({
        access_token: accessToken,
        type: 'jsapi'
      });
      
      const ticketResponse = await axios.get(`${ticketUrl}?${ticketParams.toString()}`);
      
      if (ticketResponse.data.errcode !== 0) {
        throw new Error(`获取Ticket失败: ${ticketResponse.data.errmsg}`);
      }
      
      const ticket = ticketResponse.data.ticket;
      
      // 生成签名
      const timestamp = Math.floor(Date.now() / 1000);
      const nonceStr = Math.random().toString(36).substring(2, 15);
      
      const signatureString = `jsapi_ticket=${ticket}&noncestr=${nonceStr}&timestamp=${timestamp}&url=${url}`;
      const signature = require('crypto').createHash('sha1').update(signatureString).digest('hex');
      
      return {
        appId: WECHAT_CONFIG.appId,
        timestamp: timestamp,
        nonceStr: nonceStr,
        signature: signature
      };
      
    } catch (error) {
      logger.error('获取微信JS-SDK配置失败:', error);
      throw new Error('JS-SDK配置获取失败');
    }
  }
  
  /**
   * 模拟微信用户信息（开发环境使用）
   */
  static getMockUserInfo(code: string): WechatUserInfo {
    // 基于code生成固定的mock数据，确保测试一致性
    const mockData = {
      openid: `mock_openid_${code.substring(0, 8)}`,
      nickname: `微信用户_${code.substring(0, 4)}`,
      sex: Math.random() > 0.5 ? 1 : 0,
      province: '北京市',
      city: '北京市',
      country: '中国',
      headimgurl: 'https://thirdwx.qlogo.cn/mmopen/vi_32/POgEwh4mIHO4nibH0KlMECNjjGxQUq24ZEaGT4poC6icRiccVGKSyXwibcPq4BWmiaIGuG1icwxaQX6grC9VemZoJ8rg/132',
      unionid: `mock_unionid_${code.substring(0, 8)}`
    };
    
    logger.info('使用模拟微信用户信息（开发环境）:', mockData);
    return mockData;
  }
}

// 导出默认实例
export default WechatService;