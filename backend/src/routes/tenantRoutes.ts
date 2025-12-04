import express from 'express';
import { 
  getTenants, 
  getTenant, 
  createTenant, 
  updateTenant, 
  deleteTenant 
} from '../controllers/tenantController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '@/middleware/validationMiddleware';
import { tenantSchemas } from '@/utils/validationSchemas';

const router = express.Router();

/**
 * @swagger
 * /api/v1/tenants:
 *   get:
 *     summary: Get all tenants
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: propertyId
 *         schema:
 *           type: string
 *         description: Filter by property ID
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [ACTIVE, PENDING, EXPIRED]
 *         description: Filter by contract status
 *     responses:
 *       200:
 *         description: Tenants retrieved successfully
 */
router.get('/', authenticate, getTenants);

/**
 * @swagger
 * /api/v1/tenants/{id}:
 *   get:
 *     summary: Get tenant by ID
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Tenant retrieved successfully
 *       404:
 *         description: Tenant not found
 */
router.get('/:id', authenticate, getTenant);

/**
 * @swagger
 * /api/v1/tenants:
 *   post:
 *     summary: Create new tenant
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - phone
 *               - idCard
 *               - propertyId
 *               - entryDate
 *             properties:
 *               name:
 *                 type: string
 *               phone:
 *                 type: string
 *               idCard:
 *                 type: string
 *               propertyId:
 *                 type: string
 *               entryDate:
 *                 type: string
 *                 format: date-time
 *               emergencyContact:
 *                 type: string
 *               emergencyPhone:
 *                 type: string
 *               source:
 *                 type: string
 *                 enum: [SELF, CHANNEL]
 *               channelId:
 *                 type: string
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Tenant created successfully
 *       400:
 *         description: Validation error
 */
router.post('/', authenticate, authorize('ADMIN', 'OPERATION'), validate(tenantSchemas.create), createTenant);

/**
 * @swagger
 * /api/v1/tenants/{id}:
 *   put:
 *     summary: Update tenant
 *     tags: [Tenants]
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
 *               name:
 *                 type: string
 *               phone:
 *                 type: string
 *               emergencyContact:
 *                 type: string
 *               emergencyPhone:
 *                 type: string
 *               exitDate:
 *                 type: string
 *                 format: date-time
 *               contractStatus:
 *                 type: string
 *                 enum: [ACTIVE, PENDING, EXPIRED]
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Tenant updated successfully
 *       404:
 *         description: Tenant not found
 */
router.put('/:id', authenticate, authorize('ADMIN', 'OPERATION'), validate(tenantSchemas.update), updateTenant);

/**
 * @swagger
 * /api/v1/tenants/{id}:
 *   delete:
 *     summary: Delete tenant
 *     tags: [Tenants]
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
 *         description: Tenant deleted successfully
 *       404:
 *         description: Tenant not found
 *       403:
 *         description: Cannot delete tenant with active contracts
 */
router.delete('/:id', authenticate, authorize('ADMIN'), deleteTenant);

export default router;