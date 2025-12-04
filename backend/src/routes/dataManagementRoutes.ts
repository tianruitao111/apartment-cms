import { Router } from 'express';
import { exportProperties, importProperties } from '@/controllers/dataManagementController';
import { authenticate } from '@/middleware/auth';
import { authorize } from '@/middleware/auth';
import multer from 'multer';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// 导出房源数据
router.get('/export/properties', authenticate, authorize('admin', 'staff'), exportProperties);

// 导入房源数据
router.post('/import/properties', authenticate, authorize('admin', 'staff'), upload.single('file'), importProperties);

export default router;
