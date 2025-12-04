/**
 * 房源服务
 */

import { get, post } from '../utils/request';

/**
 * 获取房源列表
 */
export function getPropertyList(params: {
  page?: number;
  pageSize?: number;
  area?: string;
  community?: string;
  priceMin?: number;
  priceMax?: number;
  type?: string;
  status?: string;
  keyword?: string;
}) {
  return get('/properties', params);
}

/**
 * 获取房源详情
 */
export function getPropertyDetail(id: string) {
  return get(`/properties/${id}`);
}

/**
 * 搜索房源
 */
export function searchProperty(keyword: string) {
  return get('/properties/search', { keyword });
}

/**
 * 获取附近房源
 */
export function getNearbyProperties(latitude: number, longitude: number, radius: number = 5000) {
  return get('/properties/nearby', {
    latitude,
    longitude,
    radius
  });
}

/**
 * 预约看房
 */
export function appointmentProperty(data: {
  propertyId: string;
  appointmentDate: string;
  appointmentTime: string;
  name: string;
  phone: string;
  remark?: string;
}) {
  return post('/properties/appointment', data);
}

/**
 * 获取预约记录
 */
export function getAppointmentList(params?: {
  page?: number;
  pageSize?: number;
  status?: string;
}) {
  return get('/properties/appointments', params);
}

/**
 * 取消预约
 */
export function cancelAppointment(id: string) {
  return post(`/properties/appointments/${id}/cancel`);
}

/**
 * 收藏房源
 */
export function favoriteProperty(propertyId: string) {
  return post('/properties/favorite', { propertyId });
}

/**
 * 取消收藏
 */
export function unfavoriteProperty(propertyId: string) {
  return post('/properties/unfavorite', { propertyId });
}

/**
 * 获取收藏列表
 */
export function getFavoriteList(params?: {
  page?: number;
  pageSize?: number;
}) {
  return get('/properties/favorites', params);
}

export default {
  getPropertyList,
  getPropertyDetail,
  searchProperty,
  getNearbyProperties,
  appointmentProperty,
  getAppointmentList,
  cancelAppointment,
  favoriteProperty,
  unfavoriteProperty,
  getFavoriteList
};
