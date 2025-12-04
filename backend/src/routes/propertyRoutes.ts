import express from 'express';
import { 
  getProperties, 
  getProperty, 
  createProperty, 
  updateProperty, 
  deleteProperty 
} from '../controllers/propertyController';
import { authenticate, authorize } from '@/middleware/auth';
import { validate } from '@/middleware/validationMiddleware';
import { propertySchemas } from '@/utils/validationSchemas';

const router = express.Router();

/**
 * @swagger
 * /api/v1/properties:
 *   get:
 *     summary: Get all properties
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [OCCUPIED, VACANT, MAINTENANCE, DRAFT]
 *         description: Filter by property status
 *     responses:
 *       200:
 *         description: Properties retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     properties:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Property'
 *                     pagination:
 *                       type: object
 *       401:
 *         description: Unauthorized
 */
router.get('/', authenticate, validate(propertySchemas.list, 'query'), getProperties);

/**
 * @swagger
 * /api/v1/properties/{id}:
 *   get:
 *     summary: Get property by ID
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Property ID
 *     responses:
 *       200:
 *         description: Property retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     property:
 *                       $ref: '#/components/schemas/Property'
 *       404:
 *         description: Property not found
 */
router.get('/:id', authenticate, getProperty);

/**
 * @swagger
 * /api/v1/properties:
 *   post:
 *     summary: Create new property
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - area
 *               - community
 *               - unitNumber
 *               - type
 *               - price
 *             properties:
 *               area:
 *                 type: string
 *               community:
 *                 type: string
 *               unitNumber:
 *                 type: string
 *               type:
 *                 type: string
 *               price:
 *                 type: number
 *               description:
 *                 type: string
 *               floor:
 *                 type: integer
 *               totalFloor:
 *                 type: integer
 *               orientation:
 *                 type: string
 *               buildingArea:
 *                 type: number
 *               usableArea:
 *                 type: number
 *     responses:
 *       201:
 *         description: Property created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post('/', authenticate, authorize('ADMIN', 'OPERATION'), validate(propertySchemas.create), createProperty);

/**
 * @swagger
 * /api/v1/properties/{id}:
 *   put:
 *     summary: Update property
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               area:
 *                 type: string
 *               community:
 *                 type: string
 *               unitNumber:
 *                 type: string
 *               type:
 *                 type: string
 *               price:
 *                 type: number
 *               status:
 *                 type: string
 *                 enum: [OCCUPIED, VACANT, MAINTENANCE, DRAFT]
 *     responses:
 *       200:
 *         description: Property updated successfully
 *       404:
 *         description: Property not found
 */
router.put('/:id', authenticate, authorize('ADMIN', 'OPERATION'), validate(propertySchemas.update), updateProperty);

/**
 * @swagger
 * /api/v1/properties/{id}:
 *   delete:
 *     summary: Delete property
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Property deleted successfully
 *       404:
 *         description: Property not found
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.delete('/:id', authenticate, authorize('ADMIN'), deleteProperty);

export default router;