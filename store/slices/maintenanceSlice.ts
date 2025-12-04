import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// 维修工单类型
export interface MaintenanceTicket {
  id: string;
  propertyId: string;
  tenantId: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  assignedTo?: string;
  scheduledDate?: string;
  completedDate?: string;
  cost?: number;
  createdAt: string;
  updatedAt: string;
}

// 维修状态类型
export interface MaintenanceState {
  tickets: MaintenanceTicket[];
  currentTicket: MaintenanceTicket | null;
  isLoading: boolean;
  error: string | null;
}

// 初始状态
const initialState: MaintenanceState = {
  tickets: [],
  currentTicket: null,
  isLoading: false,
  error: null
};

// 创建maintenance slice
const maintenanceSlice = createSlice({
  name: 'maintenance',
  initialState,
  reducers: {
    // 开始加载维修工单数据
    startLoadingMaintenance(state) {
      state.isLoading = true;
      state.error = null;
    },
    
    // 加载维修工单成功
    loadMaintenanceTicketsSuccess(state, action: PayloadAction<MaintenanceTicket[]>) {
      state.tickets = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    
    // 加载维修工单失败
    loadMaintenanceTicketsFailure(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 设置当前维修工单
    setCurrentTicket(state, action: PayloadAction<MaintenanceTicket | null>) {
      state.currentTicket = action.payload;
    },
    
    // 添加维修工单
    addMaintenanceTicket(state, action: PayloadAction<MaintenanceTicket>) {
      state.tickets.push(action.payload);
    },
    
    // 更新维修工单
    updateMaintenanceTicket(state, action: PayloadAction<MaintenanceTicket>) {
      const index = state.tickets.findIndex(ticket => ticket.id === action.payload.id);
      if (index !== -1) {
        state.tickets[index] = action.payload;
      }
      // 如果更新的是当前工单，也更新currentTicket
      if (state.currentTicket?.id === action.payload.id) {
        state.currentTicket = action.payload;
      }
    },
    
    // 删除维修工单
    deleteMaintenanceTicket(state, action: PayloadAction<string>) {
      state.tickets = state.tickets.filter(ticket => ticket.id !== action.payload);
      // 如果删除的是当前工单，清空currentTicket
      if (state.currentTicket?.id === action.payload) {
        state.currentTicket = null;
      }
    },
    
    // 清除维修工单错误
    clearMaintenanceError(state) {
      state.error = null;
    }
  }
});

// 导出actions
export const {
  startLoadingMaintenance,
  loadMaintenanceTicketsSuccess,
  loadMaintenanceTicketsFailure,
  setCurrentTicket,
  addMaintenanceTicket,
  updateMaintenanceTicket,
  deleteMaintenanceTicket,
  clearMaintenanceError
} = maintenanceSlice.actions;

// 导出reducer
export default maintenanceSlice.reducer;