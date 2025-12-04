// Mock swagger-jsdoc implementation
const swaggerJsdoc = (options: any) => {
  return {
    openapi: '3.0.0',
    info: options.definition.info,
    servers: options.definition.servers,
    paths: {},
    components: options.definition.components || {}
  };
};

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Apartment Manager API',
      version: '1.0.0',
      description: 'RESTful API for Apartment Management System',
      contact: {
        name: 'API Support',
        email: 'support@apartment-manager.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:3001',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          required: ['name', 'phone'],
          properties: {
            id: {
              type: 'string',
              format: 'cuid',
            },
            name: {
              type: 'string',
            },
            phone: {
              type: 'string',
            },
            email: {
              type: 'string',
              format: 'email',
            },
            role: {
              type: 'string',
              enum: ['ADMIN', 'OPERATION', 'FINANCE', 'MAINTENANCE', 'CLEANING'],
            },
            status: {
              type: 'string',
              enum: ['ACTIVE', 'DISABLED'],
            },
          },
        },
        Property: {
          type: 'object',
          required: ['area', 'community', 'unitNumber', 'type', 'price'],
          properties: {
            id: {
              type: 'string',
              format: 'cuid',
            },
            area: {
              type: 'string',
            },
            community: {
              type: 'string',
            },
            unitNumber: {
              type: 'string',
            },
            type: {
              type: 'string',
            },
            price: {
              type: 'number',
              format: 'decimal',
            },
            status: {
              type: 'string',
              enum: ['OCCUPIED', 'VACANT', 'MAINTENANCE', 'DRAFT'],
            },
          },
        },
        Tenant: {
          type: 'object',
          required: ['name', 'phone', 'idCard', 'propertyId'],
          properties: {
            id: {
              type: 'string',
              format: 'cuid',
            },
            name: {
              type: 'string',
            },
            phone: {
              type: 'string',
            },
            idCard: {
              type: 'string',
            },
            propertyId: {
              type: 'string',
            },
            entryDate: {
              type: 'string',
              format: 'date-time',
            },
            contractStatus: {
              type: 'string',
              enum: ['ACTIVE', 'PENDING', 'EXPIRED'],
            },
          },
        },
        Contract: {
          type: 'object',
          required: ['propertyId', 'tenantId', 'startDate', 'endDate', 'rent'],
          properties: {
            id: {
              type: 'string',
              format: 'cuid',
            },
            propertyId: {
              type: 'string',
            },
            tenantId: {
              type: 'string',
            },
            startDate: {
              type: 'string',
              format: 'date-time',
            },
            endDate: {
              type: 'string',
              format: 'date-time',
            },
            rent: {
              type: 'number',
              format: 'decimal',
            },
            status: {
              type: 'string',
              enum: ['PENDING', 'SIGNING', 'ACTIVE', 'REJECTED', 'EXPIRED'],
            },
          },
        },
        Bill: {
          type: 'object',
          required: ['contractId', 'amount', 'type', 'dueDate'],
          properties: {
            id: {
              type: 'string',
              format: 'cuid',
            },
            contractId: {
              type: 'string',
            },
            amount: {
              type: 'number',
              format: 'decimal',
            },
            type: {
              type: 'string',
              enum: ['RENT', 'UTILITY', 'REPAIR', 'DEPOSIT', 'COMMISSION', 'LATE_FEE'],
            },
            dueDate: {
              type: 'string',
              format: 'date-time',
            },
            status: {
              type: 'string',
              enum: ['PAID', 'UNPAID', 'OVERDUE'],
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            status: {
              type: 'string',
            },
            message: {
              type: 'string',
            },
            error: {
              type: 'object',
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/routes/*.ts', './src/controllers/*.ts'], // paths to files containing OpenAPI definitions
};

const specs = swaggerJsdoc(options);

export default specs;