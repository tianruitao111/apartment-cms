import React, { useState, useEffect } from 'react';
import { Wifi, Battery, BatteryLow, Lock, Zap, RefreshCw, Key, Power, AlertTriangle, SignalHigh, SignalLow, SignalMedium, FileText, X, Repeat, ArrowRight, ToggleLeft, ToggleRight, Plus, Play, ZapOff, Bell } from 'lucide-react';
import { Card, Button, Badge, Modal, Input, Select, Drawer } from '../components/UI';
import { mockProperties, mockTenants } from '../services/mockData';
import { SmartDevice, DeviceLog } from '../types';
import { api } from '../services/api';

const SmartDevices: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'lock' | 'meter' | 'automation'>('all');
  const [devices, setDevices] = useState<SmartDevice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Interaction States
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>({});
  
  // Modals & Drawers
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<SmartDevice | null>(null);
  const [passwordForm, setPasswordForm] = useState({ type: 'temp', phone: '', startTime: '', endTime: '' });
  
  const [logsDrawerOpen, setLogsDrawerOpen] = useState(false);
  const [deviceLogs, setDeviceLogs] = useState<DeviceLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);

  // Automation Rules State
  const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
  const [rules, setRules] = useState([
      { id: 'R1', name: '租客入住自动下发密码', trigger: 'contract_active', action: 'issue_pwd', status: true },
      { id: 'R2', name: '租金逾期冻结门锁', trigger: 'bill_overdue_7', action: 'freeze_lock', status: false },
      { id: 'R3', name: '退租自动删除权限', trigger: 'contract_end', action: 'clear_pwd', status: true },
      { id: 'R4', name: '低电量报警通知', trigger: 'battery_low_20', action: 'notify_admin', status: true },
  ]);
  const [newRule, setNewRule] = useState({ name: '', trigger: '', action: '' });

  // Fetch Devices
  const fetchDevices = async () => {
      setIsLoading(true);
      try {
          const res = await api.iot.listDevices();
          if (res.success) setDevices(res.data);
      } catch (e) {
          console.error("Failed to load devices");
      } finally {
          setIsLoading(false);
      }
  };

  useEffect(() => {
      fetchDevices();
  }, []);

  const filteredDevices = devices.filter(d => activeTab === 'all' || d.type.includes(activeTab === 'meter' ? 'meter' : 'lock'));

  // --- Helper Icons ---
  const getBatteryIcon = (level?: number) => {
      if (!level) return null;
      if (level > 80) return <Battery className="text-green-500" size={16} />;
      if (level > 20) return <Battery className="text-yellow-500" size={16} />;
      return <BatteryLow className="text-red-500" size={16} />;
  };

  const getSignalIcon = (strength: string) => {
      switch(strength) {
          case 'high': return <SignalHigh size={16} className="text-green-500" />;
          case 'medium': return <SignalMedium size={16} className="text-yellow-500" />;
          default: return <SignalLow size={16} className="text-red-500" />;
      }
  };

  // --- Handlers ---
  const setDeviceLoading = (id: string, isLoading: boolean) => {
      setActionLoading(prev => ({ ...prev, [id]: isLoading }));
  };

  const handleRemoteControl = async (device: SmartDevice, action: 'open' | 'power_off') => {
      const actionName = action === 'open' ? '远程开门' : '远程断电';
      if (!confirm(`确认要对 ${device.name} 执行 ${actionName} 吗？`)) return;

      setDeviceLoading(device.id, true);
      try {
          const res = await api.iot.remoteControl(device.id, action);
          if (res.success) {
              alert(`${actionName} 指令已下发`);
          }
      } catch (e) {
          alert("操作失败");
      } finally {
          setDeviceLoading(device.id, false);
      }
  };

  const handleReadMeter = async (device: SmartDevice) => {
      setDeviceLoading(device.id, true);
      try {
          const res = await api.iot.readMeter(device.id);
          if (res.success) {
              // Update local state
              setDevices(prev => prev.map(d => d.id === device.id ? { ...d, reading: res.data.reading, lastSync: '刚刚' } : d));
          }
      } catch (e) {
          alert("读取失败");
      } finally {
          setDeviceLoading(device.id, false);
      }
  };

  const handleIssuePassword = async () => {
      if (!selectedDevice || !passwordForm.phone) return alert("请填写完整信息");
      
      const btnId = 'modal-submit'; // Mock ID for modal loading
      setDeviceLoading(btnId, true);
      
      try {
          const res = await api.iot.generatePassword(selectedDevice.id, {
              type: passwordForm.type,
              phone: passwordForm.phone,
              start: passwordForm.startTime,
              end: passwordForm.endTime
          });
          if (res.success) {
              alert(`密码生成成功：${res.data.pin}\n已通过短信发送至 ${passwordForm.phone}`);
              setPasswordModalOpen(false);
              setPasswordForm({ type: 'temp', phone: '', startTime: '', endTime: '' });
          }
      } catch (e) {
          alert("生成失败");
      } finally {
          setDeviceLoading(btnId, false);
      }
  };

  const handleViewLogs = async (device: SmartDevice) => {
      setSelectedDevice(device);
      setLogsDrawerOpen(true);
      setLogsLoading(true);
      try {
          const res = await api.iot.getDeviceLogs(device.id);
          if (res.success) {
              setDeviceLogs(res.data);
          }
      } catch (e) {
          console.error("Failed to load logs");
      } finally {
          setLogsLoading(false);
      }
  };

  const toggleRule = (id: string) => {
      setRules(rules.map(r => r.id === id ? { ...r, status: !r.status } : r));
  };

  const handleSaveRule = () => {
      if (!newRule.name || !newRule.trigger || !newRule.action) return alert("请完善规则配置");
      setRules([...rules, { id: `R-${Date.now()}`, ...newRule, status: true }]);
      setIsRuleModalOpen(false);
      setNewRule({ name: '', trigger: '', action: '' });
  };

  // Helper for Rule Display
  const getTriggerLabel = (t: string) => {
      const map: Record<string, string> = {
          'contract_active': '合同生效时',
          'contract_end': '合同结束时',
          'bill_overdue_7': '账单逾期 > 7天',
          'battery_low_20': '设备电量 < 20%',
          'door_open_timeout': '门锁未关 > 5分钟'
      };
      return map[t] || t;
  };

  const getActionLabel = (a: string) => {
      const map: Record<string, string> = {
          'issue_pwd': '下发周期密码',
          'freeze_lock': '冻结门锁权限',
          'clear_pwd': '清空所有密码',
          'notify_admin': '发送短信给管家',
          'power_off': '执行远程断电'
      };
      return map[a] || a;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">智能硬件中心</h1>
          <p className="text-sm text-slate-500 mt-1">设备监控、远程控制与密码管理</p>
        </div>
        {activeTab !== 'automation' && (
            <div className="flex gap-2">
                <Button variant="outline" onClick={fetchDevices} isLoading={isLoading}>
                    <RefreshCw size={18} className="mr-2" /> 同步状态
                </Button>
                <Button variant="primary">
                    + 添加设备
                </Button>
            </div>
        )}
      </div>

      <div className="bg-white p-1 rounded-xl shadow-sm border border-slate-200 w-fit flex">
          {[
              { id: 'all', label: '全部设备' },
              { id: 'lock', label: '智能门锁' },
              { id: 'meter', label: '水电表' },
              { id: 'automation', label: '自动化规则' },
          ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                  activeTab === tab.id 
                    ? 'bg-blue-600 text-white shadow' 
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                  {tab.label}
              </button>
          ))}
      </div>

      {/* Automation Rules Tab */}
      {activeTab === 'automation' ? (
          <div className="space-y-6 animate-in fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {rules.map(rule => (
                      <Card key={rule.id} className="p-6 flex flex-col justify-between hover:shadow-md transition-all group">
                          <div className="flex justify-between items-start mb-4">
                              <div className="flex items-center gap-2">
                                  <div className={`p-2 rounded-lg ${rule.status ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-400'}`}>
                                      <Repeat size={20} />
                                  </div>
                                  <h3 className={`font-bold ${rule.status ? 'text-slate-900' : 'text-slate-400'}`}>{rule.name}</h3>
                              </div>
                              <button 
                                onClick={() => toggleRule(rule.id)}
                                className={`transition-colors ${rule.status ? 'text-green-600' : 'text-slate-300'}`}
                              >
                                  {rule.status ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                              </button>
                          </div>
                          
                          <div className={`flex items-center gap-3 p-3 rounded-lg text-sm border ${rule.status ? 'bg-slate-50 border-slate-100' : 'bg-slate-50/50 border-transparent opacity-60'}`}>
                              <div className="flex-1 text-center">
                                  <p className="text-[10px] text-slate-400 mb-1 font-bold tracking-wider">IF (触发)</p>
                                  <p className="font-medium text-slate-800">{getTriggerLabel(rule.trigger)}</p>
                              </div>
                              <ArrowRight size={16} className="text-slate-300" />
                              <div className="flex-1 text-center">
                                  <p className="text-[10px] text-slate-400 mb-1 font-bold tracking-wider">THEN (执行)</p>
                                  <p className="font-medium text-slate-800">{getActionLabel(rule.action)}</p>
                              </div>
                          </div>
                          
                          <div className="mt-4 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                              <button className="text-xs text-slate-400 hover:text-blue-600">编辑规则</button>
                          </div>
                      </Card>
                  ))}
                  
                  <button 
                    onClick={() => setIsRuleModalOpen(true)}
                    className="border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center text-slate-400 min-h-[200px] hover:border-blue-300 hover:text-blue-500 transition-colors bg-slate-50/50"
                  >
                      <Plus size={32} className="mb-2" />
                      <span>新建联动规则</span>
                  </button>
              </div>
          </div>
      ) : (
          /* Device Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in">
              {filteredDevices.map(device => {
                  const property = mockProperties.find(p => p.id === device.propertyId);
                  const tenant = mockTenants.find(t => t.propertyId === device.propertyId);
                  const isOffline = device.status === 'offline';
                  const isLowBat = (device.battery || 0) < 20;
                  const isBusy = actionLoading[device.id];

                  return (
                      <Card key={device.id} className={`p-0 overflow-hidden border-2 ${isOffline ? 'border-slate-100 opacity-70' : 'border-transparent hover:border-blue-200 transition-colors'}`}>
                          {/* Status Header */}
                          <div className={`px-4 py-3 flex justify-between items-center ${isOffline ? 'bg-slate-100' : 'bg-slate-50'}`}>
                              <div className="flex items-center gap-2">
                                  {device.type === 'lock' ? <Lock size={18} className="text-slate-600" /> : <Zap size={18} className="text-slate-600" />}
                                  <span className="font-bold text-slate-700">{device.brand} {device.type === 'lock' ? '门锁' : '电表'}</span>
                              </div>
                              <div className="flex items-center gap-3">
                                  <div className="flex items-center gap-1" title="电池电量">
                                      {getBatteryIcon(device.battery)}
                                      <span className={`text-xs ${isLowBat ? 'text-red-500 font-bold' : 'text-slate-500'}`}>{device.battery}%</span>
                                  </div>
                                  <div className="flex items-center gap-1" title="信号强度">
                                      {getSignalIcon(device.signalStrength)}
                                  </div>
                                  <Badge color={isOffline ? 'gray' : 'green'}>{isOffline ? '离线' : '在线'}</Badge>
                              </div>
                          </div>

                          {/* Info Body */}
                          <div className="p-4 space-y-4">
                              <div className="flex justify-between items-start">
                                  <div>
                                      <h3 className="font-bold text-lg text-slate-900">{device.name}</h3>
                                      <p className="text-sm text-slate-500 mt-1">
                                          {property ? `${property.community} ${property.unitNumber}` : '未绑定房源'}
                                      </p>
                                  </div>
                                  {device.type.includes('meter') && (
                                      <div className="text-right">
                                          <p className="text-xs text-slate-400">当前读数</p>
                                          <p className="text-xl font-mono font-bold text-slate-900 transition-all">{device.reading}</p>
                                      </div>
                                  )}
                              </div>

                              {isOffline && (
                                  <div className="bg-red-50 text-red-600 text-xs p-2 rounded flex items-center gap-2">
                                      <AlertTriangle size={14} /> 设备已离线，请检查网关。
                                  </div>
                              )}

                              {isLowBat && !isOffline && (
                                  <div className="bg-yellow-50 text-yellow-600 text-xs p-2 rounded flex items-center gap-2">
                                      <BatteryLow size={14} /> 电量过低，请及时更换电池。
                                  </div>
                              )}

                              {/* Actions */}
                              <div className="grid grid-cols-2 gap-3 pt-2">
                                  {device.type === 'lock' ? (
                                      <>
                                          <Button 
                                            variant="outline" 
                                            size="sm" 
                                            onClick={() => handleRemoteControl(device, 'open')}
                                            disabled={isOffline || isBusy}
                                            isLoading={isBusy}
                                          >
                                              <Power size={14} className="mr-1" /> 远程开门
                                          </Button>
                                          <Button 
                                            variant="primary" 
                                            size="sm"
                                            onClick={() => { setSelectedDevice(device); setPasswordModalOpen(true); }}
                                            disabled={isOffline}
                                          >
                                              <Key size={14} className="mr-1" /> 发送密码
                                          </Button>
                                      </>
                                  ) : (
                                      <>
                                          <Button variant="outline" size="sm" disabled={isOffline || isBusy} onClick={() => handleReadMeter(device)} isLoading={isBusy}>
                                              <RefreshCw size={14} className="mr-1" /> 刷新读数
                                          </Button>
                                          <Button variant="danger" size="sm" disabled={isOffline || isBusy} onClick={() => handleRemoteControl(device, 'power_off')} isLoading={isBusy}>
                                              <Power size={14} className="mr-1" /> 远程断电
                                          </Button>
                                      </>
                                  )}
                              </div>
                              
                              <div className="text-xs text-slate-400 flex justify-between items-center pt-2 border-t border-slate-50">
                                  <span>关联: {tenant ? tenant.name : '空置'}</span>
                                  <button 
                                    onClick={() => handleViewLogs(device)}
                                    className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                                  >
                                      <FileText size={12} /> 操作日志
                                  </button>
                              </div>
                          </div>
                      </Card>
                  );
              })}
          </div>
      )}

      {/* Password Modal */}
      <Modal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        title="下发临时密码"
        footer={
            <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setPasswordModalOpen(false)}>取消</Button>
                <Button onClick={handleIssuePassword} isLoading={actionLoading['modal-submit']}>确认发送</Button>
            </div>
        }
      >
          <div className="space-y-4">
              <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-800">
                  <span className="font-bold">设备:</span> {selectedDevice?.name} <br/>
                  <span className="font-bold">房源:</span> {mockProperties.find(p => p.id === selectedDevice?.propertyId)?.community}
              </div>

              <Select 
                label="密码类型"
                value={passwordForm.type}
                onChange={e => setPasswordForm({...passwordForm, type: e.target.value})}
                options={[
                    { label: '临时密码 (看房/保洁/维修)', value: 'temp' },
                    { label: '周期密码 (租客入住)', value: 'permanent' },
                    { label: '一次性密码 (快递/外卖)', value: 'once' }
                ]}
              />

              <Input 
                 label="接收手机号" 
                 placeholder="租客或中介电话" 
                 value={passwordForm.phone}
                 onChange={e => setPasswordForm({...passwordForm, phone: e.target.value})}
              />

              <div className="grid grid-cols-2 gap-4">
                  <Input 
                    type="datetime-local" 
                    label="生效时间" 
                    value={passwordForm.startTime}
                    onChange={e => setPasswordForm({...passwordForm, startTime: e.target.value})}
                  />
                  <Input 
                    type="datetime-local" 
                    label="失效时间" 
                    value={passwordForm.endTime}
                    onChange={e => setPasswordForm({...passwordForm, endTime: e.target.value})}
                  />
              </div>
          </div>
      </Modal>

      {/* Device Logs Drawer */}
      <Drawer
          isOpen={logsDrawerOpen}
          onClose={() => setLogsDrawerOpen(false)}
          title={`${selectedDevice?.name || '设备'} - 操作日志`}
      >
          <div className="space-y-4">
              {logsLoading ? (
                  <div className="text-center py-8 text-slate-400">加载日志中...</div>
              ) : (
                  <div className="relative border-l border-slate-200 ml-3 space-y-6">
                      {deviceLogs.map((log, idx) => (
                          <div key={log.id} className="relative pl-6">
                              <div className={`absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                                  log.type === 'alert' ? 'bg-red-500 shadow-red-200' : 
                                  log.type === 'command' ? 'bg-blue-500 shadow-blue-200' : 'bg-slate-300'
                              } shadow-sm`}></div>
                              <div>
                                  <p className="text-sm font-bold text-slate-900">{log.content}</p>
                                  <div className="flex items-center gap-2 mt-1">
                                      <Badge color="gray" className="text-[10px] px-1.5 py-0">{log.operator}</Badge>
                                      <span className="text-xs text-slate-400">{log.timestamp}</span>
                                  </div>
                              </div>
                          </div>
                      ))}
                      {deviceLogs.length === 0 && (
                          <p className="text-sm text-slate-400 pl-6">暂无日志记录</p>
                      )}
                  </div>
              )}
          </div>
      </Drawer>

      {/* New Rule Modal */}
      <Modal
        isOpen={isRuleModalOpen}
        onClose={() => setIsRuleModalOpen(false)}
        title="配置自动化规则"
        footer={
            <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setIsRuleModalOpen(false)}>取消</Button>
                <Button onClick={handleSaveRule}>保存规则</Button>
            </div>
        }
      >
          <div className="space-y-6">
              <div className="bg-purple-50 p-4 rounded-xl border border-purple-100 text-sm text-purple-800 leading-relaxed">
                  <p className="font-bold flex items-center gap-2 mb-1"><Zap size={16} /> 自动化说明</p>
                  配置 "当 [事件] 发生时，自动执行 [动作]"。
                  <br/>建议在配置前仔细核对条件，避免误操作。
              </div>

              <Input 
                label="规则名称" 
                placeholder="如：欠费自动断电"
                value={newRule.name}
                onChange={e => setNewRule({...newRule, name: e.target.value})} 
              />

              <div className="space-y-4">
                  <div className="relative">
                      <div className="absolute left-4 top-8 bottom-0 w-0.5 bg-slate-100 -z-10"></div>
                      <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm relative">
                          <div className="absolute -left-2 top-4 w-4 h-4 bg-slate-900 rounded-full border-2 border-white shadow"></div>
                          <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">IF (触发条件)</label>
                          <Select 
                            value={newRule.trigger}
                            onChange={e => setNewRule({...newRule, trigger: e.target.value})}
                            options={[
                                { label: '请选择触发条件', value: '' },
                                { label: '合同状态变更为 [生效]', value: 'contract_active' },
                                { label: '合同状态变更为 [结束]', value: 'contract_end' },
                                { label: '账单逾期超过 7 天', value: 'bill_overdue_7' },
                                { label: '设备电量低于 20%', value: 'battery_low_20' },
                                { label: '门锁未关超过 5 分钟', value: 'door_open_timeout' },
                            ]}
                          />
                      </div>
                  </div>

                  <div className="flex justify-center -my-2 relative z-10">
                      <div className="bg-slate-100 p-1.5 rounded-full text-slate-400">
                          <ArrowRight size={16} className="rotate-90" />
                      </div>
                  </div>

                  <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm relative">
                      <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">THEN (执行动作)</label>
                      <Select 
                        value={newRule.action}
                        onChange={e => setNewRule({...newRule, action: e.target.value})}
                        options={[
                            { label: '请选择执行动作', value: '' },
                            { label: '下发周期密码 (短信通知)', value: 'issue_pwd' },
                            { label: '清空所有密码权限', value: 'clear_pwd' },
                            { label: '冻结门锁 (禁止开门)', value: 'freeze_lock' },
                            { label: '远程断电', value: 'power_off' },
                            { label: '发送告警短信给管家', value: 'notify_admin' },
                        ]}
                      />
                  </div>
              </div>
          </div>
      </Modal>
    </div>
  );
};

export default SmartDevices;