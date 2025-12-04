import React from 'react';
import { Home, MapPin } from 'lucide-react';

// --- Property Card ---
interface QuickAction {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
}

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
