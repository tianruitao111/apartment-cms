import express from 'express';
import { subscriptionController } from '../controllers/subscriptionController';
import { authenticateToken } from '../middleware/simpleAuth';
import { validate } from '../middleware/validationMiddleware';
import { authSchemas } from '../utils/validationSchemas';

const router = express.Router();

/**
 * @swagger
 * /api/v1/subscription/packages:
 *   get:
 *     summary: Get all available packages
 *     tags: [Subscription]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of available packages
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       plan:
 *                         type: string
 *                       name:
 *                         type: string
 *                       price:
 *                         type: number
 *                       propertyLimit:
 *                         type: number
 *                       features:
 *                         type: array
 *                         items:
 *                           type: string
 */
router.get('/packages', authenticateToken, subscriptionController.getAllPackages);

/**
 * @swagger
 * /api/v1/subscription/package/{plan}:
 *   get:
 *     summary: Get package details
 *     tags: [Subscription]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: plan
 *         required: true
 *         schema:
 *           type: string
 *         description: Package plan name
 *     responses:
 *       200:
 *         description: Package details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                     price:
 *                       type: number
 *                     propertyLimit:
 *                       type: number
 *                     features:
 *                       type: array
 *                       items:
 *                         type: string
 */
router.get('/package/:plan', authenticateToken, subscriptionController.getPackageDetails);

/**
 * @swagger
 * /api/v1/subscription/current:
 *   get:
 *     summary: Get current package for merchant
 *     tags: [Subscription]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current package information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     merchant:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                         name:
 *                           type: string
 *                         plan:
 *                           type: string
 *                         propertyCount:
 *                           type: number
 *                         propertyLimit:
 *                           type: number
 *                         expiryDate:
 *                           type: string
 *                         status:
 *                           type: string
 *                     packageDetails:
 *                       type: object
 *                       properties:
 *                         name:
 *                           type: string
 *                         price:
 *                           type: number
 *                         propertyLimit:
 *                           type: number
 *                         features:
 *                           type: array
 *                           items:
 *                             type: string
 */
router.get('/current', authenticateToken, subscriptionController.getCurrentPackage);

/**
 * @swagger
 * /api/v1/subscription/change:
 *   post:
 *     summary: Change package
 *     tags: [Subscription]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - newPlan
 *               - paymentMethod
 *             properties:
 *               newPlan:
 *                 type: string
 *                 description: New package plan name
 *               paymentMethod:
 *                 type: string
 *                 description: Payment method
 *                 enum: [wechat, alipay, bank_transfer]
 *     responses:
 *       200:
 *         description: Package changed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     merchant:
 *                       type: object
 *                     priceDifference:
 *                       type: number
 *                     paymentMethod:
 *                       type: string
 */
router.post('/change', authenticateToken, subscriptionController.changePackage);

/**
 * @swagger
 * /api/v1/subscription/extend:
 *   post:
 *     summary: Extend package expiry date
 *     tags: [Subscription]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - months
 *               - paymentMethod
 *             properties:
 *               months:
 *                 type: number
 *                 description: Number of months to extend
 *               paymentMethod:
 *                 type: string
 *                 description: Payment method
 *                 enum: [wechat, alipay, bank_transfer]
 *     responses:
 *       200:
 *         description: Package extended successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     merchant:
 *                       type: object
 *                     totalPrice:
 *                       type: number
 *                     months:
 *                       type: number
 *                     paymentMethod:
 *                       type: string
 */
router.post('/extend', authenticateToken, subscriptionController.extendPackage);

export default router;
