/**
 * 认证服务
 */

import { post, get } from '../utils/request';

/**
 * 微信登录
 */
export function wxLogin(code: string, userInfo?: any) {
  return post('/auth/wechat/login', {
    code,
    userInfo
  });
}

/**
 * 手机号登录
 */
export function phoneLogin(phone: string, code: string) {
  return post('/auth/phone/login', {
    phone,
    code
  });
}

/**
 * 发送验证码
 */
export function sendVerifyCode(phone: string) {
  return post('/auth/send-code', {
    phone
  });
}

/**
 * 获取用户信息
 */
export function getUserInfo() {
  return get('/auth/user-info');
}

/**
 * 更新用户信息
 */
export function updateUserInfo(data: any) {
  return post('/auth/update-info', data);
}

/**
 * 实名认证
 */
export function realNameAuth(data: {
  name: string;
  idCard: string;
  idCardFront: string;
  idCardBack: string;
}) {
  return post('/auth/real-name', data);
}

/**
 * 人脸识别认证
 */
export function faceAuth(image: string) {
  return post('/auth/face-verify', {
    image
  });
}

/**
 * 退出登录
 */
export function logout() {
  return post('/auth/logout');
}

export default {
  wxLogin,
  phoneLogin,
  sendVerifyCode,
  getUserInfo,
  updateUserInfo,
  realNameAuth,
  faceAuth,
  logout
};
