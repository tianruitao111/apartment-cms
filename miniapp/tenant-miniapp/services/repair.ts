/**
 * 报修服务
 */

import { get, post } from '../utils/request';

/**
 * 提交报修
 */
export function submitRepair(data: {
  propertyId: string;
  category: string;
  description: string;
  images: string[];
  contactName: string;
  contactPhone: string;
  appointmentTime?: string;
}) {
  return post('/repair/submit', data);
}

/**
 * 获取报修列表
 */
export function getRepairList(params?: {
  page?: number;
  pageSize?: number;
  status?: string;
}) {
  return get('/repair/list', params);
}

/**
 * 获取报修详情
 */
export function getRepairDetail(id: string) {
  return get(`/repair/${id}`);
}

/**
 * 取消报修
 */
export function cancelRepair(id: string, reason: string) {
  return post(`/repair/${id}/cancel`, { reason });
}

/**
 * 评价报修
 */
export function rateRepair(data: {
  repairId: string;
  rating: number;
  comment: string;
  images?: string[];
}) {
  return post('/repair/rate', data);
}

/**
 * 获取报修分类
 */
export function getRepairCategories() {
  return get('/repair/categories');
}

/**
 * 催单
 */
export function urgeRepair(id: string) {
  return post(`/repair/${id}/urge`);
}

export default {
  submitRepair,
  getRepairList,
  getRepairDetail,
  cancelRepair,
  rateRepair,
  getRepairCategories,
  urgeRepair
};
