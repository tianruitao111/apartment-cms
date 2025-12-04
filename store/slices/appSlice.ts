import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// 应用状态类型
export interface AppState {
  apiStatus: 'checking' | 'connected' | 'disconnected';
  isLoading: boolean;
  error: string | null;
  features: {
    marketing: boolean;
    finance_advanced: boolean;
    channels_external: boolean;
  };
  theme: 'light' | 'dark';
}

// 初始状态
const initialState: AppState = {
  apiStatus: 'checking',
  isLoading: false,
  error: null,
  features: {
    marketing: true,
    finance_advanced: true,
    channels_external: true
  },
  theme: 'light'
};

// 创建app slice
const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    // 设置API连接状态
    setApiStatus(state, action: PayloadAction<'checking' | 'connected' | 'disconnected'>) {
      state.apiStatus = action.payload;
    },
    
    // 设置加载状态
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
    
    // 设置错误信息
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
    
    // 清除错误信息
    clearError(state) {
      state.error = null;
    },
    
    // 更新功能开关
    updateFeatures(state, action: PayloadAction<Partial<AppState['features']>>) {
      state.features = { ...state.features, ...action.payload };
    },
    
    // 切换主题
    toggleTheme(state) {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },
    
    // 设置主题
    setTheme(state, action: PayloadAction<'light' | 'dark'>) {
      state.theme = action.payload;
    }
  }
});

// 导出actions
export const { 
  setApiStatus, 
  setLoading, 
  setError, 
  clearError, 
  updateFeatures, 
  toggleTheme, 
  setTheme 
} = appSlice.actions;

// 导出reducer
export default appSlice.reducer;
