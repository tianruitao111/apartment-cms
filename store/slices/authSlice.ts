import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// 用户信息类型
export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: string;
  status: string;
  phone: string;
  merchantId: string;
  merchant: {
    id: string;
    name: string;
    plan: string;
  };
}

// 认证状态类型
export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// 初始状态
const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('auth_token') || null,
  refreshToken: localStorage.getItem('refresh_token') || null,
  isAuthenticated: !!localStorage.getItem('auth_token'),
  isLoading: false,
  error: null
};

// 创建auth slice
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // 开始登录
    loginStart(state) {
      state.isLoading = true;
      state.error = null;
    },
    
    // 登录成功
    loginSuccess(state, action: PayloadAction<{
      user: User;
      token: string;
      refreshToken: string;
    }>) {
      state.isLoading = false;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.refreshToken = action.payload.refreshToken;
      state.isAuthenticated = true;
      state.error = null;
      
      // 保存到localStorage
      localStorage.setItem('auth_token', action.payload.token);
      localStorage.setItem('refresh_token', action.payload.refreshToken);
    },
    
    // 登录失败
    loginFailure(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.error = action.payload;
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      
      // 清除localStorage
      localStorage.removeItem('auth_token');
      localStorage.removeItem('refresh_token');
    },
    
    // 开始注册
    registerStart(state) {
      state.isLoading = true;
      state.error = null;
    },
    
    // 注册成功
    registerSuccess(state, action: PayloadAction<{
      user: User;
      token: string;
      refreshToken: string;
    }>) {
      state.isLoading = false;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.refreshToken = action.payload.refreshToken;
      state.isAuthenticated = true;
      state.error = null;
      
      // 保存到localStorage
      localStorage.setItem('auth_token', action.payload.token);
      localStorage.setItem('refresh_token', action.payload.refreshToken);
    },
    
    // 注册失败
    registerFailure(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 开始刷新令牌
    refreshTokenStart(state) {
      state.isLoading = true;
      state.error = null;
    },
    
    // 刷新令牌成功
    refreshTokenSuccess(state, action: PayloadAction<{
      token: string;
      refreshToken: string;
    }>) {
      state.isLoading = false;
      state.token = action.payload.token;
      state.refreshToken = action.payload.refreshToken;
      state.error = null;
      
      // 保存到localStorage
      localStorage.setItem('auth_token', action.payload.token);
      localStorage.setItem('refresh_token', action.payload.refreshToken);
    },
    
    // 刷新令牌失败
    refreshTokenFailure(state) {
      state.isLoading = false;
      state.error = '令牌刷新失败，请重新登录';
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      
      // 清除localStorage
      localStorage.removeItem('auth_token');
      localStorage.removeItem('refresh_token');
    },
    
    // 登出
    logout(state) {
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.error = null;
      
      // 清除localStorage
      localStorage.removeItem('auth_token');
      localStorage.removeItem('refresh_token');
    },
    
    // 更新用户信息
    updateUser(state, action: PayloadAction<Partial<User>>) {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    
    // 清除错误
    clearError(state) {
      state.error = null;
    }
  }
});

// 导出actions
export const {
  loginStart,
  loginSuccess,
  loginFailure,
  registerStart,
  registerSuccess,
  registerFailure,
  refreshTokenStart,
  refreshTokenSuccess,
  refreshTokenFailure,
  logout,
  updateUser,
  clearError
} = authSlice.actions;

// 导出reducer
export default authSlice.reducer;
