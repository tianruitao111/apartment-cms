import { Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { OperationalError } from '../middleware/errorHandler';

// Get all properties with pagination and filtering
export const getProperties = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;
    const area = req.query.area as string;
    const merchantId = req.user?.merchantId;

    if (!merchantId) {
      throw new OperationalError(401, 'Merchant not found');
    }

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = { merchantId };
    if (status) where.status = status;
    if (area) where.area = { contains: area, mode: 'insensitive' };

    // Optimized query - only fetch necessary data
    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where,
        select: {
          id: true,
          community: true,
          unitNumber: true,
          type: true,
          area: true,
          price: true,
          status: true,
          createdAt: true,
          // Only include active contracts for performance
          contracts: {
            where: { status: 'ACTIVE' },
            select: {
              tenantName: true,
              rent: true,
              endDate: true
            },
            take: 1 // Only need the latest active contract
          },
          // Use counts instead of full relations
          _count: {
            select: {
              tenants: true,
              contracts: true,
              tickets: {
                where: { status: { not: 'COMPLETED' } }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.property.count({ where })
    ]);

    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      data: {
        properties,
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

// Get single property by ID
export const getProperty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const merchantId = req.user?.merchantId;

    if (!merchantId) {
      throw new OperationalError(401, 'Merchant not found');
    }

    const property = await prisma.property.findFirst({
      where: { id, merchantId },
      include: {
        assets: {
          orderBy: { createdAt: 'desc' }
        },
        tenants: {
          include: {
            contracts: {
              where: { status: 'ACTIVE' },
              select: {
                id: true,
                status: true,
                startDate: true,
                endDate: true
              }
            }
          }
        },
        contracts: {
          include: {
            tenant: {
              select: {
                id: true,
                name: true,
                phone: true
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        },
        smartDevices: {
          select: {
            id: true,
            name: true,
            type: true,
            status: true,
            lastSync: true
          }
        },
        tickets: {
          where: { status: { not: 'COMPLETED' } },
          select: {
            id: true,
            issue: true,
            priority: true,
            status: true,
            createdAt: true
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!property) {
      throw new OperationalError(404, 'Property not found');
    }

    res.status(200).json({
      success: true,
      data: {
        property
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Create property
export const createProperty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const merchantId = req.user?.merchantId;
    if (!merchantId) {
      throw new OperationalError(401, 'Merchant not found');
    }

    const propertyData = req.body;

    // Validate required fields
    if (!propertyData.area || !propertyData.community || !propertyData.unitNumber || !propertyData.type || !propertyData.price) {
      throw new OperationalError(400, 'Required fields: area, community, unitNumber, type, price');
    }

    // Check if property with same unit number exists in this merchant
    const existingProperty = await prisma.property.findFirst({
      where: {
        merchantId,
        unitNumber: propertyData.unitNumber,
        community: propertyData.community
      }
    });

    if (existingProperty) {
      throw new OperationalError(400, 'Property with this unit number already exists in the community');
    }

    // Create property with merchantId
    const property = await prisma.property.create({
      data: {
        ...propertyData,
        merchantId
      },
      include: {
        assets: true
      }
    });

    // Update merchant property count
    await prisma.merchant.update({
      where: { id: merchantId },
      data: {
        propertyCount: {
          increment: 1
        }
      }
    });

    res.status(201).json({
      status: 'success',
      message: 'Property created successfully',
      data: {
        property
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Update property
export const updateProperty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const merchantId = req.user?.merchantId;
    const updateData = req.body;

    if (!merchantId) {
      throw new OperationalError(401, 'Merchant not found');
    }

    // Check if property exists and belongs to merchant
    const existingProperty = await prisma.property.findFirst({
      where: { id, merchantId }
    });

    if (!existingProperty) {
      throw new OperationalError(404, 'Property not found');
    }

    // If updating unit number or community, check for duplicates
    if (updateData.unitNumber || updateData.community) {
      const duplicateProperty = await prisma.property.findFirst({
        where: {
          id: { not: id },
          merchantId,
          unitNumber: updateData.unitNumber || existingProperty.unitNumber,
          community: updateData.community || existingProperty.community
        }
      });

      if (duplicateProperty) {
        throw new OperationalError(400, 'Property with this unit number already exists in the community');
      }
    }

    const property = await prisma.property.update({
      where: { id },
      data: updateData,
      include: {
        assets: true
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'Property updated successfully',
      data: {
        property
      }
    });
  } catch (err: any) {
    next(err);
  }
};

// Delete property
export const deleteProperty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const merchantId = req.user?.merchantId;

    if (!merchantId) {
      throw new OperationalError(401, 'Merchant not found');
    }

    // Check if property exists and belongs to merchant
    const property = await prisma.property.findFirst({
      where: { id, merchantId },
      include: {
        tenants: true,
        contracts: true
      }
    });

    if (!property) {
      throw new OperationalError(404, 'Property not found');
    }

    // Check if property has active tenants or contracts
    if (property.tenants.length > 0 || property.contracts.length > 0) {
      throw new OperationalError(400, 'Cannot delete property with active tenants or contracts');
    }

    // Delete property (this will cascade delete related records due to Prisma relations)
    await prisma.property.delete({
      where: { id }
    });

    // Update merchant property count
    await prisma.merchant.update({
      where: { id: merchantId },
      data: {
        propertyCount: {
          decrement: 1
        }
      }
    });

    res.status(204).send();
  } catch (err: any) {
    next(err);
  }
};