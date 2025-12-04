import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// 合同类型
export interface Contract {
  id: string;
  propertyId: string;
  tenantId: string;
  startDate: string;
  endDate: string;
  rentAmount: number;
  depositAmount: number;
  status: 'active' | 'expired' | 'terminated' | 'pending';
  createdAt: string;
  updatedAt: string;
}

// 合同状态类型
export interface ContractState {
  contracts: Contract[];
  currentContract: Contract | null;
  isLoading: boolean;
  error: string | null;
}

// 初始状态
const initialState: ContractState = {
  contracts: [],
  currentContract: null,
  isLoading: false,
  error: null
};

// 创建contract slice
const contractSlice = createSlice({
  name: 'contract',
  initialState,
  reducers: {
    // 开始加载合同数据
    startLoadingContracts(state) {
      state.isLoading = true;
      state.error = null;
    },
    
    // 加载合同数据成功
    loadContractsSuccess(state, action: PayloadAction<Contract[]>) {
      state.contracts = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    
    // 加载合同数据失败
    loadContractsFailure(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 设置当前合同
    setCurrentContract(state, action: PayloadAction<Contract | null>) {
      state.currentContract = action.payload;
    },
    
    // 添加合同
    addContract(state, action: PayloadAction<Contract>) {
      state.contracts.push(action.payload);
    },
    
    // 更新合同
    updateContract(state, action: PayloadAction<Contract>) {
      const index = state.contracts.findIndex(contract => contract.id === action.payload.id);
      if (index !== -1) {
        state.contracts[index] = action.payload;
      }
      // 如果更新的是当前合同，也更新currentContract
      if (state.currentContract?.id === action.payload.id) {
        state.currentContract = action.payload;
      }
    },
    
    // 删除合同
    deleteContract(state, action: PayloadAction<string>) {
      state.contracts = state.contracts.filter(contract => contract.id !== action.payload);
      // 如果删除的是当前合同，清空currentContract
      if (state.currentContract?.id === action.payload) {
        state.currentContract = null;
      }
    },
    
    // 清除合同错误
    clearContractError(state) {
      state.error = null;
    }
  }
});

// 导出actions
export const {
  startLoadingContracts,
  loadContractsSuccess,
  loadContractsFailure,
  setCurrentContract,
  addContract,
  updateContract,
  deleteContract,
  clearContractError
} = contractSlice.actions;

// 导出reducer
export default contractSlice.reducer;