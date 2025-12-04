import { Router } from 'express';
import { roleController } from '../controllers/roleController';
import { permissionController } from '../controllers/permissionController';
import { rbacController } from '../controllers/rbacController';
import { rbacMiddleware } from '../middleware/rbacMiddleware';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

// 角色管理路由
router.post('/roles', authMiddleware, rbacMiddleware('role.create'), roleController.createRole);
router.get('/roles', authMiddleware, rbacMiddleware('role.list'), roleController.getRoles);
router.get('/roles/:roleId', authMiddleware, rbacMiddleware('role.read'), roleController.getRoleById);
router.put('/roles/:roleId', authMiddleware, rbacMiddleware('role.update'), roleController.updateRole);
router.delete('/roles/:roleId', authMiddleware, rbacMiddleware('role.delete'), roleController.deleteRole);

// 权限管理路由
router.post('/permissions', authMiddleware, rbacMiddleware('permission.create'), permissionController.createPermission);
router.get('/permissions', authMiddleware, rbacMiddleware('permission.list'), permissionController.getPermissions);
router.get('/permissions/:permissionId', authMiddleware, rbacMiddleware('permission.read'), permissionController.getPermissionById);
router.put('/permissions/:permissionId', authMiddleware, rbacMiddleware('permission.update'), permissionController.updatePermission);
router.delete('/permissions/:permissionId', authMiddleware, rbacMiddleware('permission.delete'), permissionController.deletePermission);

// 角色权限关联路由
router.post('/roles/:roleId/permissions', authMiddleware, rbacMiddleware('role.permission.assign'), rbacController.assignPermissionToRole);
router.delete('/roles/:roleId/permissions/:permissionId', authMiddleware, rbacMiddleware('role.permission.remove'), rbacController.removePermissionFromRole);
router.get('/roles/:roleId/permissions', authMiddleware, rbacMiddleware('role.permission.list'), rbacController.getRolePermissions);

// 用户角色关联路由
router.post('/users/:employeeId/roles', authMiddleware, rbacMiddleware('user.role.assign'), rbacController.assignRoleToUser);
router.delete('/users/:employeeId/roles/:roleId', authMiddleware, rbacMiddleware('user.role.remove'), rbacController.removeRoleFromUser);
router.get('/users/:employeeId/roles', authMiddleware, rbacMiddleware('user.role.list'), rbacController.getUserRoles);

export default router;
