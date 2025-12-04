import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// 房源类型
export interface Property {
  id: string;
  community: string;
  unitNumber: string;
  type: string;
  area: string;
  price: number;
  status: 'VACANT' | 'OCCUPIED' | 'MAINTENANCE';
  createdAt: string;
  contracts: {
    tenantName: string;
    rent: number;
    endDate: string;
  }[];
  _count: {
    tenants: number;
    contracts: number;
    tickets: number;
  };
}

// 房源状态类型
export interface PropertyState {
  properties: Property[];
  selectedProperty: Property | null;
  isLoading: boolean;
  error: string | null;
  total: number;
  page: number;
  limit: number;
  filters: {
    status?: string;
    area?: string;
  };
}

// 初始状态
const initialState: PropertyState = {
  properties: [],
  selectedProperty: null,
  isLoading: false,
  error: null,
  total: 0,
  page: 1,
  limit: 10,
  filters: {}
};

// 创建property slice
const propertySlice = createSlice({
  name: 'property',
  initialState,
  reducers: {
    // 开始获取房源列表
    getPropertiesStart(state) {
      state.isLoading = true;
      state.error = null;
    },
    
    // 获取房源列表成功
    getPropertiesSuccess(state, action: PayloadAction<{
      properties: Property[];
      total: number;
      page: number;
      limit: number;
    }>) {
      state.isLoading = false;
      state.properties = action.payload.properties;
      state.total = action.payload.total;
      state.page = action.payload.page;
      state.limit = action.payload.limit;
      state.error = null;
    },
    
    // 获取房源列表失败
    getPropertiesFailure(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 开始获取单个房源
    getPropertyStart(state) {
      state.isLoading = true;
      state.error = null;
    },
    
    // 获取单个房源成功
    getPropertySuccess(state, action: PayloadAction<Property>) {
      state.isLoading = false;
      state.selectedProperty = action.payload;
      state.error = null;
    },
    
    // 获取单个房源失败
    getPropertyFailure(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 开始创建房源
    createPropertyStart(state) {
      state.isLoading = true;
      state.error = null;
    },
    
    // 创建房源成功
    createPropertySuccess(state, action: PayloadAction<Property>) {
      state.isLoading = false;
      state.properties.unshift(action.payload);
      state.total += 1;
      state.error = null;
    },
    
    // 创建房源失败
    createPropertyFailure(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 开始更新房源
    updatePropertyStart(state) {
      state.isLoading = true;
      state.error = null;
    },
    
    // 更新房源成功
    updatePropertySuccess(state, action: PayloadAction<Property>) {
      state.isLoading = false;
      const index = state.properties.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.properties[index] = action.payload;
      }
      if (state.selectedProperty?.id === action.payload.id) {
        state.selectedProperty = action.payload;
      }
      state.error = null;
    },
    
    // 更新房源失败
    updatePropertyFailure(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 开始删除房源
    deletePropertyStart(state) {
      state.isLoading = true;
      state.error = null;
    },
    
    // 删除房源成功
    deletePropertySuccess(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.properties = state.properties.filter(p => p.id !== action.payload);
      state.total -= 1;
      if (state.selectedProperty?.id === action.payload) {
        state.selectedProperty = null;
      }
      state.error = null;
    },
    
    // 删除房源失败
    deletePropertyFailure(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.error = action.payload;
    },
    
    // 设置选中的房源
    setSelectedProperty(state, action: PayloadAction<Property | null>) {
      state.selectedProperty = action.payload;
    },
    
    // 设置筛选条件
    setPropertyFilters(state, action: PayloadAction<{
      status?: string;
      area?: string;
    }>) {
      state.filters = action.payload;
      state.page = 1; // 重置页码
    },
    
    // 设置页码
    setPropertyPage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    
    // 设置每页数量
    setPropertyLimit(state, action: PayloadAction<number>) {
      state.limit = action.payload;
      state.page = 1; // 重置页码
    },
    
    // 清除错误
    clearPropertyError(state) {
      state.error = null;
    },
    
    // 清除房源列表
    clearProperties(state) {
      state.properties = [];
      state.total = 0;
      state.page = 1;
      state.limit = 10;
      state.filters = {};
    }
  }
});

// 导出actions
export const {
  getPropertiesStart,
  getPropertiesSuccess,
  getPropertiesFailure,
  getPropertyStart,
  getPropertySuccess,
  getPropertyFailure,
  createPropertyStart,
  createPropertySuccess,
  createPropertyFailure,
  updatePropertyStart,
  updatePropertySuccess,
  updatePropertyFailure,
  deletePropertyStart,
  deletePropertySuccess,
  deletePropertyFailure,
  setSelectedProperty,
  setPropertyFilters,
  setPropertyPage,
  setPropertyLimit,
  clearPropertyError,
  clearProperties
} = propertySlice.actions;

// 导出reducer
export default propertySlice.reducer;
