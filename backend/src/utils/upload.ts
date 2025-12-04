import multer from 'multer';
import path from 'path';
import fs from 'fs';
// Mock sharp library implementation
function createMockSharp(inputPath: string) {
  return {
    resize: function(width: number | null, height: number | null, options: any) {
      // Mock resize functionality
      return this;
    },
    toFormat: function(format: string, options: any) {
      // Mock format conversion
      return this;
    },
    toFile: async function(outputPath: string) {
      // Mock writing to file - just copy the input file to output file
      if (fs.existsSync(inputPath)) {
        fs.copyFileSync(inputPath, outputPath);
      } else {
        // Create an empty file if input doesn't exist
        fs.writeFileSync(outputPath, '');
      }
      return { format: 'jpeg', width: 800, height: 600, size: 1024 };
    }
  };
}

const sharp = createMockSharp;

import { Request } from 'express';

// Create upload directories if they don't exist
const createUploadDir = (dir: string) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(process.cwd(), 'uploads');
    const categoryDir = path.join(uploadDir, req.body.category || 'general');
    createUploadDir(categoryDir);
    cb(null, categoryDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

// File filter for images only
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed.'));
  }
};

// Configure multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 10 // Maximum 10 files at once
  }
});

// Image processing function
export const processImage = async (inputPath: string, outputPath: string, options?: {
  width?: number;
  height?: number;
  quality?: number;
  format?: 'jpeg' | 'png' | 'webp';
}) => {
  try {
    let transformer = sharp(inputPath);
    
    // Resize if dimensions provided
    if (options?.width || options?.height) {
      transformer = transformer.resize(
        options.width || null,
        options.height || null,
        {
          fit: 'cover',
          position: 'center'
        }
      );
    }
    
    // Set format and quality
    const format = options?.format || 'jpeg';
    const quality = options?.quality || 80;
    
    transformer = transformer.toFormat(format, { quality });
    
    await transformer.toFile(outputPath);
    
    return {
      success: true,
      path: outputPath,
      size: fs.statSync(outputPath).size
    };
  } catch (error) {
    throw new Error(`Image processing failed: ${error}`);
  }
};

// Process multiple images
export const processMultipleImages = async (
  files: Express.Multer.File[],
  options?: {
    width?: number;
    height?: number;
    quality?: number;
    format?: 'jpeg' | 'png' | 'webp';
  }
) => {
  const processedImages = [];
  
  for (const file of files) {
    try {
      const outputPath = file.path.replace(/\.[^/.]+$/, '-processed.jpg');
      
      const result = await processImage(file.path, outputPath, options);
      
      processedImages.push({
        originalPath: file.path,
        processedPath: outputPath,
        filename: file.filename,
        processedFilename: path.basename(outputPath),
        size: result.size,
        mimetype: file.mimetype
      });
      
      // Optionally delete original file after processing
      // fs.unlinkSync(file.path);
      
    } catch (error) {
      console.error(`Error processing ${file.filename}:`, error);
    }
  }
  
  return processedImages;
};

// Cleanup function to remove old uploads
export const cleanupOldFiles = async (directory: string, maxAge: number = 7 * 24 * 60 * 60 * 1000) => {
  try {
    const files = fs.readdirSync(directory);
    const now = Date.now();
    
    for (const file of files) {
      const filePath = path.join(directory, file);
      const stats = fs.statSync(filePath);
      
      if (now - stats.mtime.getTime() > maxAge) {
        fs.unlinkSync(filePath);
        console.log(`Deleted old file: ${file}`);
      }
    }
  } catch (error) {
    console.error('Error cleaning up old files:', error);
  }
};

// Export middleware functions
export const uploadSingle = upload.single('image');
export const uploadMultiple = upload.array('images', 10);

// Get file info
export const getFileInfo = (filePath: string) => {
  try {
    const stats = fs.statSync(filePath);
    return {
      size: stats.size,
      created: stats.birthtime,
      modified: stats.mtime,
      exists: true
    };
  } catch {
    return { exists: false };
  }
};