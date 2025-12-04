import express from 'express';
import { 
  getAllBills, 
  getBill, 
  createBill, 
  updateBill, 
  deleteBill,
  getAllTransactions,
  getFinancialReport,
  createTransaction,
  getFinancialSummary,
  generateBills,
  generateUtilityBill
} from '../controllers/financeController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validationMiddleware';
import { billSchemas } from '../utils/validationSchemas';

const router = express.Router();

/**
 * @swagger
 * /api/v1/finance/bills:
 *   get:
 *     summary: Get all bills
 *     tags: [Finance]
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
 *           enum: [PAID, UNPAID, OVERDUE]
 *         description: Filter by bill status
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [RENT, UTILITY, REPAIR, DEPOSIT, COMMISSION, LATE_FEE]
 *         description: Filter by bill type
 *       - in: query
 *         name: propertyId
 *         schema:
 *           type: string
 *         description: Filter by property ID
 *     responses:
 *       200:
 *         description: Bills retrieved successfully
 */
router.get('/bills', authenticate, getAllBills);

/**
 * @swagger
 * /api/v1/finance/bills/{id}:
 *   get:
 *     summary: Get bill by ID
 *     tags: [Finance]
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
 *         description: Bill retrieved successfully
 *       404:
 *         description: Bill not found
 */
router.get('/bills/:id', authenticate, getBill);

/**
 * @swagger
 * /api/v1/finance/bills:
 *   post:
 *     summary: Create new bill
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - contractId
 *               - amount
 *               - type
 *               - dueDate
 *             properties:
 *               contractId:
 *                 type: string
 *               propertyId:
 *                 type: string
 *               tenantName:
 *                 type: string
 *               propertyUnit:
 *                 type: string
 *               amount:
 *                 type: number
 *               type:
 *                 type: string
 *                 enum: [RENT, UTILITY, REPAIR, DEPOSIT, COMMISSION, LATE_FEE]
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Bill created successfully
 *       400:
 *         description: Validation error
 */
router.post('/bills', authenticate, authorize('ADMIN', 'FINANCE'), validate(billSchemas.create), createBill);

/**
 * @swagger
 * /api/v1/finance/bills/{id}:
 *   put:
 *     summary: Update bill
 *     tags: [Finance]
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
 *               amount:
 *                 type: number
 *               status:
 *                 type: string
 *                 enum: [PAID, UNPAID, OVERDUE]
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *               lateFeeAmount:
 *                 type: number
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Bill updated successfully
 *       404:
 *         description: Bill not found
 */
router.put('/bills/:id', authenticate, authorize('ADMIN', 'FINANCE'), updateBill);

/**
 * @swagger
 * /api/v1/finance/bills/{id}:
 *   delete:
 *     summary: Delete bill
 *     tags: [Finance]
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
 *         description: Bill deleted successfully
 *       404:
 *         description: Bill not found
 *       403:
 *         description: Cannot delete paid bill
 */
router.delete('/bills/:id', authenticate, authorize('ADMIN', 'FINANCE'), deleteBill);

/**
 * @swagger
 * /api/v1/finance/transactions:
 *   get:
 *     summary: Get all transactions
 *     tags: [Finance]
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
 *         name: method
 *         schema:
 *           type: string
 *           enum: [WECHAT, ALIPAY, BANK_TRANSFER, CASH]
 *         description: Filter by payment method
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [SUCCESS, FAILED, PENDING]
 *         description: Filter by transaction status
 *     responses:
 *       200:
 *         description: Transactions retrieved successfully
 */
router.get('/transactions', authenticate, getAllTransactions);

/**
 * @swagger
 * /api/v1/finance/stats:
 *   get:
 *     summary: Get financial statistics
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for statistics
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for statistics
 *     responses:
 *       200:
 *         description: Financial statistics retrieved successfully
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
 *                     totalRevenue:
 *                       type: number
 *                     totalExpenses:
 *                       type: number
 *                     netIncome:
 *                       type: number
 *                     occupancyRate:
 *                       type: number
 *                     monthlyRevenue:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           month:
 *                             type: string
 *                           revenue:
 *                             type: number
 */
router.get('/stats', authenticate, getFinancialSummary);

/**
 * @swagger
 * /api/v1/finance/record-payment:
 *   post:
 *     summary: Record payment for a bill
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - billId
 *               - amount
 *               - method
 *               - payerName
 *             properties:
 *               billId:
 *                 type: string
 *               amount:
 *                 type: number
 *               method:
 *                 type: string
 *                 enum: [WECHAT, ALIPAY, BANK_TRANSFER, CASH]
 *               payerName:
 *                 type: string
 *               txnId:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Payment recorded successfully
 *       400:
 *         description: Validation error
 */
router.post('/record-payment', authenticate, authorize('ADMIN', 'FINANCE'), createTransaction);

/**
 * @swagger
 * /api/v1/finance/generate-bills: 
 *   post:
 *     summary: Generate bills automatically
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Bills generated successfully
 *       500:
 *         description: Internal server error
 */
router.post('/generate-bills', authenticate, authorize('ADMIN', 'FINANCE'), generateBills);

/**
 * @swagger
 * /api/v1/finance/generate-utility-bill:
 *   post:
 *     summary: Generate utility bill
 *     tags: [Finance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - contractId
 *               - amount
 *               - utilityType
 *               - period
 *               - dueDate
 *             properties:
 *               contractId:
 *                 type: string
 *               amount:
 *                 type: number
 *               utilityType:
 *                 type: string
 *                 enum: [Water, Electricity, Gas]
 *               period:
 *                 type: string
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: Utility bill generated successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Contract not found
 */
router.post('/generate-utility-bill', authenticate, authorize('ADMIN', 'FINANCE'), generateUtilityBill);

export default router;