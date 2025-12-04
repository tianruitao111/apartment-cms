import express from 'express';
import { paymentController } from '../controllers/paymentController';
import { authenticateToken } from '../middleware/simpleAuth';

const router = express.Router();

/**
 * @swagger
 * /api/v1/payment/order:
 *   post:
 *     summary: Create payment order
 *     tags: [Payment]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *               - paymentMethod
 *               - orderType
 *             properties:
 *               amount:
 *                 type: number
 *                 description: Payment amount
 *               paymentMethod:
 *                 type: string
 *                 description: Payment method
 *                 enum: [wechat, alipay, bank_transfer]
 *               orderType:
 *                 type: string
 *                 description: Order type
 *               description:
 *                 type: string
 *                 description: Order description
 *     responses:
 *       200:
 *         description: Payment order created successfully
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
 *                     orderNo:
 *                       type: string
 *                     amount:
 *                       type: number
 *                     paymentMethod:
 *                       type: string
 *                     paymentUrl:
 *                       type: string
 *                     status:
 *                       type: string
 */
router.post('/order', authenticateToken, paymentController.createPaymentOrder);

/**
 * @swagger
 * /api/v1/payment/callback:
 *   post:
 *     summary: Handle payment callback
 *     tags: [Payment]
 *     description: This endpoint is called by payment gateways to notify payment status
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - orderNo
 *               - transactionId
 *               - status
 *               - paymentMethod
 *             properties:
 *               orderNo:
 *                 type: string
 *                 description: Order number
 *               transactionId:
 *                 type: string
 *                 description: Transaction ID from payment gateway
 *               status:
 *                 type: string
 *                 description: Payment status
 *                 enum: [success, failed]
 *               paymentMethod:
 *                 type: string
 *                 description: Payment method
 *                 enum: [wechat, alipay, bank_transfer]
 *     responses:
 *       200:
 *         description: Callback handled successfully
 */
router.post('/callback', paymentController.handlePaymentCallback);

/**
 * @swagger
 * /api/v1/payment/history:
 *   get:
 *     summary: Get payment history
 *     tags: [Payment]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: number
 *         description: Page number
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: number
 *         description: Number of items per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *         description: Payment status filter
 *     responses:
 *       200:
 *         description: Payment history retrieved successfully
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
 *                     list:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           orderNo:
 *                             type: string
 *                           amount:
 *                             type: number
 *                           paymentMethod:
 *                             type: string
 *                           orderType:
 *                             type: string
 *                           description:
 *                             type: string
 *                           status:
 *                             type: string
 *                           createdAt:
 *                             type: string
 *                           paidAt:
 *                             type: string
 *                     total:
 *                       type: number
 *                     page:
 *                       type: number
 *                     pageSize:
 *                       type: number
 */
router.get('/history', authenticateToken, paymentController.getPaymentHistory);

/**
 * @swagger
 * /api/v1/payment/auto-renewal:
 *   post:
 *     summary: Handle auto renewal
 *     tags: [Payment]
 *     description: This endpoint is called by scheduled task to handle auto renewal
 *     responses:
 *       200:
 *         description: Auto renewal handled successfully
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
 *                     processedCount:
 *                       type: number
 *                     successCount:
 *                       type: number
 *                     failedCount:
 *                       type: number
 *                     failedMerchants:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           merchantId:
 *                             type: string
 *                           reason:
 *                             type: string
 */
router.post('/auto-renewal', paymentController.handleAutoRenewal);

/**
 * @swagger
 * /api/v1/payment/order/{orderNo}:
 *   get:
 *     summary: Get payment order detail
 *     tags: [Payment]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderNo
 *         required: true
 *         schema:
 *           type: string
 *         description: Order number
 *     responses:
 *       200:
 *         description: Payment order detail retrieved successfully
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
 *                     id:
 *                       type: string
 *                     orderNo:
 *                       type: string
 *                     amount:
 *                       type: number
 *                     paymentMethod:
 *                       type: string
 *                     orderType:
 *                       type: string
 *                     description:
 *                       type: string
 *                     status:
 *                       type: string
 *                     createdAt:
 *                       type: string
 *                     paidAt:
 *                       type: string
 *                     transactionId:
 *                       type: string
 */
router.get('/order/:orderNo', authenticateToken, paymentController.getPaymentOrderDetail);

/**
 * @swagger
 * /api/v1/payment/order/{orderNo}/cancel:
 *   post:
 *     summary: Cancel payment order
 *     tags: [Payment]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderNo
 *         required: true
 *         schema:
 *           type: string
 *         description: Order number
 *     responses:
 *       200:
 *         description: Payment order cancelled successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 */
router.post('/order/:orderNo/cancel', authenticateToken, paymentController.cancelPaymentOrder);

export default router;
