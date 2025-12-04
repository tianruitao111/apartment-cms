import React from 'react';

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
