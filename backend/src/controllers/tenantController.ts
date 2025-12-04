import { Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { OperationalError } from '../middleware/errorHandler';

// Get all tenants
export const getTenants = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;
    const propertyId = req.query.propertyId as string;
    const name = req.query.name as string;
    const phone = req.query.phone as string;
    const merchantId = req.user?.merchantId;

    if (!merchantId) {
      throw new OperationalError(401, 'Merchant not found');
    }

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {
      property: {
        merchantId
      }
    };
    
    if (status) where.contractStatus = status;
    if (propertyId) where.propertyId = propertyId;
    if (name) where.name = { contains: name, mode: 'insensitive' };
    if (phone) where.phone = { contains: phone, mode: 'insensitive' };

    // Get tenants with pagination and filtering
    const [tenants, total] = await Promise.all([
      prisma.tenant.findMany({
        where,
        include: {
          property: true,
          contracts: {
            where: {
              status: 'active'
            }
          },
          bills: {
            where: {
              status: 'unpaid'
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.tenant.count({
        where
      })
    ]);

    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      results: tenants.length,
      data: {
        tenants,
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

// Get single tenant
export const getTenant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const merchantId = req.user?.merchantId;

    if (!merchantId) {
      throw new OperationalError(401, 'Merchant not found');
    }

    const tenant = await prisma.tenant.findUnique({
      where: { id },
      include: {
        property: true,
        contracts: true,
        bills: true
      }
    });

    if (!tenant) {
      throw new OperationalError(404, 'Tenant not found');
    }

    // Check if tenant belongs to current merchant
    const property = await prisma.property.findUnique({
      where: { id: tenant.propertyId },
      select: { merchantId: true }
    });

    if (!property || property.merchantId !== merchantId) {
      throw new OperationalError(403, 'Unauthorized access to tenant');
    }

    res.status(200).json({
      success: true,
      data: {
        tenant
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Create tenant
export const createTenant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantData = req.body;
    const merchantId = req.user?.merchantId;

    if (!merchantId) {
      throw new OperationalError(401, 'Merchant not found');
    }

    // Validate required fields
    if (!tenantData.name || !tenantData.phone || !tenantData.idCard || !tenantData.propertyId || !tenantData.entryDate) {
      throw new OperationalError(400, 'Required fields: name, phone, idCard, propertyId, entryDate');
    }

    // Check if property belongs to current merchant
    const property = await prisma.property.findUnique({
      where: { id: tenantData.propertyId },
      select: { merchantId: true }
    });

    if (!property || property.merchantId !== merchantId) {
      throw new OperationalError(403, 'Unauthorized access to property');
    }

    const tenant = await prisma.tenant.create({
      data: tenantData
    });

    res.status(201).json({
      success: true,
      message: 'Tenant created successfully',
      data: {
        tenant
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Update tenant
export const updateTenant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const merchantId = req.user?.merchantId;

    if (!merchantId) {
      throw new OperationalError(401, 'Merchant not found');
    }

    // Check if tenant exists and belongs to current merchant
    const tenant = await prisma.tenant.findUnique({
      where: { id },
      select: { propertyId: true }
    });

    if (!tenant) {
      throw new OperationalError(404, 'Tenant not found');
    }

    const property = await prisma.property.findUnique({
      where: { id: tenant.propertyId },
      select: { merchantId: true }
    });

    if (!property || property.merchantId !== merchantId) {
      throw new OperationalError(403, 'Unauthorized access to tenant');
    }

    // If updating propertyId, check if new property belongs to current merchant
    if (updateData.propertyId) {
      const newProperty = await prisma.property.findUnique({
        where: { id: updateData.propertyId },
        select: { merchantId: true }
      });

      if (!newProperty || newProperty.merchantId !== merchantId) {
        throw new OperationalError(403, 'Unauthorized access to new property');
      }
    }

    const updatedTenant = await prisma.tenant.update({
      where: { id },
      data: updateData
    });

    res.status(200).json({
      success: true,
      message: 'Tenant updated successfully',
      data: {
        tenant: updatedTenant
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Delete tenant
export const deleteTenant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const merchantId = req.user?.merchantId;

    if (!merchantId) {
      throw new OperationalError(401, 'Merchant not found');
    }

    // Check if tenant exists and belongs to current merchant
    const tenant = await prisma.tenant.findUnique({
      where: { id },
      select: { propertyId: true }
    });

    if (!tenant) {
      throw new OperationalError(404, 'Tenant not found');
    }

    const property = await prisma.property.findUnique({
      where: { id: tenant.propertyId },
      select: { merchantId: true }
    });

    if (!property || property.merchantId !== merchantId) {
      throw new OperationalError(403, 'Unauthorized access to tenant');
    }

    // Delete tenant (this will cascade delete related records due to Prisma relations)
    await prisma.tenant.delete({
      where: { id }
    });

    res.status(200).json({
      status: 'success',
      message: 'Tenant deleted successfully'
    });
  } catch (err: any) {
    next(err);
  }
};