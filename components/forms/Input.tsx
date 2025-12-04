import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helpText?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({ label, error, helpText, icon, className = '', ...props }) => (
  <div className="w-full">
    {label && <label className="block text-sm font-medium text-slate-700 mb-1">
      {label} {props.required && <span className="text-red-500">*</span>}
    </label>}
    <div className="relative">
      {icon && (
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">
          {icon}
        </div>
      )}
      <input 
        className={`w-full rounded-lg border ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-blue-500 focus:ring-blue-200'} shadow-sm px-3 py-2 text-sm focus:ring-4 focus:ring-opacity-20 transition-all disabled:bg-slate-50 disabled:text-slate-500 ${icon ? 'pl-10' : ''} ${className}`} 
        {...props} 
      />
    </div>
    {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    {helpText && !error && <p className="mt-1 text-xs text-slate-500">{helpText}</p>}
  </div>
);
