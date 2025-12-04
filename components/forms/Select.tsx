import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { label: string; value: string | number }[];
}

export const Select: React.FC<SelectProps> = ({ label, error, options, className = '', ...props }) => (
  <div className="w-full">
    {label && <label className="block text-sm font-medium text-slate-700 mb-1">
      {label} {props.required && <span className="text-red-500">*</span>}
    </label>}
    <select 
      className={`w-full rounded-lg border ${error ? 'border-red-300' : 'border-slate-300'} shadow-sm px-3 py-2 text-sm focus:ring-4 focus:ring-blue-200 focus:border-blue-500 transition-all bg-white ${className}`} 
      {...props}
    >
      <option value="" disabled>请选择</option>
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
    {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
  </div>
);
