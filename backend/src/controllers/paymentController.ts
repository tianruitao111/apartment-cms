import { Request, Response } from 'express';
import { OperationalError } from '../middleware/errorHandler';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * 支付管理控制器
 */
export const paymentController = {
  /**
   * 创建支付订单
   */
  createPaymentOrder: async (req: Request, res: Response) => {
    try {
      const { merchantId } = req.user;
      const { amount, paymentMethod, orderType, description } = req.body;

      // 验证参数
      if (!amount || !paymentMethod || !orderType) {
        throw new OperationalError(400, '缺少必要参数');
      }

      // 验证支付方式
      const validPaymentMethods = ['wechat', 'alipay', 'bank_transfer'];
      if (!validPaymentMethods.includes(paymentMethod)) {
        throw new OperationalError(400, '无效的支付方式');
      }

      // 生成订单号
      const orderNo = `ORD${Date.now()}${Math.floor(Math.random() * 10000)}`;

      // 创建支付订单（模拟，实际应调用支付网关API）
      const paymentOrder = {
        orderNo,
        amount,
        paymentMethod,
        orderType,
        description,
        status: 'pending',
        createdAt: new Date(),
      };

      // 实际项目中，这里应该调用微信支付或支付宝的API生成支付链接
      let paymentUrl = '';
      if (paymentMethod === 'wechat') {
        // 模拟微信支付链接生成
        paymentUrl = `https://pay.weixin.qq.com/mmpay/${orderNo}`;
      } else if (paymentMethod === 'alipay') {
        // 模拟支付宝支付链接生成
        paymentUrl = `https://openapi.alipay.com/gateway.do?orderNo=${orderNo}`;
      }

      // 保存支付订单到数据库（实际应创建PaymentOrder表）
      // await prisma.paymentOrder.create({
      //   data: {
      //     merchantId,
      //     orderNo,
      //     amount,
      //     paymentMethod: paymentMethod as any,
      //     orderType,
      //     description,
      //     status: 'pending',
      //     paymentUrl,
      //   },
      // });

      res.json({
        success: true,
        message: '支付订单创建成功',
        data: {
          orderNo,
          amount,
          paymentMethod,
          paymentUrl,
          status: 'pending',
        },
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      } else {
        console.error('创建支付订单错误:', error);
        res.status(500).json({
          success: false,
          message: '服务器内部错误',
        });
      }
    }
  },

  /**
   * 处理支付回调
   */
  handlePaymentCallback: async (req: Request, res: Response) => {
    try {
      const { orderNo, transactionId, status, paymentMethod } = req.body;

      // 验证回调参数
      if (!orderNo || !transactionId || !status) {
        throw new OperationalError(400, '回调参数不完整');
      }

      // 验证支付方式
      const validPaymentMethods = ['wechat', 'alipay', 'bank_transfer'];
      if (!validPaymentMethods.includes(paymentMethod)) {
        throw new OperationalError(400, '无效的支付方式');
      }

      // 验证回调签名（实际项目中应该验证微信或支付宝的回调签名）
      // 这里简化处理，直接假设回调是合法的

      // 更新支付订单状态
      // await prisma.paymentOrder.update({
      //   where: { orderNo },
      //   data: {
      //     status: status === 'success' ? 'paid' : 'failed',
      //     transactionId,
      //     paidAt: status === 'success' ? new Date() : undefined,
      //   },
      // });

      // 如果支付成功，更新商户套餐或账单状态
      if (status === 'success') {
        // 根据订单类型处理不同的业务逻辑
        // 例如：如果是套餐升级，更新商户套餐信息
        // 如果是账单支付，更新账单状态
      }

      // 返回支付网关要求的响应格式
      if (paymentMethod === 'wechat') {
        // 微信支付要求返回XML格式
        res.set('Content-Type', 'application/xml');
        res.send('<xml><return_code><![CDATA[SUCCESS]]></return_code><return_msg><![CDATA[OK]]></return_msg></xml>');
      } else if (paymentMethod === 'alipay') {
        // 支付宝要求返回success字符串
        res.send('success');
      } else {
        res.json({ success: true, message: '回调处理成功' });
      }
    } catch (error) {
      if (error instanceof OperationalError) {
        console.error('支付回调错误:', error);
        // 无论如何，都要返回支付网关要求的响应格式，避免重复回调
        res.json({ success: true, message: '回调处理成功' });
      } else {
        console.error('支付回调服务器错误:', error);
        res.json({ success: true, message: '回调处理成功' });
      }
    }
  },

  /**
   * 查询支付记录
   */
  getPaymentHistory: async (req: Request, res: Response) => {
    try {
      const { merchantId } = req.user;
      const { page = 1, pageSize = 10, status } = req.query;

      // 构建查询条件
      const where: any = {
        merchantId,
      };

      if (status) {
        where.status = status;
      }

      // 模拟支付记录数据，实际应从数据库查询
      const mockPaymentHistory = [
        {
          id: '1',
          orderNo: 'ORD1234567890',
          amount: 99,
          paymentMethod: 'wechat',
          orderType: 'subscription',
          description: '基础版套餐续费',
          status: 'paid',
          createdAt: new Date('2024-01-01T10:00:00Z'),
          paidAt: new Date('2024-01-01T10:05:00Z'),
        },
        {
          id: '2',
          orderNo: 'ORD0987654321',
          amount: 199,
          paymentMethod: 'alipay',
          orderType: 'subscription',
          description: '专业版套餐升级',
          status: 'paid',
          createdAt: new Date('2024-02-01T14:30:00Z'),
          paidAt: new Date('2024-02-01T14:35:00Z'),
        },
      ];

      // 过滤状态
      const filteredHistory = status 
        ? mockPaymentHistory.filter(item => item.status === status)
        : mockPaymentHistory;

      // 分页处理
      const startIndex = (Number(page) - 1) * Number(pageSize);
      const endIndex = startIndex + Number(pageSize);
      const paginatedHistory = filteredHistory.slice(startIndex, endIndex);

      res.json({
        success: true,
        data: {
          list: paginatedHistory,
          total: filteredHistory.length,
          page: Number(page),
          pageSize: Number(pageSize),
        },
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      } else {
        console.error('查询支付记录错误:', error);
        res.status(500).json({
          success: false,
          message: '服务器内部错误',
        });
      }
    }
  },

  /**
   * 处理自动续费
   */
  handleAutoRenewal: async (req: Request, res: Response) => {
    try {
      // 这里应该是一个定时任务调用的接口，用于处理商户套餐的自动续费
      // 实际项目中，应该使用定时任务框架（如node-cron）定期调用此接口

      // 1. 查询即将到期的商户
      // 2. 检查商户是否开通了自动续费
      // 3. 调用支付网关进行自动扣费
      // 4. 更新商户套餐有效期
      // 5. 发送续费成功或失败通知

      // 模拟处理结果
      const result = {
        processedCount: 10,
        successCount: 8,
        failedCount: 2,
        failedMerchants: [
          { merchantId: 'merchant1', reason: '余额不足' },
          { merchantId: 'merchant2', reason: '支付方式失效' },
        ],
      };

      res.json({
        success: true,
        message: '自动续费处理完成',
        data: result,
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      } else {
        console.error('处理自动续费错误:', error);
        res.status(500).json({
          success: false,
          message: '服务器内部错误',
        });
      }
    }
  },

  /**
   * 获取支付订单详情
   */
  getPaymentOrderDetail: async (req: Request, res: Response) => {
    try {
      const { orderNo } = req.params;

      // 模拟支付订单详情，实际应从数据库查询
      const mockOrderDetail = {
        id: '1',
        orderNo: orderNo,
        amount: 99,
        paymentMethod: 'wechat',
        orderType: 'subscription',
        description: '基础版套餐续费',
        status: 'paid',
        createdAt: new Date('2024-01-01T10:00:00Z'),
        paidAt: new Date('2024-01-01T10:05:00Z'),
        transactionId: 'TRX1234567890',
      };

      res.json({
        success: true,
        data: mockOrderDetail,
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      } else {
        console.error('获取支付订单详情错误:', error);
        res.status(500).json({
          success: false,
          message: '服务器内部错误',
        });
      }
    }
  },

  /**
   * 取消支付订单
   */
  cancelPaymentOrder: async (req: Request, res: Response) => {
    try {
      const { orderNo } = req.params;

      // 验证订单是否存在
      // const order = await prisma.paymentOrder.findUnique({
      //   where: { orderNo },
      // });
      
      // if (!order) {
      //   throw new OperationalError(404, '订单不存在');
      // }

      // 验证订单状态
      // if (order.status !== 'pending') {
      //   throw new OperationalError(400, '只有待支付的订单才能取消');
      // }

      // 更新订单状态为取消
      // await prisma.paymentOrder.update({
      //   where: { orderNo },
      //   data: {
      //     status: 'cancelled',
      //   },
      // });

      res.json({
        success: true,
        message: '订单取消成功',
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      } else {
        console.error('取消支付订单错误:', error);
        res.status(500).json({
          success: false,
          message: '服务器内部错误',
        });
      }
    }
  },
};
