import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, Unlock, Zap, Battery, BatteryLow, RefreshCw, AlertTriangle, ToggleLeft, ToggleRight, ShieldCheck, Plus, X } from 'lucide-react';
import { Card, Button, Badge, Modal, Input } from '../../../components/UI';
import { api } from '../../../services/api';

const MobileTenantDevices: React.FC = () => {
  const navigate = useNavigate();
  const [devices, setDevices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>({});
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<any>(null);
  const [passwordType, setPasswordType] = useState<'temp' | 'permanent'>('temp');
  const [passwordPhone, setPasswordPhone] = useState('');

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

  const handleRemoteControl = async (device: any, action: 'open' | 'close' | 'power_on' | 'power_off') => {
    setActionLoading(prev => ({ ...prev, [device.id]: true }));
    try {
      const response = await api.iot.remoteControl(device.id, action);
      if (response.success) {
        // Update device status locally
        setDevices(prev => prev.map(d => {
          if (d.id === device.id) {
            const newStatus = d.type === 'lock' ? 
              (action === 'open' ? 'unlocked' : 'locked') :
              (action === 'power_on' ? 'on' : 'off');
            return { ...d, status: newStatus };
          }
          return d;
        }));
      }
    } catch (err) {
      console.error('Failed to control device:', err);
      setError('控制设备失败');
    } finally {
      setActionLoading(prev => ({ ...prev, [device.id]: false }));
    }
  };

  const handleGeneratePassword = async () => {
    if (!selectedDevice || !passwordPhone) {
      setError('请填写完整信息');
      return;
    }

    setActionLoading(prev => ({ ...prev, 'password-modal': true }));
    try {
      const response = await api.iot.generatePassword(selectedDevice.id, {
        type: passwordType,
        phone: passwordPhone,
        start: new Date().toISOString(),
        end: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // Default to 24 hours
      });
      if (response.success) {
        alert(`临时密码已生成：${response.data.pin}\n已发送至 ${passwordPhone}`);
        setIsPasswordModalOpen(false);
        resetPasswordForm();
      }
    } catch (err) {
      console.error('Failed to generate password:', err);
      setError('生成密码失败');
    } finally {
      setActionLoading(prev => ({ ...prev, 'password-modal': false }));
    }
  };

  const resetPasswordForm = () => {
    setPasswordType('temp');
    setPasswordPhone('');
    setSelectedDevice(null);
  };

  const refreshDevices = async () => {
    setIsLoading(true);
    try {
      const response = await api.iot.listDevices();
      if (response.success) {
        setDevices(response.data);
      }
    } catch (err) {
      setError('刷新设备列表失败');
    } finally {
      setIsLoading(false);
    }
  };

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'lock':
        return <Lock size={20} className="text-blue-600" />;
      case 'meter':
        return <Zap size={20} className="text-yellow-600" />;
      case 'light':
        return <Zap size={20} className="text-purple-600" />;
      default:
        return <ShieldCheck size={20} className="text-slate-600" />;
    }
  };

  const getBatteryIcon = (level?: number) => {
    if (!level) return null;
    if (level > 80) return <Battery className="text-green-500" size={16} />;
    if (level > 20) return <Battery className="text-yellow-500" size={16} />;
    return <BatteryLow className="text-red-500" size={16} />;
  };

  if (isLoading) {
    return (
      <div className="bg-slate-50 min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full"></div>
          <p className="text-sm text-slate-500">加载设备列表中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Header */}
      <div className="bg-white p-4 flex items-center gap-3 sticky top-0 z-10 border-b border-slate-100">
        <button onClick={() => navigate(-1)} className="p-1"><ArrowLeft size={20} /></button>
        <h1 className="text-lg font-bold text-slate-900">智能设备</h1>
        <div className="ml-auto">
          <Button variant="ghost" size="sm" onClick={refreshDevices}>
            <RefreshCw size={16} className="animate-spin" />
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 text-xs p-3 mx-4 rounded-lg flex items-center gap-2">
          <AlertTriangle size={14} />
          {error}
          <button onClick={() => setError('')} className="ml-auto"><X size={14} /></button>
        </div>
      )}

      <div className="p-4 space-y-4">
        {/* Device List */}
        <h2 className="text-sm font-bold text-slate-900 mb-3">我的设备</h2>
        <div className="space-y-3">
          {devices.length === 0 ? (
            <div className="bg-white p-8 rounded-xl text-center border-2 border-dashed border-slate-200">
              <ShieldCheck size={48} className="text-slate-300 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-700 mb-2">暂无智能设备</h3>
              <p className="text-sm text-slate-500 mb-4">您的房间尚未配备智能设备</p>
              <Button variant="outline" onClick={() => navigate('/mobile/tenant/services')}>
                申请安装设备
              </Button>
            </div>
          ) : (
            devices.map((device) => {
              const isLock = device.type === 'lock';
              const isMeter = device.type === 'meter';
              const isLight = device.type === 'light';
              const isOnline = device.status === 'online';
              const isLowBat = (device.battery || 0) < 20;

              return (
                <Card key={device.id} className={`p-4 ${!isOnline ? 'opacity-70' : ''}`}>
                  {/* Device Header */}
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${isOnline ? 'bg-blue-50' : 'bg-slate-100'}`}>
                        {getDeviceIcon(device.type)}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800">{device.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge color={isOnline ? 'green' : 'gray'} className="text-[10px]">
                            {isOnline ? '在线' : '离线'}
                          </Badge>
                          {device.battery !== undefined && (
                            <div className="flex items-center gap-1 text-xs">
                              {getBatteryIcon(device.battery)}
                              <span className={isLowBat ? 'text-red-500 font-bold' : 'text-slate-500'}>
                                {device.battery}%
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    {isLight && isOnline && (
                      <button 
                        className="text-slate-500"
                        onClick={() => handleRemoteControl(device, device.status === 'on' ? 'power_off' : 'power_on')}
                      >
                        {device.status === 'on' ? <ToggleRight size={24} className="text-blue-600" /> : <ToggleLeft size={24} />}
                      </button>
                    )}
                  </div>

                  {/* Device Details */}
                  <div className="space-y-3">
                    {isMeter && (
                      <div className="bg-slate-50 p-3 rounded-lg">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-slate-600">当前读数</span>
                          <span className="text-xl font-mono font-bold text-slate-900">{device.reading || 0}</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">
                          上次同步: {device.lastSync || '未知'}
                        </p>
                      </div>
                    )}

                    {/* Device Actions */}
                    <div className="flex gap-2">
                      {isLock && (
                        <>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex-1"
                            onClick={() => handleRemoteControl(device, device.status === 'locked' ? 'open' : 'close')}
                            disabled={!isOnline || actionLoading[device.id]}
                            isLoading={actionLoading[device.id]}
                          >
                            {device.status === 'locked' ? '开门' : '锁门'}
                          </Button>
                          <Button 
                            variant="primary" 
                            size="sm" 
                            className="flex-1"
                            onClick={() => {
                              setSelectedDevice(device);
                              setIsPasswordModalOpen(true);
                            }}
                            disabled={!isOnline}
                          >
                            临时密码
                          </Button>
                        </>
                      )}
                      {isMeter && (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full"
                          onClick={() => { /* Read meter action */ }}
                          disabled={!isOnline || actionLoading[device.id]}
                          isLoading={actionLoading[device.id]}
                        >
                          刷新读数
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>

        {/* Quick Tips */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-sm font-bold text-slate-900 mb-3">使用提示</h3>
          <div className="space-y-2 text-xs text-slate-600">
            <div className="flex items-start gap-2">
              <ShieldCheck size={14} className="text-emerald-500 mt-0.5 flex-shrink-0" />
              <p>智能门锁密码将通过短信发送至您的手机，请注意查收。</p>
            </div>
            <div className="flex items-start gap-2">
              <BatteryLow size={14} className="text-yellow-500 mt-0.5 flex-shrink-0" />
              <p>当设备电量低于20%时，请及时联系管家更换电池。</p>
            </div>
            <div className="flex items-start gap-2">
              <AlertTriangle size={14} className="text-orange-500 mt-0.5 flex-shrink-0" />
              <p>设备离线时，请检查网络连接或联系管家处理。</p>
            </div>
          </div>
        </div>
      </div>

      {/* Password Modal */}
      <Modal
        isOpen={isPasswordModalOpen}
        onClose={() => {
          setIsPasswordModalOpen(false);
          resetPasswordForm();
        }}
        title="生成临时密码"
        footer={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => {
              setIsPasswordModalOpen(false);
              resetPasswordForm();
            }}>
              取消
            </Button>
            <Button 
              onClick={handleGeneratePassword}
              isLoading={actionLoading['password-modal']}
            >
              生成密码
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          {selectedDevice && (
            <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-800">
              <span className="font-bold">设备:</span> {selectedDevice.name} <br/>
              <span className="font-bold">类型:</span> {selectedDevice.type === 'lock' ? '智能门锁' : '其他设备'}
            </div>
          )}

          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">密码类型</label>
              <div className="flex gap-2">
                <button 
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${passwordType === 'temp' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}
                  onClick={() => setPasswordType('temp')}
                >
                  临时密码 (24小时)
                </button>
                <button 
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${passwordType === 'permanent' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}
                  onClick={() => setPasswordType('permanent')}
                >
                  长期密码
                </button>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">接收手机号</label>
              <Input 
                type="tel" 
                placeholder="请输入手机号"
                value={passwordPhone}
                onChange={(e) => setPasswordPhone(e.target.value)}
              />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default MobileTenantDevices;