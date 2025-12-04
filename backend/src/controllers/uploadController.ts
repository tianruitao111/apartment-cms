import { Request, Response, NextFunction } from 'express';
import path from 'path';
import { processMultipleImages, processImage, getFileInfo, cleanupOldFiles } from '../utils/upload';
import { OperationalError } from '../middleware/errorHandler';
import { authenticate, authorize } from '../middleware/auth';

// Upload multiple images
export const uploadImages = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      throw new OperationalError(400, 'No files uploaded');
    }

    const { width, height, quality, format, category } = req.body;
    
    // Process images with options
    const processedImages = await processMultipleImages(req.files, {
      width: width ? parseInt(width) : undefined,
      height: height ? parseInt(height) : undefined,
      quality: quality ? parseInt(quality) : undefined,
      format: format || 'jpeg'
    });

    // Return file URLs
    const fileUrls = processedImages.map(img => ({
      original: `/uploads/${req.body.category || 'general'}/${img.filename}`,
      processed: `/uploads/${req.body.category || 'general'}/${img.processedFilename}`,
      size: img.size,
      name: img.filename
    }));

    res.status(200).json({
      status: 'success',
      message: 'Images uploaded and processed successfully',
      data: {
        files: fileUrls,
        count: fileUrls.length
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Upload single image
export const uploadSingleImage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      throw new OperationalError(400, 'No file uploaded');
    }

    const { width, height, quality, format, category } = req.body;
    
    // Process image with options
    const outputPath = req.file.path.replace(/\.[^/.]+$/, '-processed.jpg');
    
    await processImage(req.file.path, outputPath, {
      width: width ? parseInt(width) : undefined,
      height: height ? parseInt(height) : undefined,
      quality: quality ? parseInt(quality) : undefined,
      format: format || 'jpeg'
    });

    const fileInfo = getFileInfo(outputPath);

    res.status(200).json({
      status: 'success',
      message: 'Image uploaded and processed successfully',
      data: {
        original: `/uploads/${req.body.category || 'general'}/${req.file.filename}`,
        processed: `/uploads/${req.body.category || 'general'}/${path.basename(outputPath)}`,
        size: fileInfo.size,
        name: req.file.filename
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Get file info
export const getFile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { filename } = req.params;
    const { category } = req.query;
    
    const filePath = path.join(
      process.cwd(),
      'uploads',
      (category as string) || 'general',
      filename
    );

    const fileInfo = getFileInfo(filePath);
    
    if (!fileInfo.exists) {
      throw new OperationalError(404, 'File not found');
    }

    res.status(200).json({
      status: 'success',
      data: fileInfo
    });
  } catch (err: any) {
    next(err);
  }
};

// Delete file
export const deleteFile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { filename } = req.params;
    const { category } = req.query;
    
    const filePath = path.join(
      process.cwd(),
      'uploads',
      (category as string) || 'general',
      filename
    );

    const fileInfo = getFileInfo(filePath);
    
    if (!fileInfo.exists) {
      throw new OperationalError(404, 'File not found');
    }

    // Delete the file
    const fs = require('fs');
    fs.unlinkSync(filePath);

    res.status(200).json({
      status: 'success',
      message: 'File deleted successfully'
    });
  } catch (err: any) {
    next(err);
  }
};

// Cleanup old files (admin only)
export const cleanupFiles = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { days = 7 } = req.query;
    const maxAge = parseInt(days as string) * 24 * 60 * 60 * 1000;
    
    const uploadsDir = path.join(process.cwd(), 'uploads');
    await cleanupOldFiles(uploadsDir, maxAge);

    res.status(200).json({
      status: 'success',
      message: `Files older than ${days} days cleaned up successfully`
    });
  } catch (err: any) {
    next(err);
  }
};