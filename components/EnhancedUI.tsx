import React, { useState } from 'react';
import { Search, Filter, Calendar, User, Home, DollarSign, Phone, Mail, MapPin } from 'lucide-react';

// --- Search Input ---
interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  onSearch?: (value: string) => void;
}

export const SearchInput: React.FC<SearchInputProps> = ({ onSearch, ...props }) => {
  const [value, setValue] = useState('');
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setValue(newValue);
    onSearch?.(newValue);
  };
  
  return (
    <div className="relative w-full">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
      <input 
        {...props}
        value={value}
        onChange={handleChange}
        className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
        placeholder="搜索..."
      />
    </div>
  );
};

// --- Filter Panel ---
interface FilterPanelProps {
  isOpen: boolean;
  children: React.ReactNode;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({ isOpen, children }) => {
  if (!isOpen) return null;
  
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mt-2 animate-in slide-in-from-top-2 duration-200">
      {children}
    </div>
  );
};

// --- Data Table ---
interface Column {
  key: string;
  label: string;
  render?: (value: any, row: any) => React.ReactNode;
  sortable?: boolean;
}

interface DataTableProps {
  columns: Column[];
  data: any[];
  loading?: boolean;
  onRowClick?: (row: any) => void;
  emptyMessage?: string;
}

