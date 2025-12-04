import { Router } from 'express';
import authRoutes from './authRoutes';
import contractRoutes from './contractRoutes';
import paymentRoutes from './paymentRoutes';
import propertyRoutes from './propertyRoutes';
import tenantRoutes from './tenantRoutes';
import uploadRoutes from './uploadRoutes';
import financeRoutes from './financeRoutes';
import dashboardRoutes from './dashboard';
import userRoutes from './users';
import rbacRoutes from './rbacRoutes';
import merchantRoutes from './merchantRoutes';

const router = Router();

// API路由注册
router.use('/auth', authRoutes);
router.use('/contracts', contractRoutes);
router.use('/payment', paymentRoutes);
router.use('/properties', propertyRoutes);
router.use('/tenants', tenantRoutes);
router.use('/upload', uploadRoutes);
router.use('/finance', financeRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/users', userRoutes);
router.use('/rbac', rbacRoutes);
router.use('/merchant', merchantRoutes);

export default router;