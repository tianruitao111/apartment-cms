/**
 * 对象存储服务 (OSS)
 * 支持阿里云OSS
 */

// 为ali-oss添加类型声明
// 移除错误的模块声明，直接使用ali-oss的类型定义
import OSS from 'ali-oss';
import * as path from 'path';
import { query } from '../../config/database';
import * as crypto from 'crypto';
import { logger } from '../../utils/logger';
import AppError from '../../utils/AppError';

interface UploadOptions {
  file: Buffer | string;
  filename: string;
  category?: string;
  uploaderId: number;
  uploaderType: 'user' | 'admin';
  accessLevel?: 'public' | 'private';
}

interface FileInfo {
  id: number;
  filename: string;
  file_url: string;
  file_size: number;
  file_type: string;
}

class OssService {
  private ossClient: OSS;
  
  constructor() {
    try {
      this.ossClient = new OSS({
        region: process.env.ALIYUN_OSS_REGION || 'oss-cn-hangzhou',
        accessKeyId: process.env.ALIYUN_OSS_ACCESS_KEY_ID!,
        accessKeySecret: process.env.ALIYUN_OSS_ACCESS_KEY_SECRET!,
        bucket: process.env.ALIYUN_OSS_BUCKET!,
      });
      logger.info('阿里云OSS客户端初始化成功');
    } catch (error: any) {
      logger.error('阿里云OSS客户端初始化失败:', error.message);
      throw new AppError('OSS服务初始化失败', 500);
    }
  }
  
  /**
   * 上传文件
   */
  async uploadFile(options: UploadOptions): Promise<{ success: boolean; message: string; fileInfo?: FileInfo }> {
    const { file, filename, category = 'other', uploaderId, uploaderType, accessLevel = 'private' } = options;

    try {
      logger.info(`开始上传文件: ${filename}, 分类: ${category}`);
      
      // 生成唯一文件名
      const ext = path.extname(filename);
      const uniqueFilename = this.generateUniqueFilename(filename);
      const ossPath = `${category}/${new Date().getFullYear()}/${new Date().getMonth() + 1}/${uniqueFilename}`;

      // 上传到OSS
      const result = await this.ossClient.put(ossPath, file);
      logger.info(`文件上传成功: ${ossPath}`);

      // 获取文件信息
      const fileSize = Buffer.isBuffer(file) ? file.length : 0;
      const fileType = this.getFileType(ext);
      const mimeType = this.getMimeType(ext);

      // 生成访问URL
      let fileUrl = result.url;
      if (process.env.ALIYUN_OSS_CDN_DOMAIN) {
        fileUrl = `${process.env.ALIYUN_OSS_CDN_DOMAIN}/${ossPath}`;
      }
      logger.info(`文件URL生成: ${fileUrl}`);

      // 保存文件记录
      const fileId = await this.saveFileRecord({
        filename: uniqueFilename,
        original_name: filename,
        file_path: ossPath,
        file_url: fileUrl,
        file_size: fileSize,
        file_type: fileType,
        mime_type: mimeType,
        category,
        uploader_id: uploaderId,
        uploader_type: uploaderType,
        access_level: accessLevel,
      });

      logger.info(`文件上传成功: ${filename}, 文件ID: ${fileId}`);
      
      return {
        success: true,
        message: '上传成功',
        fileInfo: {
          id: fileId,
          filename: uniqueFilename,
          file_url: fileUrl,
          file_size: fileSize,
          file_type: fileType,
        },
      };
    } catch (error: any) {
      logger.error(`文件上传失败: ${filename}, 错误: ${error.message}`);
      return {
        success: false,
        message: `文件上传失败: ${error.message}`,
      };
    }
  }

