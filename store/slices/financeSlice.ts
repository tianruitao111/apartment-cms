import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// 财务记录类型
export interface FinanceRecord {
  id: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string;
  date: string;
  status: 'completed' | 'pending' | 'failed';
  propertyId?: string;
  tenantId?: string;
  contractId?: string;
  createdAt: string;
  updatedAt: string;
}

// 财务统计类型
export interface FinanceStats {
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  pendingPayments: number;
  overduePayments: number;
}

// 财务状态类型
export interface FinanceState {
  records: FinanceRecord[];
  stats: FinanceStats;
  isLoading: boolean;
  error: string | null;
}

// 初始状态
const initialState: FinanceState = {
  records: [],
  stats: {
    totalIncome: 0,
    totalExpense: 0,
    netProfit: 0,
    pendingPayments: 0,
    overduePayments: 0
  },
  isLoading: false,
  error: null
};

// 创建finance slice
const financeSlice = createSlice({
  name: 'finance',
  initialState,
  reducers: {
    // 开始加载财务数据
    startLoadingFinance(state) {
      state.isLoading = true;
      state.error = null;
    },
    
    // 加载财务记录成功
    loadFinanceRecordsSuccess(state, action: PayloadAction<FinanceRecord[]>) {
      state.records = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    
    // 加载财务记录失败
    loadFinanceRecordsFailure(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 加载财务统计成功
    loadFinanceStatsSuccess(state, action: PayloadAction<FinanceStats>) {
      state.stats = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    
    // 添加财务记录
    addFinanceRecord(state, action: PayloadAction<FinanceRecord>) {
      state.records.push(action.payload);
    },
    
    // 更新财务记录
    updateFinanceRecord(state, action: PayloadAction<FinanceRecord>) {
      const index = state.records.findIndex(record => record.id === action.payload.id);
      if (index !== -1) {
        state.records[index] = action.payload;
      }
    },
    
    // 删除财务记录
    deleteFinanceRecord(state, action: PayloadAction<string>) {
      state.records = state.records.filter(record => record.id !== action.payload);
    },
    
    // 更新财务统计
    updateFinanceStats(state, action: PayloadAction<Partial<FinanceStats>>) {
      state.stats = { ...state.stats, ...action.payload };
    },
    
    // 清除财务错误
    clearFinanceError(state) {
      state.error = null;
    }
  }
});

// 导出actions
export const {
  startLoadingFinance,
  loadFinanceRecordsSuccess,
  loadFinanceRecordsFailure,
  loadFinanceStatsSuccess,
  addFinanceRecord,
  updateFinanceRecord,
  deleteFinanceRecord,
  updateFinanceStats,
  clearFinanceError
} = financeSlice.actions;

// 导出reducer
export default financeSlice.reducer;