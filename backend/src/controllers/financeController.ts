import { Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { OperationalError } from '../middleware/errorHandler';
import { BillGenerationService } from '../services/billGenerationService';

// Get all bills
export const getAllBills = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const bills = await prisma.bill.findMany({
      include: {
        transactions: true
      }
    });

    res.status(200).json({
      success: true,
      results: bills.length,
      data: {
        bills
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Get single bill
export const getBill = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const bill = await prisma.bill.findUnique({
      where: { id },
      include: {
        transactions: true
      }
    });

    if (!bill) {
      throw new OperationalError(404, 'Bill not found');
    }

    res.status(200).json({
      success: true,
      data: {
        bill
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Create bill
export const createBill = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const billData = req.body;

    // Validate required fields
    if (!billData.tenantId || !billData.propertyId || !billData.amount || !billData.type || !billData.dueDate) {
      throw new OperationalError(400, 'Required fields: tenantId, propertyId, amount, type, dueDate');
    }

    const bill = await prisma.bill.create({
      data: billData
    });

    res.status(201).json({
      success: true,
      message: 'Bill created successfully',
      data: {
        bill
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Update bill
export const updateBill = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const bill = await prisma.bill.update({
      where: { id },
      data: updateData
    });

    if (!bill) {
      throw new OperationalError(404, 'Bill not found');
    }

    res.status(200).json({
      success: true,
      message: 'Bill updated successfully',
      data: {
        bill
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Delete bill
export const deleteBill = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    // Check if bill exists
    const bill = await prisma.bill.findUnique({
      where: { id }
    });

    if (!bill) {
      throw new OperationalError(404, 'Bill not found');
    }

    // Delete bill (this will cascade delete related records due to Prisma relations)
    await prisma.bill.delete({
      where: { id }
    });

    res.status(200).json({
      success: true,
      message: 'Bill deleted successfully'
    });
  } catch (err: any) {
    next(err);
  }
};

// Get all transactions
export const getAllTransactions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const transactions = await prisma.transaction.findMany();

    res.status(200).json({
      success: true,
      results: transactions.length,
      data: {
        transactions
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Get single transaction
export const getTransaction = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const transaction = await prisma.transaction.findUnique({
      where: { id }
    });

    if (!transaction) {
      throw new OperationalError(404, 'Transaction not found');
    }

    res.status(200).json({
      success: true,
      data: {
        transaction
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Create transaction
export const createTransaction = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const transactionData = req.body;

    // Validate required fields
    if (!transactionData.billId || !transactionData.amount || !transactionData.method || !transactionData.status || !transactionData.paidAt || !transactionData.payerName) {
      throw new OperationalError(400, 'Required fields: billId, amount, method, status, paidAt, payerName');
    }

    const transaction = await prisma.transaction.create({
      data: transactionData
    });

    // Update bill status if transaction is successful
    if (transaction.status === 'success') {
      await prisma.bill.update({
        where: { id: transaction.billId },
        data: { status: 'paid' }
      });
    }

    res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: {
        transaction
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Get financial report
export const getFinancialReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { startDate, endDate } = req.query;

    // Validate date parameters
    if (!startDate || !endDate) {
      throw new OperationalError(400, 'Required query parameters: startDate, endDate');
    }

    // Get all bills within the date range
    const bills = await prisma.bill.findMany({
      where: {
        dueDate: {
          gte: new Date(startDate as string),
          lte: new Date(endDate as string)
        }
      },
      include: {
        transactions: true
      }
    });

    // Calculate financial metrics
    const totalIncome = bills
      .filter((bill: any) => bill.status === 'paid')
      .reduce((sum: number, bill: any) => sum + bill.amount, 0);

    const totalExpense = 0; // TODO: Add expense calculation when expense bills are implemented

    const totalPending = bills
      .filter((bill: any) => bill.status === 'unpaid' || bill.status === 'overdue')
      .reduce((sum: number, bill: any) => sum + bill.amount, 0);

    const totalOverdue = bills
      .filter((bill: any) => bill.status === 'overdue')
      .reduce((sum: number, bill: any) => sum + bill.amount, 0);

    // Get transaction count by method
    const transactionCountByMethod = bills
      .flatMap((bill: any) => bill.transactions)
      .reduce((acc: Record<string, number>, transaction: any) => {
        acc[transaction.method] = (acc[transaction.method] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

    // Get bill count by type
    const billCountByType = bills.reduce((acc: Record<string, number>, bill: any) => {
      acc[bill.type] = (acc[bill.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Get bill count by status
    const billCountByStatus = bills.reduce((acc: Record<string, number>, bill: any) => {
      acc[bill.status] = (acc[bill.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Prepare report data
    const report = {
      period: {
        startDate: startDate as string,
        endDate: endDate as string
      },
      summary: {
        totalIncome,
        totalExpense,
        netIncome: totalIncome - totalExpense,
        totalPending,
        totalOverdue
      },
      breakdown: {
        transactionCountByMethod,
        billCountByType,
        billCountByStatus
      },
      details: {
        bills: bills.length,
        transactions: bills.flatMap((bill: any) => bill.transactions).length
      }
    };

    res.status(200).json({
      success: true,
      data: {
        report
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Get financial summary
export const getFinancialSummary = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Get all bills
    const bills = await prisma.bill.findMany({
      include: {
        transactions: true
      }
    });

    // Calculate summary metrics
    const totalIncome = bills
      .filter((bill: any) => bill.status === 'paid')
      .reduce((sum: number, bill: any) => sum + bill.amount, 0);

    const totalExpense = 0; // TODO: Add expense calculation when expense bills are implemented

    const totalPending = bills
      .filter((bill: any) => bill.status === 'unpaid' || bill.status === 'overdue')
      .reduce((sum: number, bill: any) => sum + bill.amount, 0);

    const totalOverdue = bills
      .filter((bill: any) => bill.status === 'overdue')
      .reduce((sum: number, bill: any) => sum + bill.amount, 0);

    // Prepare summary data
    const summary = {
      totalIncome,
      totalExpense,
      netIncome: totalIncome - totalExpense,
      totalPending,
      totalOverdue
    };

    res.status(200).json({
      success: true,
      data: {
        summary
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Generate bills automatically
export const generateBills = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const billGenerationService = new BillGenerationService();
    
    // 运行所有账单生成任务
    const result = await billGenerationService.runAllBillingTasks();
    
    res.status(200).json({
      success: true,
      data: result,
      message: `成功生成 ${result.rentBills} 份租金账单，${result.lateFees} 份滞纳金账单，更新了 ${result.statusUpdates} 份账单状态`
    });
  } catch (err: any) {
    next(err);
  }
};

// Generate utility bill
export const generateUtilityBill = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const billGenerationService = new BillGenerationService();
    const { contractId, amount, utilityType, period, dueDate } = req.body;
    
    // 获取合同信息
    const contract = await prisma.contract.findUnique({
      where: { id: contractId },
      include: {
        tenant: true,
        property: true
      }
    });
    
    if (!contract) {
      throw new OperationalError(404, '合同不存在');
    }
    
    // 生成水电账单
    await billGenerationService.generateUtilityBill({
      contractId: contract.id,
      tenantId: contract.tenantId,
      propertyId: contract.propertyId,
      tenantName: contract.tenantName,
      propertyUnit: contract.propertyName,
      amount,
      utilityType: utilityType as 'Water' | 'Electricity' | 'Gas',
      period,
      dueDate: new Date(dueDate)
    });
    
    res.status(201).json({
      success: true,
      message: '水电账单生成成功'
    });
  } catch (err: any) {
    next(err);
  }
};