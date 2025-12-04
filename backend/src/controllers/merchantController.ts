import { Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { OperationalError } from '../middleware/errorHandler';

// Get all merchants with pagination and filtering
export const getMerchants = async (req: Request, res: Response, next: NextFunction) => {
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
    const [merchants, total] = await Promise.all([
      prisma.merchant.findMany({
        where,
        select: {
          id: true,
          name: true,
          plan: true,
          status: true,
          propertyCount: true,
          propertyLimit: true,
          expiryDate: true,
          createdAt: true,
          updatedAt: true
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.merchant.count({ where })
    ]);

    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      data: {
        merchants,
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

// Get single merchant by ID
export const getMerchant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const merchant = await prisma.merchant.findUnique({
      where: { id },
      include: {
        employees: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            role: true,
            status: true
          },
          orderBy: { createdAt: 'desc' }
        },
        properties: {
          select: {
            id: true,
            community: true,
            unitNumber: true,
            status: true
          },
          orderBy: { createdAt: 'desc' },
          take: 5
        }
      }
    });

    if (!merchant) {
      throw new OperationalError(404, 'Merchant not found');
    }

    res.status(200).json({
      success: true,
      data: {
        merchant
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Create merchant
export const createMerchant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const merchantData = req.body;

    // Validate required fields
    if (!merchantData.name || !merchantData.plan || !merchantData.expiryDate) {
      throw new OperationalError(400, 'Required fields: name, plan, expiryDate');
    }

    // Check if merchant with same name exists
    const existingMerchant = await prisma.merchant.findFirst({
      where: {
        name: merchantData.name
      }
    });

    if (existingMerchant) {
      throw new OperationalError(400, 'Merchant with this name already exists');
    }

    // Create merchant
    const merchant = await prisma.merchant.create({
      data: {
        ...merchantData,
        propertyCount: 0
      },
      include: {
        employees: true
      }
    });

    res.status(201).json({
      status: 'success',
      message: 'Merchant created successfully',
      data: {
        merchant
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Update merchant
export const updateMerchant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Check if merchant exists
    const existingMerchant = await prisma.merchant.findUnique({
      where: { id }
    });

    if (!existingMerchant) {
      throw new OperationalError(404, 'Merchant not found');
    }

    // If updating name, check for duplicates
    if (updateData.name && updateData.name !== existingMerchant.name) {
      const duplicateMerchant = await prisma.merchant.findFirst({
        where: {
          id: { not: id },
          name: updateData.name
        }
      });

      if (duplicateMerchant) {
        throw new OperationalError(400, 'Merchant with this name already exists');
      }
    }

    const merchant = await prisma.merchant.update({
      where: { id },
      data: updateData,
      include: {
        employees: true
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'Merchant updated successfully',
      data: {
        merchant
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Delete merchant
export const deleteMerchant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    // Check if merchant exists
    const merchant = await prisma.merchant.findUnique({
      where: { id },
      include: {
        employees: true,
        properties: true
      }
    });

    if (!merchant) {
      throw new OperationalError(404, 'Merchant not found');
    }

    // Check if merchant has active employees or properties
    if (merchant.employees.length > 0 || merchant.properties.length > 0) {
      throw new OperationalError(400, 'Cannot delete merchant with active employees or properties');
    }

    // Delete merchant (this will cascade delete related records due to Prisma relations)
    await prisma.merchant.delete({
      where: { id }
    });

    res.status(204).send();
  } catch (err: any) {
    next(err);
  }
};

// Update merchant status
export const updateMerchantStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    const validStatuses = ['pending', 'active', 'suspended', 'inactive'];
    if (!status || !validStatuses.includes(status)) {
      throw new OperationalError(400, `Invalid status. Valid statuses: ${validStatuses.join(', ')}`);
    }

    // Check if merchant exists
    const merchant = await prisma.merchant.findUnique({
      where: { id }
    });

    if (!merchant) {
      throw new OperationalError(404, 'Merchant not found');
    }

    // Update status
    const updatedMerchant = await prisma.merchant.update({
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
      message: 'Merchant status updated successfully',
      data: {
        merchant: updatedMerchant
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Get merchant statistics
export const getMerchantStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    // Check if merchant exists
    const merchant = await prisma.merchant.findUnique({
      where: { id },
      include: {
        properties: true,
        employees: true,
        channels: true
      }
    });

    if (!merchant) {
      throw new OperationalError(404, 'Merchant not found');
    }

    // Calculate statistics
    const stats = {
      totalProperties: merchant.properties.length,
      totalEmployees: merchant.employees.length,
      totalChannels: merchant.channels.length,
      activeProperties: merchant.properties.filter(p => p.status === 'ACTIVE').length,
      vacantProperties: merchant.properties.filter(p => p.status === 'VACANT').length,
      activeEmployees: merchant.employees.filter(e => e.status === 'ACTIVE').length,
      propertyUtilization: merchant.properties.length > 0 
        ? Math.round((merchant.properties.filter(p => p.status === 'ACTIVE').length / merchant.properties.length) * 100) 
        : 0
    };

    res.status(200).json({
      success: true,
      data: {
        stats
      }
    });
  } catch (err: any) {
    next(err);
  }
};