/**
 * 权限配置
 * 定义不同角色对不同资源的访问权限
 */

// 资源类型
export enum ResourceType {
  PROPERTY = 'property',
  TENANT = 'tenant',
  CONTRACT = 'contract',
  BILL = 'bill',
  PAYMENT = 'payment',
  MAINTENANCE = 'maintenance',
  FINANCE = 'finance',
  USER = 'user',
  SETTING = 'setting',
  REPORT = 'report',
  UPLOAD = 'upload',
  DASHBOARD = 'dashboard'
}

// 操作类型
export enum ActionType {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  EXPORT = 'export',
  IMPORT = 'import',
  APPROVE = 'approve',
  REJECT = 'reject'
}

// 角色类型
export enum RoleType {
  ADMIN = 'admin',
  OPERATION = 'operation',
  FINANCE = 'finance',
  MAINTENANCE = 'maintenance',
  CLEANING = 'cleaning',
  VIEWER = 'viewer'
}

// 权限配置类型
export interface PermissionConfig {
  [role: string]: {
    [resource: string]: ActionType[];
  };
}

/**
 * 权限配置表
 * 定义不同角色对不同资源的访问权限
 */
export const permissionConfig: PermissionConfig = {
  // 管理员角色：拥有所有权限
  [RoleType.ADMIN]: {
    [ResourceType.PROPERTY]: Object.values(ActionType),
    [ResourceType.TENANT]: Object.values(ActionType),
    [ResourceType.CONTRACT]: Object.values(ActionType),
    [ResourceType.BILL]: Object.values(ActionType),
    [ResourceType.PAYMENT]: Object.values(ActionType),
    [ResourceType.MAINTENANCE]: Object.values(ActionType),
    [ResourceType.FINANCE]: Object.values(ActionType),
    [ResourceType.USER]: Object.values(ActionType),
    [ResourceType.SETTING]: Object.values(ActionType),
    [ResourceType.REPORT]: Object.values(ActionType),
    [ResourceType.UPLOAD]: Object.values(ActionType),
    [ResourceType.DASHBOARD]: Object.values(ActionType)
  },
  
  // 操作员角色：拥有基本的业务操作权限
  [RoleType.OPERATION]: {
    [ResourceType.PROPERTY]: [ActionType.CREATE, ActionType.READ, ActionType.UPDATE, ActionType.LIST, ActionType.IMPORT, ActionType.EXPORT],
    [ResourceType.TENANT]: [ActionType.CREATE, ActionType.READ, ActionType.UPDATE, ActionType.LIST, ActionType.IMPORT, ActionType.EXPORT],
    [ResourceType.CONTRACT]: [ActionType.CREATE, ActionType.READ, ActionType.UPDATE, ActionType.LIST, ActionType.EXPORT],
    [ResourceType.BILL]: [ActionType.CREATE, ActionType.READ, ActionType.UPDATE, ActionType.LIST],
    [ResourceType.MAINTENANCE]: [ActionType.CREATE, ActionType.READ, ActionType.UPDATE, ActionType.LIST],
    [ResourceType.DASHBOARD]: [ActionType.READ],
    [ResourceType.UPLOAD]: [ActionType.CREATE, ActionType.READ]
  },
  
  // 财务角色：拥有财务相关权限
  [RoleType.FINANCE]: {
    [ResourceType.BILL]: [ActionType.READ, ActionType.UPDATE, ActionType.LIST, ActionType.EXPORT],
    [ResourceType.PAYMENT]: [ActionType.READ, ActionType.UPDATE, ActionType.LIST, ActionType.EXPORT],
    [ResourceType.FINANCE]: [ActionType.READ, ActionType.LIST, ActionType.EXPORT],
    [ResourceType.REPORT]: [ActionType.READ, ActionType.LIST, ActionType.EXPORT],
    [ResourceType.DASHBOARD]: [ActionType.READ]
  },
  
  // 维修角色：拥有维修相关权限
  [RoleType.MAINTENANCE]: {
    [ResourceType.MAINTENANCE]: [ActionType.READ, ActionType.UPDATE, ActionType.LIST],
    [ResourceType.PROPERTY]: [ActionType.READ, ActionType.LIST]
  },
  
  // 清洁角色：拥有清洁相关权限
  [RoleType.CLEANING]: {
    [ResourceType.MAINTENANCE]: [ActionType.READ, ActionType.LIST]
  },
  
  // 查看者角色：只有查看权限
  [RoleType.VIEWER]: {
    [ResourceType.PROPERTY]: [ActionType.READ, ActionType.LIST],
    [ResourceType.TENANT]: [ActionType.READ, ActionType.LIST],
    [ResourceType.CONTRACT]: [ActionType.READ, ActionType.LIST],
    [ResourceType.BILL]: [ActionType.READ, ActionType.LIST],
    [ResourceType.MAINTENANCE]: [ActionType.READ, ActionType.LIST],
    [ResourceType.DASHBOARD]: [ActionType.READ]
  }
};

/**
 * 检查用户是否有权限执行特定操作
 * @param role 用户角色
 * @param resource 资源类型
 * @param action 操作类型
 * @returns 是否有权限
 */
export const hasPermission = (
  role: string,
  resource: ResourceType,
  action: ActionType
): boolean => {
  // 将角色转换为小写，不区分大小写检查
  const roleLower = role.toLowerCase();
  const config = permissionConfig[roleLower as keyof PermissionConfig];
  
  if (!config) {
    return false;
  }
  
  const allowedActions = config[resource];
  if (!allowedActions) {
    return false;
  }
  
  return allowedActions.includes(action);
};

/**
 * 获取用户角色的所有权限
 * @param role 用户角色
 * @returns 权限列表
 */
export const getPermissionsForRole = (role: string): {
  [resource: string]: ActionType[];
} => {
  // 将角色转换为小写，不区分大小写检查
  const roleLower = role.toLowerCase();
  return permissionConfig[roleLower as keyof PermissionConfig] || {};
};
