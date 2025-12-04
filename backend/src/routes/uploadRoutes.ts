import express from 'express';
import { 
  uploadImages, 
  uploadSingleImage, 
  getFile, 
  deleteFile, 
  cleanupFiles 
} from '../controllers/uploadController';
import { authenticate, authorize } from '../middleware/auth';
import { uploadSingle, uploadMultiple } from '../utils/upload';
import path from 'path';

const router = express.Router();

// Serve uploaded files statically
router.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

/**
 * @swagger
 * /api/v1/upload/single:
 *   post:
 *     summary: Upload a single image
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *               category:
 *                 type: string
 *                 description: Category for file organization
 *               width:
 *                 type: integer
 *                 description: Resize width
 *               height:
 *                 type: integer
 *                 description: Resize height
 *               quality:
 *                 type: integer
 *                 description: Image quality (1-100)
 *               format:
 *                 type: string
 *                 enum: [jpeg, png, webp]
 *                 description: Output format
 *     responses:
 *       200:
 *         description: Image uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *       401:
 *         description: Unauthorized
 */
router.post('/single', authenticate, uploadSingle, uploadSingleImage);

/**
 * @swagger
 * /api/v1/upload/multiple:
 *   post:
 *     summary: Upload multiple images
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - images
 *             properties:
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *               category:
 *                 type: string
 *                 description: Category for file organization
 *               width:
 *                 type: integer
 *                 description: Resize width
 *               height:
 *                 type: integer
 *                 description: Resize height
 *               quality:
 *                 type: integer
 *                 description: Image quality (1-100)
 *               format:
 *                 type: string
 *                 enum: [jpeg, png, webp]
 *                 description: Output format
 *     responses:
 *       200:
 *         description: Images uploaded successfully
 *       401:
 *         description: Unauthorized
 */
router.post('/multiple', authenticate, uploadMultiple, uploadImages);

/**
 * @swagger
 * /api/v1/upload/files/{filename}:
 *   get:
 *     summary: Get file information
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: filename
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           default: general
 *     responses:
 *       200:
 *         description: File information retrieved successfully
 *       404:
 *         description: File not found
 */
router.get('/files/:filename', authenticate, getFile);

/**
 * @swagger
 * /api/v1/upload/files/{filename}:
 *   delete:
 *     summary: Delete a file
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: filename
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           default: general
 *     responses:
 *       200:
 *         description: File deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: File not found
 */
router.delete('/files/:filename', authenticate, deleteFile);

/**
 * @swagger
 * /api/v1/upload/cleanup:
 *   post:
 *     summary: Clean up old files (Admin only)
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           default: 7
 *         description: Files older than this many days will be deleted
 *     responses:
 *       200:
 *         description: Cleanup completed successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router.post('/cleanup', authenticate, authorize('ADMIN'), cleanupFiles);

export default router;