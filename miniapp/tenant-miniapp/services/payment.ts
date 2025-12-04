/**
 * 支付服务
 */

import { get, post } from '../utils/request';

/**
 * 获取账单列表
 */
export function getBillList(params?: {
  page?: number;
  pageSize?: number;
  status?: string;
  type?: string;
}) {
  return get('/payment/bills', params);
}

/**
 * 获取账单详情
 */
export function getBillDetail(id: string) {
  return get(`/payment/bills/${id}`);
}

/**
 * 创建支付订单
 */
export function createPayment(data: {
  billId: string;
  paymentMethod: 'wechat' | 'alipay';
  amount: number;
}) {
  return post('/payment/create', data);
}

/**
 * 查询支付状态
 */
export function queryPaymentStatus(orderId: string) {
  return get(`/payment/status/${orderId}`);
}

/**
 * 获取支付记录
 */
export function getPaymentRecords(params?: {
  page?: number;
  pageSize?: number;
  startDate?: string;
  endDate?: string;
}) {
  return get('/payment/records', params);
}

/**
 * 设置自动扣费
 */
export function setAutoPayment(data: {
  enabled: boolean;
  paymentMethod?: 'wechat' | 'alipay';
}) {
  return post('/payment/auto-payment', data);
}

/**
 * 获取自动扣费设置
 */
export function getAutoPaymentSetting() {
  return get('/payment/auto-payment');
}

/**
 * 申请退款
 */
export function requestRefund(data: {
  orderId: string;
  amount: number;
  reason: string;
}) {
  return post('/payment/refund', data);
}

/**
 * 获取电子发票
 */
export function getInvoice(orderId: string) {
  return get(`/payment/invoice/${orderId}`);
}

/**
 * 申请开票
 */
export function requestInvoice(data: {
  orderId: string;
  invoiceType: 'personal' | 'company';
  invoiceTitle: string;
  taxNumber?: string;
  email: string;
}) {
  return post('/payment/invoice', data);
}

export default {
  getBillList,
  getBillDetail,
  createPayment,
  queryPaymentStatus,
  getPaymentRecords,
  setAutoPayment,
  getAutoPaymentSetting,
  requestRefund,
  getInvoice,
  requestInvoice
};