  /**
   * 批量上传文件
   */
  async uploadMultipleFiles(files: Array<{
    file: Buffer | string;
    filename: string;
  }>, options: {
    category?: string;
    uploaderId: number;
    uploaderType: 'user' | 'admin';
  }): Promise<{
    success: number;
    failed: number;
    files: FileInfo[];
  }> {
    const { category = 'other', uploaderId, uploaderType } = options;
    const results = {
      success: 0,
      failed: 0,
      files: [] as FileInfo[],
    };

    logger.info(`开始批量上传${files.length}个文件`);
    
    await Promise.all(
      files.map(async (item) => {
        try {
          logger.info(`批量上传中: ${item.filename}`);
          
          const result = await this.uploadFile({
            file: item.file,
            filename: item.filename,
            category,
            uploaderId,
            uploaderType,
          });
          
          if (result.success && result.fileInfo) {
            results.success++;
            results.files.push(result.fileInfo);
            logger.info(`文件上传成功: ${item.filename}`);
          } else {
            results.failed++;
            logger.warn(`文件上传失败: ${item.filename}, 原因: ${result.message}`);
          }
        } catch (error: any) {
          logger.error(`批量上传失败: ${item.filename}`, error.message);
          results.failed++;
        }
      }),
    );

    logger.info(`批量上传完成: 成功${results.success}个, 失败${results.failed}个`);
    return results;
  }

  /**
   * 下载文件
   */
  async downloadFile(fileId: number): Promise<{ success: boolean; message: string; buffer?: Buffer }> {
    try {
      logger.info(`开始下载文件ID: ${fileId}`);
      
      // 获取文件信息
      const fileInfo = await this.getFileInfo(fileId);
      if (!fileInfo) {
        logger.warn(`文件ID: ${fileId} 不存在`);
        return { success: false, message: '文件不存在' };
      }

      // 从OSS下载
      const result = await this.ossClient.get(fileInfo.file_path);
      logger.info(`文件下载成功: ${fileInfo.filename}`);

      // 更新访问次数
      await this.incrementAccessCount(fileId);

      return {
        success: true,
        message: '下载成功',
        buffer: result.content,
      };
    } catch (error: any) {
      logger.error(`文件下载失败ID: ${fileId}`, error.message);
      return {
        success: false,
        message: `文件下载失败: ${error.message}`,
      };
    }
  }

  /**
   * 删除文件
   */
  async deleteFile(fileId: number, userId: number): Promise<{ success: boolean; message: string }> {
    try {
      logger.info(`开始删除文件ID: ${fileId}, 用户ID: ${userId}`);
      
      // 获取文件信息
      const fileInfo = await this.getFileInfo(fileId);
      if (!fileInfo) {
        logger.warn(`文件ID: ${fileId} 不存在`);
        return { success: false, message: '文件不存在' };
      }

      // 验证权限（只能删除自己上传的文件）
      if (fileInfo.uploader_id !== userId) {
        logger.warn(`用户ID: ${userId} 无权限删除文件ID: ${fileId}`);
        return { success: false, message: '无权限删除此文件' };
      }

      // 从OSS删除
      await this.ossClient.delete(fileInfo.file_path);
      logger.info(`从OSS删除文件成功: ${fileInfo.file_path}`);

      // 标记为已删除
      await query(
        'UPDATE files SET is_deleted = TRUE, deleted_at = NOW() WHERE id = ?',
        [fileId]
      );
      logger.info(`文件记录标记为已删除: ${fileId}`);

      return { success: true, message: '删除成功' };
    } catch (error: any) {
      logger.error(`文件删除失败ID: ${fileId}`, error.message);
      return { success: false, message: `文件删除失败: ${error.message}` };
    }
  }

  /**
   * 批量删除文件
   */
  async deleteMultipleFiles(fileIds: number[], userId: number): Promise<{
    success: number;
    failed: number;
  }> {
    logger.info(`开始批量删除${fileIds.length}个文件, 用户ID: ${userId}`);
    
    const results = await Promise.all(
      fileIds.map(async (id) => {
        try {
          return await this.deleteFile(id, userId);
        } catch (error: any) {
          logger.error(`批量删除文件异常ID: ${id}`, error.message);
          return { success: false, message: `删除失败: ${error.message}` };
        }
      })
    );

    const success = results.filter(r => r.success).length;
    const failed = results.length - success;
    
    logger.info(`批量删除完成: 成功${success}个, 失败${failed}个`);

    return { success, failed };
  }