export const DataTable: React.FC<DataTableProps> = ({ 
  columns, 
  data, 
  loading, 
  onRowClick, 
  emptyMessage = "暂无数据" 
}) => {
  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse"></div>
        ))}
      </div>
    );
  }
  
  if (data.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400">
        <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center">
          <Search size={24} className="text-slate-300" />
        </div>
        <p>{emptyMessage}</p>
      </div>
    );
  }
  
  return (
    <div className="overflow-hidden border border-slate-200 rounded-lg">
      <table className="w-full">
        <thead className="bg-slate-50">
          <tr>
            {columns.map((column) => (
              <th key={column.key} className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-slate-200">
          {data.map((row, index) => (
            <tr 
              key={index} 
              className={`hover:bg-slate-50 transition-colors ${onRowClick ? 'cursor-pointer' : ''}`}
              onClick={() => onRowClick?.(row)}
            >
              {columns.map((column) => (
                <td key={column.key} className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                  {column.render ? column.render(row[column.key], row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// --- Quick Actions ---
interface QuickAction {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
}

interface QuickActionsProps {
  actions: QuickAction[];
}

export const QuickActions: React.FC<QuickActionsProps> = ({ actions }) => {
  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((action, index) => (
        <button
          key={index}
          onClick={action.onClick}
          className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
            action.variant === 'primary' 
              ? 'bg-blue-600 text-white hover:bg-blue-700' 
              : action.variant === 'danger'
              ? 'bg-red-600 text-white hover:bg-red-700'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          {action.icon}
          {action.label}
        </button>
      ))}
    </div>
  );
};

// --- Status Indicator ---
interface StatusIndicatorProps {
  status: 'active' | 'pending' | 'completed' | 'error' | 'warning';
  label: string;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status, label }) => {
  const statusConfig = {
    active: { color: 'bg-green-500', text: 'text-green-700' },
    pending: { color: 'bg-yellow-500', text: 'text-yellow-700' },
    completed: { color: 'bg-blue-500', text: 'text-blue-700' },
    error: { color: 'bg-red-500', text: 'text-red-700' },
    warning: { color: 'bg-orange-500', text: 'text-orange-700' }
  };
  
  const config = statusConfig[status];
  
  return (
    <div className="flex items-center gap-2">
      <div className={`w-2 h-2 rounded-full ${config.color}`}></div>
      <span className={`text-sm font-medium ${config.text}`}>{label}</span>
    </div>
  );
};

// --- Loading Spinner ---
interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ size = 'md', text }) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };
  
  return (
    <div className="flex items-center gap-2">
      <div className={`animate-spin rounded-full border-2 border-slate-300 border-t-blue-600 ${sizeClasses[size]}`}></div>
      {text && <span className="text-sm text-slate-500">{text}</span>}
    </div>
  );
};

// --- Empty State ---
interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ 
  icon = <Search size={48} className="text-slate-300" />, 
  title, 
  description, 
  action 
}) => {
  return (
    <div className="text-center py-12">
      <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-slate-900 mb-2">{title}</h3>
      {description && <p className="text-slate-500 mb-4">{description}</p>}
      {action && <div>{action}</div>}
    </div>
  );
};

// --- Property Card ---
interface PropertyCardProps {
  property: {
    id: string;
    community: string;
    unitNumber: string;
    type: string;
    area: number;
    price: number;
    status: 'vacant' | 'occupied' | 'maintenance';
  };
  onClick?: () => void;
  actions?: QuickAction[];
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property, onClick, actions }) => {
  const statusConfig = {
    vacant: { label: '待出租', color: 'bg-blue-100 text-blue-800' },
    occupied: { label: '已入住', color: 'bg-green-100 text-green-800' },
    maintenance: { label: '维修中', color: 'bg-red-100 text-red-800' }
  };
  
  const status = statusConfig[property.status];
  
  return (
    <div 
      className="bg-white border border-slate-200 rounded-lg p-4 hover:shadow-md transition-all cursor-pointer"
      onClick={onClick}
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-semibold text-slate-900">{property.community}</h3>
          <p className="text-sm text-slate-500">{property.unitNumber}</p>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
          {status.label}
        </span>
      </div>
      
      <div className="grid grid-cols-2 gap-2 text-sm mb-3">
        <div className="flex items-center gap-1 text-slate-600">
          <Home size={14} />
          <span>{property.type}</span>
        </div>
        <div className="flex items-center gap-1 text-slate-600">
          <MapPin size={14} />
          <span>{property.area}㎡</span>
        </div>
      </div>
      
      <div className="flex justify-between items-center">
        <div className="text-lg font-bold text-blue-600">¥{property.price}</div>
        {actions && (
          <div className="flex gap-1">
            {actions.map((action, index) => (
              <button
                key={index}
                onClick={(e) => {
                  e.stopPropagation();
                  action.onClick();
                }}
                className="p-1 text-slate-400 hover:text-slate-600 transition-colors"
              >
                {action.icon}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// --- Contract Status ---
interface ContractStatusProps {
  status: 'pending' | 'active' | 'expired' | 'rejected';
  signStatus?: {
    step: 'sent' | 'viewed' | 'signed_tenant' | 'sealed' | 'complete';
    tenantSignTime?: string;
    sealTime?: string;
  };
}

export const ContractStatus: React.FC<ContractStatusProps> = ({ status, signStatus }) => {
  const statusConfig = {
    pending: { label: '签署中', color: 'bg-blue-100 text-blue-800', icon: '⏳' },
    active: { label: '已生效', color: 'bg-green-100 text-green-800', icon: '✅' },
    expired: { label: '已到期', color: 'bg-gray-100 text-gray-800', icon: '📅' },
    rejected: { label: '已拒签', color: 'bg-red-100 text-red-800', icon: '❌' }
  };
  
  const stepLabels = {
    sent: '已发送',
    viewed: '已查看',
    signed_tenant: '租客已签',
    sealed: '平台盖章',
    complete: '签署完成'
  };
  
  const currentStep = signStatus?.step || 'sent';
  const steps = ['sent', 'viewed', 'signed_tenant', 'sealed', 'complete'] as const;
  
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusConfig[status].color}`}>
          {statusConfig[status].icon} {statusConfig[status].label}
        </span>
      </div>
      
      {signStatus && (
        <div className="space-y-2">
          <div className="text-sm font-medium text-slate-700">签署进度</div>
          <div className="flex items-center justify-between text-xs">
            {steps.map((step, index) => (
              <div key={step} className="flex flex-col items-center">
                <div 
                  className={`w-3 h-3 rounded-full border-2 ${
                    steps.indexOf(currentStep) >= index 
                      ? 'border-blue-500 bg-blue-500' 
                      : 'border-slate-300 bg-white'
                  }`}
                ></div>
                <span className="mt-1 text-slate-500">{stepLabels[step]}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};