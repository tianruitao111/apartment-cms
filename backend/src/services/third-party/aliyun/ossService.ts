import * as OSS from 'ali-oss';
import AppError from '../../../utils/AppError';
import { logger } from '../../../utils/logger';
import { Readable } from 'stream';

// 为ali-oss添加类型声明
// 移除无效的模块声明

class OSSService {
  private client: OSS | null = null;
  private bucket: string;
  private cdnDomain: string;
  
  constructor() {
    this.bucket = process.env.ALIYUN_OSS_BUCKET || 'apartment-management';
    this.cdnDomain = process.env.ALIYUN_OSS_CDN_DOMAIN || '';
    
    // 初始化OSS客户端
    this.initClient();
  }
  
  /**
   * 初始化OSS客户端
   */
  private initClient(): void {
    if (!process.env.ALIYUN_OSS_ACCESS_KEY_ID || !process.env.ALIYUN_OSS_ACCESS_KEY_SECRET) {
      logger.warn('阿里云OSS配置不完整，OSS功能可能无法正常使用');
      return;
    }
    
    this.client = new OSS({
      region: process.env.ALIYUN_OSS_REGION || 'oss-cn-hangzhou',
      accessKeyId: process.env.ALIYUN_OSS_ACCESS_KEY_ID,
      accessKeySecret: process.env.ALIYUN_OSS_ACCESS_KEY_SECRET,
      bucket: this.bucket,
      endpoint: process.env.ALIYUN_OSS_ENDPOINT
    });
  }
  
  /**
   * 检查客户端初始化状态
   */
  private checkClient(): void {
    if (!this.client) {
      throw new AppError('OSS客户端未初始化', 500);
    }
  }
  
  /**
   * 生成唯一的文件路径
   * @param prefix 前缀路径
   * @param filename 原始文件名
   */
  generateFilePath(prefix: string, filename: string): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    const extension = filename.lastIndexOf('.') > -1 ? filename.slice(filename.lastIndexOf('.')) : '';
    return `${prefix}/${timestamp}_${random}${extension}`;
  }
  
  /**
   * 上传文件
   * @param filePath OSS文件路径
   * @param fileStream 文件流或Buffer
   * @param options 上传选项
   */
  async upload(
    filePath: string,
    fileStream: Readable | Buffer,
    options?: any
  ): Promise<{ url: string; path: string }> {
    this.checkClient();
    try {
      const result = await this.client!.put(filePath, fileStream, options);
      
      let url = result.url;
      if (this.cdnDomain) {
        url = `${this.cdnDomain}/${filePath}`;
      }
      
      logger.info(`OSS文件上传成功: ${filePath}`);
      
      return {
        url,
        path: filePath
      };
    } catch (error: any) {
      logger.error(`OSS上传失败: ${filePath}, 错误: ${error.message}`);
      throw new AppError('文件上传失败', 500);
    }
  }
  
  /**
   * 上传本地文件
   * @param filePath OSS文件路径
   * @param localFilePath 本地文件路径
   */
  async uploadFile(
    filePath: string,
    localFilePath: string
  ): Promise<{ url: string; path: string }> {
    try {
      this.checkClient();
      
      logger.info(`开始上传本地文件到OSS: ${localFilePath} -> ${filePath}`);
      const result = await this.client!.put(filePath, localFilePath);
      
      const url = this.cdnDomain ? 
        `${this.cdnDomain}/${filePath}` : 
        result.url;
      
      logger.info(`本地文件上传成功: ${result.name}`);
      return {
        url,
        path: result.name
      };
    } catch (error: any) {
      logger.error(`OSS本地文件上传失败: ${localFilePath}, 错误: ${error.message}`);
      throw new AppError('文件上传失败', 500);
    }
  }
  
  /**
   * 下载文件
   * @param filePath OSS文件路径
   */
  async download(filePath: string): Promise<Buffer> {
    try {
      this.checkClient();
      
      logger.info(`开始从OSS下载文件: ${filePath}`);
      const result = await this.client!.get(filePath);
      logger.info(`文件下载成功: ${filePath}`);
      return result.content;
    } catch (error: any) {
      logger.error(`OSS文件下载失败: ${filePath}, 错误: ${error.message}`);
      throw new AppError('文件下载失败', 500);
    }
  }
  
  /**
   * 删除文件
   * @param filePath OSS文件路径
   */
  async delete(filePath: string): Promise<void> {
    try {
      this.checkClient();
      
      logger.info(`开始从OSS删除文件: ${filePath}`);
      await this.client!.delete(filePath);
      logger.info(`文件删除成功: ${filePath}`);
    } catch (error: any) {
      logger.error(`OSS文件删除失败: ${filePath}, 错误: ${error.message}`);
      throw new AppError('文件删除失败', 500);
    }
  }
  
  /**
   * 批量删除文件
   * @param filePaths OSS文件路径数组
   */
  async deleteMulti(filePaths: string[]): Promise<void> {
    try {
      this.checkClient();
      
      logger.info(`开始批量删除OSS文件: ${filePaths.length}个文件`);
      await this.client!.deleteMulti(filePaths);
      logger.info(`批量删除成功: ${filePaths.length}个文件`);
    } catch (error: any) {
      logger.error(`OSS批量删除失败, 错误: ${error.message}`);
      throw new AppError('批量删除文件失败', 500);
    }
  }
  
  /**
   * 获取文件信息
   * @param filePath OSS文件路径
   */
  async getFileInfo(filePath: string): Promise<any> {
    try {
      this.checkClient();
      
      logger.info(`获取OSS文件信息: ${filePath}`);
      const result = await this.client!.head(filePath);
      logger.info(`OSS获取文件信息成功: ${filePath}`);
      return result;
    } catch (error: any) {
      logger.error(`OSS获取文件信息失败: ${filePath}, 错误: ${error.message}`);
      throw new AppError('获取文件信息失败', 500);
    }
  }
  
  /**
   * 生成临时访问URL
   * @param filePath OSS文件路径
   * @param expire 过期时间（秒）
   */
  generateTempUrl(filePath: string, expire: number = 3600): string {
    try {
      this.checkClient();
      
      const url = this.client!.signatureUrl(filePath, {
        expires: expire
      });
      
      logger.info(`OSS生成临时URL成功: ${filePath}, 过期时间: ${expire}秒`);
      return url;
    } catch (error: any) {
      logger.error(`OSS生成临时URL失败: ${filePath}, 错误: ${error.message}`);
      throw new AppError('生成临时URL失败', 500);
    }
  }
  
  /**
   * 列出目录下的文件
   * @param prefix 前缀路径
   * @param options 列表选项
   */
  async listFiles(prefix: string, options?: any): Promise<any> {
    try {
      this.checkClient();
      
      logger.info(`列出OSS目录文件: ${prefix}`);
      const result = await this.client!.list({
        prefix,
        ...options
      });
      logger.info(`OSS列出文件成功: 前缀=${prefix}, 文件数=${result.objects?.length || 0}`);
      return result;
    } catch (error: any) {
      logger.error(`OSS列出文件失败: 前缀=${prefix}, 错误: ${error.message}`);
      throw new AppError('列出文件失败', 500);
    }
  }
}

export default OSSService;
export const ossService = new OSSService();
