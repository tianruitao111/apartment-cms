
import React, { useState, useEffect } from 'react';
import { Lock, Unlock, Zap, Droplets, ChevronRight, Bell, ShieldCheck, CreditCard, Wrench, PenTool, AlertTriangle } from 'lucide-react';
import { Card, Button, Badge } from '../../../components/UI';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../services/api';

const MobileTenantHome: React.FC = () => {
  const navigate = useNavigate();
  const [lockState, setLockState] = useState<'locked' | 'unlocked'>('locked');
  const [isProcessing, setIsProcessing] = useState(false);
  const [devices, setDevices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Mock Pending Contract State
  const hasPendingContract = true;

  // Fetch tenant's devices
  useEffect(() => {
    const fetchDevices = async () => {
      try {
        setIsLoading(true);
        const response = await api.iot.listDevices();
        if (response.success) {
          setDevices(response.data);
        }
      } catch (err) {
        setError('获取设备列表失败');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDevices();
  }, []);

  const toggleLock = async () => {
    setIsProcessing(true);
    try {
      // Find the lock device
      const lockDevice = devices.find(device => device.type === 'lock');
      if (lockDevice) {
        const action = lockState === 'locked' ? 'open' : 'close';
        const response = await api.iot.remoteControl(lockDevice.id, action);
        if (response.success) {
          setLockState(prev => prev === 'locked' ? 'unlocked' : 'locked');
        }
      }
    } catch (err) {
      console.error('Failed to control lock:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6 p-4">
      {/* Header */}
      <div className="flex justify-between items-center">
         <div>
             <h1 className="text-xl font-bold text-slate-900">阳光花园 3-2-101</h1>
             <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                 <ShieldCheck size={12} className="text-emerald-500"/> 已认证租客
             </p>
         </div>
         <div className="w-8 h-8 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden">
             <img src="https://picsum.photos/100" alt="Avatar" />
         </div>
      </div>

      {/* Pending Contract Alert (High Priority) */}
      {hasPendingContract && (
          <div 
            onClick={() => navigate('/mobile/tenant/contract/123')}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-4 text-white shadow-lg shadow-blue-200 relative overflow-hidden cursor-pointer animate-in slide-in-from-top-4"
          >
              <div className="relative z-10 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                      <div className="bg-white/20 p-2 rounded-lg">
                          <PenTool size={20} />
                      </div>
                      <div>
                          <h3 className="font-bold text-lg">待签署合同</h3>
                          <p className="text-blue-100 text-xs mt-0.5">请在 23:59 前完成签署</p>
                      </div>
                  </div>
                  <div className="bg-white text-blue-600 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1">
                      去签署 <ChevronRight size={12} />
                  </div>
              </div>
              <div className="absolute -right-4 -bottom-8 opacity-20">
                  <FileTextIcon size={100} />
              </div>
          </div>
      )}

      {/* Smart Lock Card */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 text-center relative overflow-hidden">
          <div className="absolute top-4 right-4 flex gap-2">
              <div className="flex items-center gap-1 text-[10px] text-slate-400 bg-slate-50 px-2 py-1 rounded-full">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div> 在线
              </div>
          </div>
          
          <div className="mb-4">
              <h2 className="text-slate-500 text-sm font-medium">智能门锁</h2>
              <p className="text-xs text-slate-400 mt-1">电量 85%</p>
          </div>

          <button 
            onClick={toggleLock}
            disabled={isProcessing}
            className={`w-32 h-32 rounded-full mx-auto flex items-center justify-center shadow-xl transition-all active:scale-95 ${
                lockState === 'locked' 
                ? 'bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-emerald-200' 
                : 'bg-slate-100 text-slate-400 inner-shadow'
            }`}
          >
              {isProcessing ? (
                  <div className="animate-spin w-8 h-8 border-4 border-white border-t-transparent rounded-full"></div>
              ) : (
                  lockState === 'locked' ? <Lock size={40} /> : <Unlock size={40} />
              )}
          </button>
          
          <p className="mt-4 text-sm font-bold text-slate-700">
              {isProcessing ? '正在连接...' : lockState === 'locked' ? '点击开门' : '门已开启'}
          </p>
          <p className="text-xs text-slate-400 mt-1">长按生成临时密码</p>
      </div>

      {/* Bill Alert */}
      <div className="bg-orange-50 rounded-xl p-4 flex items-center justify-between border border-orange-100 cursor-pointer" onClick={() => navigate('/mobile/tenant/wallet')}>
          <div className="flex gap-3 items-center">
              <div className="bg-orange-100 p-2 rounded-full text-orange-600">
                  <CreditCard size={20} />
              </div>
              <div>
                  <p className="text-sm font-bold text-orange-900">11月账单待支付</p>
                  <p className="text-xs text-orange-700/70">截止日期: 11月05日</p>
              </div>
          </div>
          <div className="text-right">
              <p className="text-lg font-bold text-orange-600">¥ 4,820</p>
              <span className="text-xs text-orange-400 flex items-center justify-end">立即支付 <ChevronRight size={12}/></span>
          </div>
      </div>

      {/* Quick Services */}
      <div>
          <h3 className="font-bold text-slate-900 mb-3">生活服务</h3>
          <div className="grid grid-cols-2 gap-3">
              <Card className="p-3 flex items-center gap-3 hover:bg-slate-50 cursor-pointer" onClick={() => navigate('/mobile/tenant/services')}>
                  <div className="bg-blue-50 p-2 rounded-lg text-blue-600"><Wrench size={18}/></div>
                  <div>
                      <p className="text-sm font-bold">在线报修</p>
                      <p className="text-[10px] text-slate-400">维修/安装/保洁</p>
                  </div>
              </Card>
              <Card className="p-3 flex items-center gap-3 hover:bg-slate-50 cursor-pointer" onClick={() => navigate('/mobile/tenant/devices')}>
                  <div className="bg-purple-50 p-2 rounded-lg text-purple-600"><Zap size={18}/></div>
                  <div>
                      <p className="text-sm font-bold">智能设备</p>
                      <p className="text-[10px] text-slate-400">设备管理</p>
                  </div>
              </Card>
          </div>
      </div>

      {/* Device List Preview */}
      {!isLoading && devices.length > 0 && (
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
              <h3 className="font-bold text-slate-900 mb-3">我的设备</h3>
              <div className="space-y-2">
                  {devices.slice(0, 3).map((device) => (
                      <div key={device.id} className="flex justify-between items-center p-3 rounded-lg bg-slate-50">
                          <div className="flex items-center gap-3">
                              <div className="bg-blue-50 p-2 rounded-full">
                                  {device.type === 'lock' ? <Lock size={16} className="text-blue-600" /> : <Zap size={16} className="text-yellow-600" />}
                              </div>
                              <div>
                                  <p className="text-sm font-medium">{device.name}</p>
                                  <p className="text-xs text-slate-400">{device.status}</p>
                              </div>
                          </div>
                          <Badge color={device.status === 'online' ? 'green' : 'gray'}>{device.status}</Badge>
                      </div>
                  ))}
              </div>
              <button 
                onClick={() => navigate('/mobile/tenant/devices')}
                className="w-full text-center text-blue-600 text-sm font-medium mt-3 py-2 border-t border-slate-100"
              >
                  查看全部设备 <ChevronRight size={14} className="inline ml-1" />
              </button>
          </div>
      )}
    </div>
  );
};

const FileTextIcon = ({size}: {size:number}) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
);

export default MobileTenantHome;
