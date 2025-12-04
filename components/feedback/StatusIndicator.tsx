import React from 'react';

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
