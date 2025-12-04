import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import propertyReducer from './slices/propertySlice';
import tenantReducer from './slices/tenantSlice';
import contractReducer from './slices/contractSlice';
import financeReducer from './slices/financeSlice';
import maintenanceReducer from './slices/maintenanceSlice';
import appReducer from './slices/appSlice';
import rbacReducer from './slices/rbacSlice';

// 配置Redux Store
export const store = configureStore({
  reducer: {
    auth: authReducer,
    property: propertyReducer,
    tenant: tenantReducer,
    contract: contractReducer,
    finance: financeReducer,
    maintenance: maintenanceReducer,
    app: appReducer,
    rbac: rbacReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false // 允许非序列化值（如Date对象）
    }),
  devTools: process.env.NODE_ENV !== 'production' // 开发环境启用Redux DevTools
});

// 导出RootState和AppDispatch类型
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
