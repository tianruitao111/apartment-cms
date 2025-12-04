import axios, { AxiosInstance } from 'axios';
import { AppError } from '../../../utils/AppError';
import logger from '../../../config/logger';

// 高德地图服务响应接口
interface AMapResponse<T = any> {
  status: string; // 0表示失败，1表示成功
  info: string; // 返回状态说明
  infocode: string; // 状态码
  result?: T; // 返回结果
}

// 地理编码结果接口
export interface GeocodeResult {
  formatted_address: string; // 格式化地址
  country: string; // 国家
  province: string; // 省/直辖市
  city: string; // 市
  district: string; // 区/县
  township?: string; // 乡镇
  neighborhood?: { // 社区信息
    name: string; // 社区名称
    type: string; // 社区类型
  };
  building?: { // 建筑信息
    name: string; // 建筑名称
    type: string; // 建筑类型
  };
  adcode: string; // 行政区划代码
  street?: string; // 街道
  number?: string; // 门牌号
  location: { // 经纬度
    lng: number; // 经度
    lat: number; // 纬度
  };
  level: string; // 地址精度级别
}

// 逆地理编码结果接口
export interface ReGeocodeResult {
  formatted_address: string; // 格式化地址
  addressComponent: {
    country: string; // 国家
    province: string; // 省/直辖市
    city: string; // 市
    district: string; // 区/县
    township?: string; // 乡镇
    neighborhood?: {
      name: string;
      type: string;
    };
    building?: {
      name: string;
      type: string;
    };
    street?: string; // 街道
    number?: string; // 门牌号
    adcode: string; // 行政区划代码
    countryCode: string; // 国家代码
    citycode: string; // 城市编码
  };
  roads?: any[]; // 道路信息
  pois?: any[]; // 兴趣点信息
}

// 路径规划参数接口
export interface RoutePlanParams {
  origin: string; // 起点经纬度，格式："经度,纬度"
  destination: string; // 终点经纬度，格式："经度,纬度"
  mode?: 'driving' | 'walking' | 'bicycling' | 'transit'; // 出行方式
  alternatives?: number; // 是否返回备选路线，0(返回1条)，1(返回多条)，默认0
  waypoints?: string; // 途经点，格式："经度,纬度;经度,纬度"
  avoid?: string; // 避让区域或道路，格式："区域避让;道路避让"
}

// 路径规划结果接口
export interface RoutePlanResult {
  route?: {
    paths: Array<{
      distance: number; // 距离，单位：米
      duration: number; // 预计耗时，单位：秒
      steps?: any[]; // 导航步骤
      strategy: number; // 导航策略
      tolls?: number; // 预计收费，单位：元
      toll_distance?: number; // 收费路段长度，单位：米
      restriction?: string; // 限行信息
    }>;
  };
  transitRoute?: {
    paths: Array<{
      duration: number; // 预计耗时，单位：秒
      distance: number; // 距离，单位：米
      segments?: any[]; // 路线分段
      cost?: number; // 预计费用，单位：元
      walking_distance?: number; // 步行距离，单位：米
    }>;
  };
}

// IP定位结果接口
export interface IPLocationResult {
  province: string; // 省
  city: string; // 市
  adcode: string; // 行政区划代码
  rectangle: string; // 所在区域范围，格式："左下经度,左下纬度;右上经度,右上纬度"
}

export class AMapService {
  private apiKey: string;
  private apiDomain: string;
  private httpClient: AxiosInstance;
  
  constructor() {
    this.apiKey = process.env.AMAP_WEB_API_KEY || '';
    this.apiDomain = process.env.AMAP_API_DOMAIN || 'https://restapi.amap.com';
    this.httpClient = axios.create();
    
    // 验证配置
    this.validateConfig();
  }
  
  /**
   * 验证配置
   */
  private validateConfig(): void {
    if (!this.apiKey) {
      logger.warn('高德地图API密钥未配置，地图服务功能可能无法正常使用');
    }
  }
  
  /**
   * 检查客户端初始化状态
   */
  private checkClient(): void {
    if (!this.apiKey) {
      throw new AppError('高德地图API密钥未配置', 400);
    }
  }
  
  /**
   * 地理编码（地址转经纬度）
   * @param address 地址
   * @param city 城市（可选）
   */
  async geocode(address: string, city?: string): Promise<GeocodeResult[]> {
    this.checkClient();
    try {
      const params = {
        address,
        key: this.apiKey,
        city
      };
      
      const response = await this.httpClient.get<AMapResponse<{
        geocodes: GeocodeResult[];
      }>>('/v3/geocode/geo', { 
        baseURL: this.apiDomain,
        params 
      });
      
      if (response.data.status === '1' && response.data.result) {
        return response.data.result.geocodes || [];
      } else {
        logger.error(`高德地图地理编码失败: ${response.data.info}`);
        throw new AppError(`地理编码失败: ${response.data.info}`, 500);
      }
    } catch (error) {
      logger.error(`高德地图地理编码服务调用失败: ${(error as Error).message}`);
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('地图服务暂时不可用', 503);
    }
  }
  
