import { Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { OperationalError } from '../middleware/errorHandler';

// Get all merchant plans with pagination and filtering
export const getMerchantPlans = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;
    const name = req.query.name as string;

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};
    if (status) where.status = status;
    if (name) where.name = { contains: name, mode: 'insensitive' };

    // Optimized query - only fetch necessary data
    const [plans, total] = await Promise.all([
      prisma.merchantPlan.findMany({
        where,
        select: {
          id: true,
          name: true,
          description: true,
          price: true,
          period: true,
          propertyLimit: true,
          tenantLimit: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              merchants: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.merchantPlan.count({ where })
    ]);

    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      data: {
        plans,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Get single merchant plan by ID
export const getMerchantPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const plan = await prisma.merchantPlan.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            merchants: true
          }
        }
      }
    });

    if (!plan) {
      throw new OperationalError(404, 'Merchant plan not found');
    }

    res.status(200).json({
      success: true,
      data: {
        plan
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Create merchant plan
export const createMerchantPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const planData = req.body;

    // Validate required fields
    if (!planData.name || !planData.price || !planData.propertyLimit || !planData.tenantLimit) {
      throw new OperationalError(400, 'Required fields: name, price, propertyLimit, tenantLimit');
    }

    // Check if plan with same name exists
    const existingPlan = await prisma.merchantPlan.findFirst({
      where: {
        name: planData.name
      }
    });

    if (existingPlan) {
      throw new OperationalError(400, 'Merchant plan with this name already exists');
    }

    // Create plan
    const plan = await prisma.merchantPlan.create({
      data: planData
    });

    res.status(201).json({
      status: 'success',
      message: 'Merchant plan created successfully',
      data: {
        plan
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Update merchant plan
export const updateMerchantPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Check if plan exists
    const existingPlan = await prisma.merchantPlan.findUnique({
      where: { id }
    });

    if (!existingPlan) {
      throw new OperationalError(404, 'Merchant plan not found');
    }

    // If updating name, check for duplicates
    if (updateData.name && updateData.name !== existingPlan.name) {
      const duplicatePlan = await prisma.merchantPlan.findFirst({
        where: {
          id: { not: id },
          name: updateData.name
        }
      });

      if (duplicatePlan) {
        throw new OperationalError(400, 'Merchant plan with this name already exists');
      }
    }

    const plan = await prisma.merchantPlan.update({
      where: { id },
      data: updateData
    });

    res.status(200).json({
      status: 'success',
      message: 'Merchant plan updated successfully',
      data: {
        plan
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Delete merchant plan
export const deleteMerchantPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    // Check if plan exists
    const plan = await prisma.merchantPlan.findUnique({
      where: { id },
      include: {
        merchants: true
      }
    });

    if (!plan) {
      throw new OperationalError(404, 'Merchant plan not found');
    }

    // Check if plan has associated merchants
    if (plan.merchants.length > 0) {
      throw new OperationalError(400, 'Cannot delete merchant plan with active merchants');
    }

    // Delete plan
    await prisma.merchantPlan.delete({
      where: { id }
    });

    res.status(204).send();
  } catch (err: any) {
    next(err);
  }
};

// Update merchant plan status
export const updateMerchantPlanStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    const validStatuses = ['active', 'inactive'];
    if (!status || !validStatuses.includes(status)) {
      throw new OperationalError(400, `Invalid status. Valid statuses: ${validStatuses.join(', ')}`);
    }

    // Check if plan exists
    const plan = await prisma.merchantPlan.findUnique({
      where: { id }
    });

    if (!plan) {
      throw new OperationalError(404, 'Merchant plan not found');
    }

    // Update status
    const updatedPlan = await prisma.merchantPlan.update({
      where: { id },
      data: { status },
      select: {
        id: true,
        name: true,
        status: true
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'Merchant plan status updated successfully',
      data: {
        plan: updatedPlan
      }
    });
  } catch (err: any) {
    next(err);
  }
};