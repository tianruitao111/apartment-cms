import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// 租户类型
export interface Tenant {
  id: string;
  name: string;
  phone: string;
  email: string;
  idCard: string;
  address: string;
  status: 'active' | 'inactive' | 'pending';
  createdAt: string;
  updatedAt: string;
  tenantId: string;
}

// 租户状态类型
export interface TenantState {
  tenants: Tenant[];
  currentTenant: Tenant | null;
  isLoading: boolean;
  error: string | null;
}

// 初始状态
const initialState: TenantState = {
  tenants: [],
  currentTenant: null,
  isLoading: false,
  error: null
};

// 创建tenant slice
const tenantSlice = createSlice({
  name: 'tenant',
  initialState,
  reducers: {
    // 开始加载租户数据
    startLoadingTenants(state) {
      state.isLoading = true;
      state.error = null;
    },
    
    // 加载租户数据成功
    loadTenantsSuccess(state, action: PayloadAction<Tenant[]>) {
      state.tenants = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    
    // 加载租户数据失败
    loadTenantsFailure(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 设置当前租户
    setCurrentTenant(state, action: PayloadAction<Tenant | null>) {
      state.currentTenant = action.payload;
    },
    
    // 添加租户
    addTenant(state, action: PayloadAction<Tenant>) {
      state.tenants.push(action.payload);
    },
    
    // 更新租户
    updateTenant(state, action: PayloadAction<Tenant>) {
      const index = state.tenants.findIndex(tenant => tenant.id === action.payload.id);
      if (index !== -1) {
        state.tenants[index] = action.payload;
      }
      // 如果更新的是当前租户，也更新currentTenant
      if (state.currentTenant?.id === action.payload.id) {
        state.currentTenant = action.payload;
      }
    },
    
    // 删除租户
    deleteTenant(state, action: PayloadAction<string>) {
      state.tenants = state.tenants.filter(tenant => tenant.id !== action.payload);
      // 如果删除的是当前租户，清空currentTenant
      if (state.currentTenant?.id === action.payload) {
        state.currentTenant = null;
      }
    },
    
    // 清除租户错误
    clearTenantError(state) {
      state.error = null;
    }
  }
});

// 导出actions
export const {
  startLoadingTenants,
  loadTenantsSuccess,
  loadTenantsFailure,
  setCurrentTenant,
  addTenant,
  updateTenant,
  deleteTenant,
  clearTenantError
} = tenantSlice.actions;

// 导出reducer
export default tenantSlice.reducer;