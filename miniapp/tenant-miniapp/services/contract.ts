/**
 * 合同服务
 */

import { get, post } from '../utils/request';

/**
 * 获取合同列表
 */
export function getContractList(params?: {
  page?: number;
  pageSize?: number;
  status?: string;
}) {
  return get('/contracts', params);
}

/**
 * 获取合同详情
 */
export function getContractDetail(id: string) {
  return get(`/contracts/${id}`);
}

/**
 * 签署合同
 */
export function signContract(data: {
  contractId: string;
  signature: string;
  signDate: string;
}) {
  return post('/contracts/sign', data);
}

/**
 * 下载合同
 */
export function downloadContract(id: string) {
  return get(`/contracts/${id}/download`);
}

/**
 * 续约申请
 */
export function renewContract(data: {
  contractId: string;
  renewMonths: number;
  remark?: string;
}) {
  return post('/contracts/renew', data);
}

/**
 * 退租申请
 */
export function terminateContract(data: {
  contractId: string;
  terminateDate: string;
  reason: string;
}) {
  return post('/contracts/terminate', data);
}

/**
 * 获取合同模板
 */
export function getContractTemplate(propertyId: string) {
  return get(`/contracts/template/${propertyId}`);
}

export default {
  getContractList,
  getContractDetail,
  signContract,
  downloadContract,
  renewContract,
  terminateContract,
  getContractTemplate
};
