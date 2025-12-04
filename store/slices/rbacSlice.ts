import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// 角色类型
export interface Role {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

// 权限类型
export interface Permission {
  id: string;
  name: string;
  code: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

// RBAC状态类型
export interface RbacState {
  roles: Role[];
  permissions: Permission[];
  isLoading: boolean;
  error: string | null;
}

// 初始状态
const initialState: RbacState = {
  roles: [],
  permissions: [],
  isLoading: false,
  error: null
};

// 创建RBAC slice
const rbacSlice = createSlice({
  name: 'rbac',
  initialState,
  reducers: {
    // 开始加载角色列表
    loadRolesStart(state) {
      state.isLoading = true;
      state.error = null;
    },
    
    // 加载角色列表成功
    loadRolesSuccess(state, action: PayloadAction<Role[]>) {
      state.isLoading = false;
      state.roles = action.payload;
      state.error = null;
    },
    
    // 加载角色列表失败
    loadRolesFailure(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 开始加载权限列表
    loadPermissionsStart(state) {
      state.isLoading = true;
      state.error = null;
    },
    
    // 加载权限列表成功
    loadPermissionsSuccess(state, action: PayloadAction<Permission[]>) {
      state.isLoading = false;
      state.permissions = action.payload;
      state.error = null;
    },
    
    // 加载权限列表失败
    loadPermissionsFailure(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 创建角色
    createRoleStart(state) {
      state.isLoading = true;
      state.error = null;
    },
    
    // 创建角色成功
    createRoleSuccess(state, action: PayloadAction<Role>) {
      state.isLoading = false;
      state.roles.push(action.payload);
      state.error = null;
    },
    
    // 创建角色失败
    createRoleFailure(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 更新角色
    updateRoleStart(state) {
      state.isLoading = true;
      state.error = null;
    },
    
    // 更新角色成功
    updateRoleSuccess(state, action: PayloadAction<Role>) {
      state.isLoading = false;
      const index = state.roles.findIndex(role => role.id === action.payload.id);
      if (index !== -1) {
        state.roles[index] = action.payload;
      }
      state.error = null;
    },
    
    // 更新角色失败
    updateRoleFailure(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 删除角色
    deleteRoleStart(state) {
      state.isLoading = true;
      state.error = null;
    },
    
    // 删除角色成功
    deleteRoleSuccess(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.roles = state.roles.filter(role => role.id !== action.payload);
      state.error = null;
    },
    
    // 删除角色失败
    deleteRoleFailure(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 创建权限
    createPermissionStart(state) {
      state.isLoading = true;
      state.error = null;
    },
    
    // 创建权限成功
    createPermissionSuccess(state, action: PayloadAction<Permission>) {
      state.isLoading = false;
      state.permissions.push(action.payload);
      state.error = null;
    },
    
    // 创建权限失败
    createPermissionFailure(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 更新权限
    updatePermissionStart(state) {
      state.isLoading = true;
      state.error = null;
    },
    
    // 更新权限成功
    updatePermissionSuccess(state, action: PayloadAction<Permission>) {
      state.isLoading = false;
      const index = state.permissions.findIndex(permission => permission.id === action.payload.id);
      if (index !== -1) {
        state.permissions[index] = action.payload;
      }
      state.error = null;
    },
    
    // 更新权限失败
    updatePermissionFailure(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 删除权限
    deletePermissionStart(state) {
      state.isLoading = true;
      state.error = null;
    },
    
    // 删除权限成功
    deletePermissionSuccess(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.permissions = state.permissions.filter(permission => permission.id !== action.payload);
      state.error = null;
    },
    
    // 删除权限失败
    deletePermissionFailure(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 清除错误
    clearError(state) {
      state.error = null;
    }
  }
});

// 导出actions
export const {
  loadRolesStart,
  loadRolesSuccess,
  loadRolesFailure,
  loadPermissionsStart,
  loadPermissionsSuccess,
  loadPermissionsFailure,
  createRoleStart,
  createRoleSuccess,
  createRoleFailure,
  updateRoleStart,
  updateRoleSuccess,
  updateRoleFailure,
  deleteRoleStart,
  deleteRoleSuccess,
  deleteRoleFailure,
  createPermissionStart,
  createPermissionSuccess,
  createPermissionFailure,
  updatePermissionStart,
  updatePermissionSuccess,
  updatePermissionFailure,
  deletePermissionStart,
  deletePermissionSuccess,
  deletePermissionFailure,
  clearError
} = rbacSlice.actions;

// 导出reducer
export default rbacSlice.reducer;
