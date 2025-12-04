import React from 'react';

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
                  className={`w-3 h-3 rounded-full border-2 ${steps.indexOf(currentStep) >= index ? 'border-blue-500 bg-blue-500' : 'border-slate-300 bg-white'}`}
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