  /**
   * 生成图片缩略图
   */
  async generateThumbnail(fileId: number, width: number = 200, height: number = 200): Promise<{
    success: boolean;
    message: string;
    thumbnailUrl?: string;
  }> {
    try {
      const fileInfo = await this.getFileInfo(fileId);
      if (!fileInfo || fileInfo.file_type !== 'image') {
        return { success: false, message: '文件不存在或不是图片' };
      }

      // 使用OSS图片处理
      const thumbnailUrl = `${fileInfo.file_url}?x-oss-process=image/resize,w_${width},h_${height}`;

      return {
        success: true,
        message: '生成成功',
        thumbnailUrl,
      };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  /**
   * 添加图片水印
   */
  async addWatermark(fileId: number, watermarkText: string): Promise<{
    success: boolean;
    message: string;
    watermarkedUrl?: string;
  }> {
    try {
      const fileInfo = await this.getFileInfo(fileId);
      if (!fileInfo || fileInfo.file_type !== 'image') {
        return { success: false, message: '文件不存在或不是图片' };
      }

      // 使用OSS图片处理添加水印
      const watermarkedUrl = `${fileInfo.file_url}?x-oss-process=image/watermark,text_${Buffer.from(watermarkText).toString('base64')}`;

      return {
        success: true,
        message: '添加成功',
        watermarkedUrl,
      };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  /**
   * 获取文件签名URL（用于私有文件访问）
   */
  async getSignedUrl(fileId: number, expiresIn: number = 3600): Promise<{
    success: boolean;
    message: string;
    signedUrl?: string;
  }> {
    try {
      logger.info(`开始生成文件签名URL, 文件ID: ${fileId}, 过期时间: ${expiresIn}秒`);
      
      const fileInfo = await this.getFileInfo(fileId);
      if (!fileInfo) {
        logger.warn(`文件ID: ${fileId} 不存在`);
        return { success: false, message: '文件不存在' };
      }

      // 生成签名URL
      const signedUrl = await this.ossClient.signatureUrl(fileInfo.file_path, {
        expires: expiresIn,
        method: 'GET',
      });
      
      logger.info(`文件签名URL生成成功: ${fileInfo.filename}`);

      return {
        success: true,
        message: '生成成功',
        signedUrl,
      };
    } catch (error: any) {
      logger.error(`生成文件签名URL失败ID: ${fileId}`, error.message);
      return { success: false, message: `生成签名URL失败: ${error.message}` };
    }
  }

  /**
   * 查询文件列表
   */
  async getFileList(filters: {
    category?: string;
    uploaderId?: number;
    fileType?: string;
    page?: number;
    pageSize?: number;
  }): Promise<{ list: FileInfo[]; total: number }> {
    const { category, uploaderId, fileType, page = 1, pageSize = 20 } = filters;
    
    let whereClause = 'is_deleted = FALSE';
    const params: any[] = [];

    if (category) {
      whereClause += ' AND category = ?';
      params.push(category);
    }

    if (uploaderId) {
      whereClause += ' AND uploader_id = ?';
      params.push(uploaderId);
    }

    if (fileType) {
      whereClause += ' AND file_type = ?';
      params.push(fileType);
    }

    const offset = (page - 1) * pageSize;

    const [list, countResult] = await Promise.all([
        query(
          `SELECT * FROM files WHERE ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
          [...params, pageSize, offset]
        ),
        query(
          `SELECT COUNT(*) as total FROM files WHERE ${whereClause}`,
          params
        )
      ]);

    return {
      list,
      total: countResult[0].total,
    };
  }

  /**
   * 获取存储统计
   */
  async getStorageStatistics(): Promise<{
    totalFiles: number;
    totalSize: number;
    byCategory: Array<{ category: string; count: number; size: number }>;
    byType: Array<{ type: string; count: number; size: number }>;
  }> {
    const [totalResult, categoryResult, typeResult] = await Promise.all([
        query(
          'SELECT COUNT(*) as total_files, SUM(file_size) as total_size FROM files WHERE is_deleted = FALSE'
        ),
        query(
          `SELECT category, COUNT(*) as count, SUM(file_size) as size 
           FROM files WHERE is_deleted = FALSE 
           GROUP BY category`
        ),
        query(
          `SELECT file_type as type, COUNT(*) as count, SUM(file_size) as size 
           FROM files WHERE is_deleted = FALSE 
           GROUP BY file_type`
        )
      ]);

    return {
      totalFiles: totalResult[0].total_files,
      totalSize: totalResult[0].total_size,
      byCategory: categoryResult,
      byType: typeResult,
    };
  }

  /**
   * 清理过期文件
   */
  async cleanupExpiredFiles(daysOld: number = 30): Promise<{ deleted: number }> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    let deleted = 0;
    try {
      const expiredFiles = await query(
        'SELECT * FROM files WHERE is_deleted = TRUE AND deleted_at < ?',
        [cutoffDate]
      );

      logger.info(`开始清理过期文件，找到${expiredFiles.length}个过期文件`);
      
      for (const file of expiredFiles) {
        try {
          await this.ossClient.delete(file.file_path);
          await query('DELETE FROM files WHERE id = ?', [file.id]);
          deleted++;
          logger.debug(`已删除过期文件: ID=${file.id}, 文件名=${file.filename}`);
        } catch (error: any) {
          logger.error(`删除过期文件失败: ID=${file.id}, 错误: ${error.message}`);
        }
      }
      
      logger.info(`过期文件清理完成，成功删除${deleted}个文件`);
    } catch (error: any) {
      logger.error(`清理过期文件过程中出错: ${error.message}`);
    }

    return { deleted };
  }

  // ========== 私有方法 ==========

  /**
   * 生成唯一文件名
   */
  private generateUniqueFilename(originalFilename: string): string {
    const ext = path.extname(originalFilename);
    const hash = crypto.randomBytes(16).toString('hex');
    const timestamp = Date.now();
    return `${timestamp}_${hash}${ext}`;
  }

  /**
   * 获取文件类型
   */
  private getFileType(ext: string): string {
    const imageExts = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'];
    const videoExts = ['.mp4', '.avi', '.mov', '.wmv', '.flv'];
    const documentExts = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx'];

    ext = ext.toLowerCase();
    if (imageExts.includes(ext)) return 'image';
    if (videoExts.includes(ext)) return 'video';
    if (documentExts.includes(ext)) return 'document';
    return 'other';
  }

  /**
   * 获取MIME类型
   */
  private getMimeType(ext: string): string {
    const mimeTypes: Record<string, string> = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.pdf': 'application/pdf',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.mp4': 'video/mp4',
    };
    return mimeTypes[ext.toLowerCase()] || 'application/octet-stream';
  }

  /**
   * 保存文件记录
   */
  private async saveFileRecord(data: any): Promise<number> {
    const result = await query(
      `INSERT INTO files (filename, original_name, file_path, file_url, file_size, file_type, mime_type, category, uploader_id, uploader_type, access_level)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.filename,
        data.original_name,
        data.file_path,
        data.file_url,
        data.file_size,
        data.file_type,
        data.mime_type,
        data.category,
        data.uploader_id,
        data.uploader_type,
        data.access_level,
      ]
    );

    return result.insertId;
  }

  /**
   * 获取文件信息
   */
  private async getFileInfo(fileId: number): Promise<any> {
    const result = await query(
      'SELECT * FROM files WHERE id = ? AND is_deleted = FALSE',
      [fileId]
    );
    return result[0];
  }

  /**
   * 增加访问次数
   */
  private async incrementAccessCount(fileId: number): Promise<void> {
    await query(
      'UPDATE files SET access_count = access_count + 1 WHERE id = ?',
      [fileId]
    );
  }
}
export default OssService;
export const ossService = new OssService();
