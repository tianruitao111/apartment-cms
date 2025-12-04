import express from 'express';
import { 
  getContracts as getAllContracts, 
  getContractDetail as getContract, 
  createContract, 
  renewContract as updateContract, 
  terminateContract as deleteContract, 
  signContract as updateContractStatus 
} from '../controllers/contractController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validationMiddleware';
import { contractSchemas } from '../utils/validationSchemas';

const router = express.Router();

/**
 * @swagger
 * /api/v1/contracts:
 *   get:
 *     summary: Get all contracts
 *     tags: [Contracts]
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
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, SIGNING, ACTIVE, REJECTED, EXPIRED]
 *         description: Filter by contract status
 *       - in: query
 *         name: propertyId
 *         schema:
 *           type: string
 *         description: Filter by property ID
 *     responses:
 *       200:
 *         description: Contracts retrieved successfully
 */
router.get('/', authenticate, getAllContracts);

/**
 * @swagger
 * /api/v1/contracts/{id}:
 *   get:
 *     summary: Get contract by ID
 *     tags: [Contracts]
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
 *         description: Contract retrieved successfully
 *       404:
 *         description: Contract not found
 */
router.get('/:id', authenticate, getContract);

/**
 * @swagger
 * /api/v1/contracts:
 *   post:
 *     summary: Create new contract
 *     tags: [Contracts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - propertyId
 *               - tenantId
 *               - startDate
 *               - endDate
 *               - rent
 *               - deposit
 *             properties:
 *               propertyId:
 *                 type: string
 *               tenantId:
 *                 type: string
 *               startDate:
 *                 type: string
 *                 format: date-time
 *               endDate:
 *                 type: string
 *                 format: date-time
 *               rent:
 *                 type: number
 *               deposit:
 *                 type: number
 *               paymentMethod:
 *                 type: string
 *                 default: monthly
 *               tenantName:
 *                 type: string
 *               propertyName:
 *                 type: string
 *     responses:
 *       201:
 *         description: Contract created successfully
 *       400:
 *         description: Validation error
 */
router.post('/', authenticate, authorize('ADMIN', 'OPERATION'), validate(contractSchemas.create), createContract);

/**
 * @swagger
 * /api/v1/contracts/{id}/renew:
 *   put:
 *     summary: Renew contract
 *     tags: [Contracts]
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
 *             required:
 *               - newEndDate
 *             properties:
 *               newEndDate:
 *                 type: string
 *                 format: date-time
 *               newMonthlyRent:
 *                 type: number
 *     responses:
 *       200:
 *         description: Contract renewed successfully
 *       404:
 *         description: Contract not found
 */
router.put('/:id/renew', authenticate, authorize('ADMIN', 'OPERATION'), validate(contractSchemas.renew), updateContract);

/**
 * @swagger
 * /api/v1/contracts/{id}/terminate:
 *   put:
 *     summary: Terminate contract
 *     tags: [Contracts]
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
 *             required:
 *               - reason
 *             properties:
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Contract terminated successfully
 *       404:
 *         description: Contract not found
 */
router.put('/:id/terminate', authenticate, authorize('ADMIN'), validate(contractSchemas.terminate), deleteContract);

/**
 * @swagger
 * /api/v1/contracts/{id}/sign:
 *   post:
 *     summary: Sign contract
 *     tags: [Contracts]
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
 *             required:
 *               - signerType
 *               - signerName
 *               - signerIdCard
 *             properties:
 *               signerType:
 *                 type: string
 *                 enum: [landlord, tenant]
 *               signerName:
 *                 type: string
 *               signerIdCard:
 *                 type: string
 *     responses:
 *       200:
 *         description: Contract signed successfully
 *       404:
 *         description: Contract not found
 */
router.post('/:id/sign', authenticate, authorize('ADMIN', 'OPERATION'), validate(contractSchemas.sign), updateContractStatus);

export default router;