  /**
   * 逆地理编码（经纬度转地址）
   * @param location 经纬度，格式："经度,纬度"
   * @param extensions 是否返回详细信息，base(基本信息)，all(详细信息)
   */
  async reGeocode(location: string, extensions: 'base' | 'all' = 'base'): Promise<ReGeocodeResult> {
    this.checkClient();
    try {
      const params = {
        location,
        key: this.apiKey,
        extensions
      };
      
      const response = await this.httpClient.get<AMapResponse<{
        regeocode: ReGeocodeResult;
      }>>('/v3/geocode/regeo', { 
        baseURL: this.apiDomain,
        params 
      });
      
      if (response.data.status === '1' && response.data.result?.regeocode) {
        return response.data.result.regeocode;
      } else {
        logger.error(`高德地图逆地理编码失败: ${response.data.info}`);
        throw new AppError(`逆地理编码失败: ${response.data.info}`, 500);
      }
    } catch (error) {
      logger.error(`高德地图逆地理编码服务调用失败: ${(error as Error).message}`);
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('地图服务暂时不可用', 503);
    }
  }
  
  /**
   * 路径规划
   * @param params 路径规划参数
   */
  async routePlan(params: RoutePlanParams): Promise<RoutePlanResult> {
    this.checkClient();
    try {
      const { origin, destination, mode = 'driving', ...otherParams } = params;
      
      let apiPath = '';
      let requestParams: any = {
        origin,
        destination,
        key: this.apiKey,
        ...otherParams
      };
      
      switch (mode) {
        case 'driving':
          apiPath = '/v3/direction/driving';
          break;
        case 'walking':
          apiPath = '/v3/direction/walking';
          break;
        case 'bicycling':
          apiPath = '/v4/direction/bicycling';
          break;
        case 'transit':
          apiPath = '/v3/direction/transit/integrated';
          requestParams.strategy = requestParams.strategy || 0; // 0: 最快捷模式
          break;
        default:
          throw new AppError('不支持的出行方式', 400);
      }
      
      const response = await this.httpClient.get<AMapResponse<RoutePlanResult>>(apiPath, { 
        baseURL: this.apiDomain,
        params: requestParams 
      });
      
      if (response.data.status === '1' && response.data.result) {
        return response.data.result;
      } else {
        logger.error(`高德地图路径规划失败: ${response.data.info}`);
        throw new AppError(`路径规划失败: ${response.data.info}`, 500);
      }
    } catch (error) {
      logger.error(`高德地图路径规划服务调用失败: ${(error as Error).message}`);
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('地图服务暂时不可用', 503);
    }
  }
  
  /**
   * IP定位
   * @param ip IP地址（可选，不填则定位本机IP）
   */
  async ipLocation(ip?: string): Promise<IPLocationResult> {
    this.checkClient();
    try {
      const params = {
        key: this.apiKey,
        ip
      };
      
      const response = await this.httpClient.get<AMapResponse<IPLocationResult>>('/v3/ip', { 
        baseURL: this.apiDomain,
        params 
      });
      
      if (response.data.status === '1' && response.data.result) {
        return response.data.result;
      } else {
        logger.error(`高德地图IP定位失败: ${response.data.info}`);
        throw new AppError(`IP定位失败: ${response.data.info}`, 500);
      }
    } catch (error) {
      logger.error(`高德地图IP定位服务调用失败: ${(error as Error).message}`);
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('地图服务暂时不可用', 503);
    }
  }
  
  /**
   * 计算两点之间的距离（直线距离）
   * @param origin 起点经纬度，格式："经度,纬度"
   * @param destination 终点经纬度，格式："经度,纬度"
   */
  async calculateDistance(origin: string, destination: string): Promise<number> {
    this.checkClient();
    try {
      const params = {
        origins: origin,
        destination: destination,
        key: this.apiKey,
        type: 0 // 0: 直线距离
      };
      
      const response = await this.httpClient.get<AMapResponse<{
        results: Array<{
          distance: string; // 距离，单位：米
          duration: string; // 预计用时，单位：秒
        }>;
      }>>('/v3/distance', { 
        baseURL: this.apiDomain,
        params 
      });
      
      if (response.data.status === '1' && response.data.result?.results?.[0]) {
        return parseFloat(response.data.result.results[0].distance);
      } else {
        logger.error(`高德地图距离计算失败: ${response.data.info}`);
        throw new AppError(`距离计算失败: ${response.data.info}`, 500);
      }
    } catch (error) {
      logger.error(`高德地图距离计算服务调用失败: ${(error as Error).message}`);
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('地图服务暂时不可用', 503);
    }
  }
  
  /**
   * 地点搜索
   * @param keywords 搜索关键词
   * @param city 城市
   * @param types 兴趣点类型
   * @param offset 返回结果数量
   * @param page 页码
   */
  async placeSearch(
    keywords: string,
    city?: string,
    types?: string,
    offset: number = 20,
    page: number = 1
  ): Promise<{pois: any[]; count: number}> {
    this.checkClient();
    try {
      const params = {
        keywords,
        key: this.apiKey,
        city,
        types,
        offset,
        page,
        extensions: 'base'
      };
      
      const response = await this.httpClient.get<AMapResponse<{
        pois: any[];
        count: string;
      }>>('/v3/place/text', { 
        baseURL: this.apiDomain,
        params 
      });
      
      if (response.data.status === '1') {
        return {
          pois: response.data.result?.pois || [],
          count: parseInt(response.data.result?.count || '0')
        };
      } else {
        logger.error(`高德地图地点搜索失败: ${response.data.info}`);
        throw new AppError(`地点搜索失败: ${response.data.info}`, 500);
      }
    } catch (error) {
      logger.error(`高德地图地点搜索服务调用失败: ${(error as Error).message}`);
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('地图服务暂时不可用', 503);
    }
  }
}

// 导出单例实例
export default new AMapService();
