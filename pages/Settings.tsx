

import React, { useState } from 'react';
import { Shield, UserPlus, Building, CreditCard, Bell, Lock, Save, Upload, AlertTriangle, FileText, Briefcase, FileCheck, Receipt, Cpu, Globe, Image as ImageIcon, Key, Server } from 'lucide-react';
import { Card, Button, Badge, Input, Select, Modal } from '../components/UI';
import { mockEmployees } from '../services/mockData';

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'company' | 'business' | 'finance' | 'iot' | 'employees' | 'integrations'>('company');
  const [isAddEmployeeOpen, setIsAddEmployeeOpen] = useState(false);

  // --- 1. 企业信息 (Company Info) ---
  const [companyInfo, setCompanyInfo] = useState({
      name: '寓见未来公寓管理有限公司',
      address: '北京市朝阳区望京SOHO T1-1205',
      contact: '010-88886666',
      logo: 'https://picsum.photos/100/100',
      stamp: '', // Seal image
      // New: Corporate Bank Account
      bankName: '招商银行北京望京支行',
      accountName: '寓见未来公寓管理有限公司',
      accountNumber: '1109 8888 7777 6655'
  });

  // --- 2. 业务规则 (Business Rules) ---
  const [businessConfig, setBusinessConfig] = useState({
      defaultLeaseTerm: 12, // Months
      defaultDeposit: '1_3', // 押一付三
      esignProvider: 'tsign', // 腾讯电子签
      contractAutoSeal: true, // 合同审核通过后自动盖章
      reservationHoldHours: 24, // 定金保留时长
      forceRealName: true, // 强制实名
      allowSublet: false // 允许转租
  });

  // --- 3. 财务配置 (Finance Config) ---
  const [financeConfig, setFinanceConfig] = useState({
      // Wechat
      paymentWechatAppId: 'wx8888888888888888',
      paymentWechatMchId: '1234567890',
      // Alipay (New)
      alipayEnabled: false,
      alipayAppId: '',
      // Late Fee
      lateFeeEnabled: true,
      lateFeeRate: 0.5, // 0.5% per day
      lateFeeStartDay: 3, // Start after 3 days overdue
      autoRemindDays: [7, 3, 0, -1], // Days before/after due date
      // Invoice (New)
      invoiceEnabled: true,
      invoiceProvider: 'nuonuo', // 诺诺发票
      taxId: '91110105MA00000000'
  });

  // --- 4. 智能硬件 (IoT) ---
  const [iotConfig, setIotConfig] = useState({
      provider: 'tuya',
      accessId: 'ty123456***',
      accessSecret: '******',
      autoFreezeLock: true // Freeze lock if rent overdue
  });

  // --- 5. 外部集成 (Integrations) ---
  const [integrationConfig, setIntegrationConfig] = useState({
      // Fingerprint Browser
      browserProvider: 'adspower',
      browserEndpoint: 'http://127.0.0.1:50325',
      browserApiKey: '',
      
      // LLM (DeepSeek, etc.)
      llmProvider: 'deepseek',
      llmApiKey: '',
      llmBaseUrl: 'https://api.deepseek.com/v1',
      llmModel: 'deepseek-chat',

      // Image Generation (Jimeng, etc.)
      imageProvider: 'jimeng',
      imageApiKey: '',
      imageApiSecret: ''
  });

  const handleSaveConfig = () => {
      // Simulate API call
      alert("配置已保存，系统规则即时生效");
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold text-slate-900">系统设置</h1>
            <p className="text-sm text-slate-500 mt-1">配置企业信息、业务规则及底层服务接口</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Navigation */}
          <Card className="w-full lg:w-64 h-fit p-2 flex flex-row lg:flex-col overflow-x-auto shrink-0">
              {[
                  { id: 'company', label: '企业信息', icon: Building },
                  { id: 'business', label: '业务规则', icon: Briefcase },
                  { id: 'finance', label: '财务与收款', icon: CreditCard },
                  { id: 'iot', label: '智能硬件', icon: Lock },
                  { id: 'employees', label: '团队与权限', icon: Shield },
                  { id: 'integrations', label: '外部集成 (AI)', icon: Cpu },
              ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id as any)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                        activeTab === item.id 
                        ? 'bg-blue-50 text-blue-600' 
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                      <item.icon size={18} />
                      {item.label}
                  </button>
              ))}
          </Card>

          {/* Main Content Area */}
          <div className="flex-1 min-w-0">
              
              {/* ================= 1. COMPANY INFO ================= */}
              {activeTab === 'company' && (
                  <Card className="p-6 space-y-6 animate-in fade-in">
                      <div className="border-b border-slate-100 pb-4 mb-4">
                          <h2 className="text-lg font-bold text-slate-900">企业主体信息</h2>
                          <p className="text-xs text-slate-500 mt-1">用于合同打印抬头、对外展示及实名认证</p>
                      </div>

                      <div className="flex flex-col md:flex-row items-start gap-6">
                          <div className="shrink-0 text-center mx-auto md:mx-0">
                              <div className="w-24 h-24 rounded-xl bg-slate-100 border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 cursor-pointer hover:border-blue-400 hover:text-blue-500 transition-colors mb-2 overflow-hidden relative group">
                                  {companyInfo.logo ? <img src={companyInfo.logo} className="w-full h-full object-cover" /> : <Upload size={24} />}
                                  <div className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs">更换</div>
                              </div>
                              <span className="text-xs text-slate-500">企业Logo</span>
                          </div>
                          <div className="flex-1 space-y-4 w-full">
                              <Input 
                                label="企业名称 (合同甲方)" 
                                value={companyInfo.name} 
                                onChange={e => setCompanyInfo({...companyInfo, name: e.target.value})}
                              />
                              <Input 
                                label="经营地址" 
                                value={companyInfo.address} 
                                onChange={e => setCompanyInfo({...companyInfo, address: e.target.value})}
                              />
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <Input 
                                    label="对外联系电话" 
                                    value={companyInfo.contact} 
                                    onChange={e => setCompanyInfo({...companyInfo, contact: e.target.value})}
                                  />
                                  <Input label="统一社会信用代码" placeholder="91110105..." />
                              </div>
                          </div>
                      </div>

                      <div className="pt-6 border-t border-slate-100">
                          <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                              <Building size={16} /> 对公账户信息
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl">
                              <Input 
                                label="开户银行" 
                                value={companyInfo.bankName} 
                                onChange={e => setCompanyInfo({...companyInfo, bankName: e.target.value})}
                                className="bg-white"
                              />
                              <Input 
                                label="账户名称" 
                                value={companyInfo.accountName} 
                                onChange={e => setCompanyInfo({...companyInfo, accountName: e.target.value})}
                                className="bg-white"
                              />
                              <div className="md:col-span-2">
                                  <Input 
                                    label="银行账号" 
                                    value={companyInfo.accountNumber} 
                                    onChange={e => setCompanyInfo({...companyInfo, accountNumber: e.target.value})}
                                    className="bg-white font-mono"
                                  />
                              </div>
                          </div>
                      </div>

                      <div className="pt-6 border-t border-slate-100">
                          <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                              <FileCheck size={16} /> 电子印章管理
                          </h3>
                          <div className="flex gap-4 items-center p-4 bg-slate-50 rounded-xl border border-slate-200 border-dashed">
                              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                                  <FileText size={20} className="text-red-500" />
                              </div>
                              <div className="flex-1">
                                  <p className="text-sm font-medium text-slate-900">合同专用章.png</p>
                                  <p className="text-xs text-slate-500">已上传，将自动盖章于电子合同</p>
                              </div>
                              <Button size="sm" variant="outline">重新上传</Button>
                          </div>
                      </div>

                      <div className="flex justify-end pt-4">
                          <Button onClick={handleSaveConfig}><Save size={16} className="mr-2"/> 保存设置</Button>
                      </div>
                  </Card>
              )}

              {/* ================= 2. BUSINESS RULES (NEW) ================= */}
              {activeTab === 'business' && (
                  <Card className="p-6 space-y-6 animate-in fade-in">
                      <div className="border-b border-slate-100 pb-4 mb-4">
                          <h2 className="text-lg font-bold text-slate-900">业务规则配置</h2>
                          <p className="text-xs text-slate-500 mt-1">定义租房流程、合同条款默认值及风控策略</p>
                      </div>
                      
                      {/* Contract Settings */}
                      <div className="space-y-4">
                          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                              <FileText size={16} className="text-blue-600" /> 合同与签署
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <Select 
                                label="电子签章服务商"
                                value={businessConfig.esignProvider}
                                onChange={e => setBusinessConfig({...businessConfig, esignProvider: e.target.value})}
                                options={[
                                    { label: '腾讯电子签 (推荐)', value: 'tsign' },
                                    { label: 'e签宝', value: 'esign' },
                                    { label: '法大大', value: 'fadada' }
                                ]}
                              />
                              <Select 
                                label="默认租期"
                                value={businessConfig.defaultLeaseTerm}
                                onChange={e => setBusinessConfig({...businessConfig, defaultLeaseTerm: parseInt(e.target.value)})}
                                options={[
                                    { label: '6 个月', value: 6 },
                                    { label: '12 个月 (1年)', value: 12 },
                                    { label: '24 个月 (2年)', value: 24 }
                                ]}
                              />
                              <Select 
                                label="默认押金方式"
                                value={businessConfig.defaultDeposit}
                                onChange={e => setBusinessConfig({...businessConfig, defaultDeposit: e.target.value})}
                                options={[
                                    { label: '押一付一', value: '1_1' },
                                    { label: '押一付三', value: '1_3' },
                                    { label: '押二付一', value: '2_1' }
                                ]}
                              />
                              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 mt-1">
                                  <div className="flex flex-col">
                                      <span className="text-sm font-medium">审核通过后自动盖章</span>
                                      <span className="text-xs text-slate-400">租客签署后，系统自动加盖企业公章</span>
                                  </div>
                                  <input 
                                    type="checkbox" 
                                    checked={businessConfig.contractAutoSeal} 
                                    onChange={e => setBusinessConfig({...businessConfig, contractAutoSeal: e.target.checked})}
                                    className="w-5 h-5 text-blue-600 rounded" 
                                  />
                              </div>
                          </div>
                      </div>

                      <div className="border-t border-slate-100 pt-6 space-y-4">
                          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                              <Shield size={16} className="text-orange-500" /> 运营风控
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <Input 
                                type="number"
                                label="房源预定保留时长 (小时)"
                                value={businessConfig.reservationHoldHours}
                                onChange={e => setBusinessConfig({...businessConfig, reservationHoldHours: parseInt(e.target.value)})}
                                helpText="超时未签约支付，房源将自动释放"
                              />
                              
                              <div className="space-y-3 pt-1">
                                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                                      <div className="flex flex-col">
                                          <span className="text-sm font-medium">强制实名认证</span>
                                          <span className="text-xs text-slate-400">租客必须上传身份证并通过人脸识别</span>
                                      </div>
                                      <input 
                                        type="checkbox" 
                                        checked={businessConfig.forceRealName} 
                                        onChange={e => setBusinessConfig({...businessConfig, forceRealName: e.target.checked})}
                                        className="w-5 h-5 text-blue-600 rounded" 
                                      />
                                  </div>
                                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                                      <div className="flex flex-col">
                                          <span className="text-sm font-medium">允许租客转租</span>
                                          <span className="text-xs text-slate-400">开启后租客可在小程序发起转租申请</span>
                                      </div>
                                      <input 
                                        type="checkbox" 
                                        checked={businessConfig.allowSublet} 
                                        onChange={e => setBusinessConfig({...businessConfig, allowSublet: e.target.checked})}
                                        className="w-5 h-5 text-blue-600 rounded" 
                                      />
                                  </div>
                              </div>
                          </div>
                      </div>

                      <div className="flex justify-end pt-4">
                          <Button onClick={handleSaveConfig}><Save size={16} className="mr-2"/> 保存设置</Button>
                      </div>
                  </Card>
              )}

              {/* ================= 3. FINANCE CONFIG ================= */}
              {activeTab === 'finance' && (
                  <div className="space-y-6 animate-in fade-in">
                      <Card className="p-6">
                          <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                              <CreditCard size={20} className="text-emerald-600" /> 在线支付配置
                          </h2>
                          
                          <div className="space-y-6">
                              {/* WeChat Pay */}
                              <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/50">
                                  <div className="flex items-center justify-between mb-4">
                                      <h3 className="font-bold text-slate-900 flex items-center gap-2">
                                          <div className="w-6 h-6 rounded bg-emerald-500 text-white flex items-center justify-center text-xs">微</div>
                                          微信支付 (WeChat Pay)
                                      </h3>
                                      <Badge color="green">已启用</Badge>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <Input 
                                        label="AppID" 
                                        value={financeConfig.paymentWechatAppId}
                                        onChange={e => setFinanceConfig({...financeConfig, paymentWechatAppId: e.target.value})}
                                        className="bg-white"
                                      />
                                      <Input 
                                        label="商户号 (MCHID)" 
                                        value={financeConfig.paymentWechatMchId}
                                        onChange={e => setFinanceConfig({...financeConfig, paymentWechatMchId: e.target.value})}
                                        className="bg-white"
                                      />
                                      <div className="md:col-span-2">
                                          <Input label="API v3 密钥" type="password" value="************************" disabled className="bg-slate-100" />
                                      </div>
                                  </div>
                              </div>

                              {/* Alipay */}
                              <div className="p-4 rounded-xl border border-blue-100 bg-blue-50/50">
                                  <div className="flex items-center justify-between mb-4">
                                      <h3 className="font-bold text-slate-900 flex items-center gap-2">
                                          <div className="w-6 h-6 rounded bg-blue-500 text-white flex items-center justify-center text-xs">支</div>
                                          支付宝 (Alipay)
                                      </h3>
                                      <label className="relative inline-flex items-center cursor-pointer">
                                          <input 
                                            type="checkbox" 
                                            className="sr-only peer" 
                                            checked={financeConfig.alipayEnabled} 
                                            onChange={e => setFinanceConfig({...financeConfig, alipayEnabled: e.target.checked})} 
                                          />
                                          <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                                      </label>
                                  </div>
                                  {financeConfig.alipayEnabled && (
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in">
                                          <Input 
                                            label="AppID" 
                                            value={financeConfig.alipayAppId}
                                            onChange={e => setFinanceConfig({...financeConfig, alipayAppId: e.target.value})}
                                            className="bg-white"
                                            placeholder="2021..."
                                          />
                                          <Input label="应用私钥" type="password" placeholder="RSA2 Private Key" className="bg-white" />
                                      </div>
                                  )}
                              </div>
                          </div>
                      </Card>

                      <Card className="p-6">
                          <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                              <Receipt size={20} className="text-purple-600" /> 发票与税务
                          </h2>
                          <div className="flex items-center justify-between mb-4">
                               <div>
                                   <p className="font-medium text-slate-900">启用电子发票功能</p>
                                   <p className="text-xs text-slate-500">允许租客在小程序端自助申请开具普票/专票</p>
                               </div>
                               <label className="relative inline-flex items-center cursor-pointer">
                                  <input 
                                    type="checkbox" 
                                    className="sr-only peer" 
                                    checked={financeConfig.invoiceEnabled} 
                                    onChange={e => setFinanceConfig({...financeConfig, invoiceEnabled: e.target.checked})} 
                                  />
                                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
                               </label>
                          </div>
                          {financeConfig.invoiceEnabled && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl">
                                  <Select 
                                    label="发票服务商"
                                    value={financeConfig.invoiceProvider}
                                    onChange={e => setFinanceConfig({...financeConfig, invoiceProvider: e.target.value})}
                                    options={[
                                        { label: '诺诺发票', value: 'nuonuo' },
                                        { label: '百望云', value: 'baiwang' }
                                    ]}
                                    className="bg-white"
                                  />
                                  <Input 
                                    label="企业税号" 
                                    value={financeConfig.taxId}
                                    onChange={e => setFinanceConfig({...financeConfig, taxId: e.target.value})}
                                    className="bg-white"
                                  />
                              </div>
                          )}
                      </Card>

                      <Card className="p-6">
                          <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                              <AlertTriangle size={20} className="text-orange-500" /> 催收与滞纳金规则
                          </h2>
                          <div className="space-y-6">
                              <div className="flex items-center justify-between">
                                  <div>
                                      <p className="font-medium text-slate-900">启用自动滞纳金</p>
                                      <p className="text-xs text-slate-500">开启后，系统将在账单逾期指定天数后自动追加费用</p>
                                  </div>
                                  <label className="relative inline-flex items-center cursor-pointer">
                                      <input type="checkbox" className="sr-only peer" checked={financeConfig.lateFeeEnabled} onChange={e => setFinanceConfig({...financeConfig, lateFeeEnabled: e.target.checked})} />
                                      <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                                  </label>
                              </div>

                              {financeConfig.lateFeeEnabled && (
                                  <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-xl">
                                      <div className="flex items-center gap-2">
                                          <span className="text-sm">逾期超过</span>
                                          <input 
                                            type="number" 
                                            className="w-16 border-slate-300 rounded text-center py-1" 
                                            value={financeConfig.lateFeeStartDay}
                                            onChange={e => setFinanceConfig({...financeConfig, lateFeeStartDay: parseInt(e.target.value)})}
                                          />
                                          <span className="text-sm">天开始计算</span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                          <span className="text-sm">每日加收本金的</span>
                                          <input 
                                            type="number" 
                                            className="w-16 border-slate-300 rounded text-center py-1" 
                                            step="0.1"
                                            value={financeConfig.lateFeeRate}
                                            onChange={e => setFinanceConfig({...financeConfig, lateFeeRate: parseFloat(e.target.value)})}
                                          />
                                          <span className="text-sm">%</span>
                                      </div>
                                  </div>
                              )}

                              <div>
                                  <label className="block text-sm font-medium text-slate-700 mb-2">自动催租提醒 (短信/微信)</label>
                                  <div className="flex gap-2 flex-wrap">
                                      {financeConfig.autoRemindDays.map((day, i) => (
                                          <Badge key={i} color="blue" className="px-3 py-1">
                                              {day > 0 ? `提前 ${day} 天` : day === 0 ? '到期当天' : `逾期 ${Math.abs(day)} 天`}
                                          </Badge>
                                      ))}
                                      <button className="text-xs text-blue-600 underline ml-2">修改策略</button>
                                  </div>
                              </div>
                          </div>
                      </Card>
                      <div className="flex justify-end pt-4">
                          <Button onClick={handleSaveConfig}><Save size={16} className="mr-2"/> 保存设置</Button>
                      </div>
                  </div>
              )}

              {/* ================= 4. IOT CONFIG ================= */}
              {activeTab === 'iot' && (
                  <Card className="p-6 animate-in fade-in">
                      <div className="flex justify-between items-start mb-6">
                           <div>
                               <h2 className="text-lg font-bold text-slate-900">智能硬件接入</h2>
                               <p className="text-xs text-slate-500 mt-1">支持智能门锁、智能电表的数据同步与远程控制</p>
                           </div>
                           <Badge color="green">运行正常</Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                          <div className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${iotConfig.provider === 'tuya' ? 'border-blue-500 bg-blue-50' : 'border-slate-200'}`} onClick={() => setIotConfig({...iotConfig, provider: 'tuya'})}>
                              <div className="flex items-center justify-between mb-2">
                                  <span className="font-bold text-slate-900">涂鸦智能 (Tuya)</span>
                                  {iotConfig.provider === 'tuya' && <div className="w-3 h-3 rounded-full bg-blue-500"></div>}
                              </div>
                              <p className="text-xs text-slate-500">支持市面上90%的智能门锁与电表设备，稳定性高。</p>
                          </div>
                          <div className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${iotConfig.provider === 'ttl' ? 'border-blue-500 bg-blue-50' : 'border-slate-200'}`} onClick={() => setIotConfig({...iotConfig, provider: 'ttl'})}>
                              <div className="flex items-center justify-between mb-2">
                                  <span className="font-bold text-slate-900">通通锁 (TTLock)</span>
                                  {iotConfig.provider === 'ttl' && <div className="w-3 h-3 rounded-full bg-blue-500"></div>}
                              </div>
                              <p className="text-xs text-slate-500">专注于蓝牙/网关门锁，适合分散式公寓。</p>
                          </div>
                      </div>

                      <div className="space-y-4 max-w-lg">
                          <Input 
                             label="平台 Access ID" 
                             value={iotConfig.accessId} 
                             onChange={e => setIotConfig({...iotConfig, accessId: e.target.value})}
                          />
                          <Input 
                             label="平台 Access Secret" 
                             type="password"
                             value={iotConfig.accessSecret}
                             onChange={e => setIotConfig({...iotConfig, accessSecret: e.target.value})}
                          />
                          <div className="flex justify-end">
                              <Button variant="outline" size="sm">测试连接</Button>
                          </div>
                      </div>

                      <div className="mt-8 pt-6 border-t border-slate-100">
                          <h3 className="font-bold text-slate-900 mb-4">自动化联动规则</h3>
                          <div className="space-y-3">
                              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                  <span className="text-sm font-medium">办理入住时自动下发门锁密码</span>
                                  <input type="checkbox" defaultChecked className="toggle-checkbox" />
                              </div>
                              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                  <div className="flex flex-col">
                                      <span className="text-sm font-medium">租金逾期自动冻结门锁</span>
                                      <span className="text-xs text-red-500">高风险操作，请在合同中注明条款</span>
                                  </div>
                                  <label className="relative inline-flex items-center cursor-pointer">
                                      <input type="checkbox" className="sr-only peer" checked={iotConfig.autoFreezeLock} onChange={e => setIotConfig({...iotConfig, autoFreezeLock: e.target.checked})} />
                                      <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-red-500"></div>
                                  </label>
                              </div>
                          </div>
                      </div>
                  </Card>
              )}

              {/* ================= 5. EMPLOYEES ================= */}
              {activeTab === 'employees' && (
                  <div className="space-y-6 animate-in fade-in">
                      <div className="flex justify-between items-center p-4 bg-blue-50 border border-blue-100 rounded-xl">
                         <div className="flex gap-3">
                            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg h-fit">
                                <Shield size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-blue-900">权限说明</h3>
                                <p className="text-sm text-blue-700 mt-1">
                                    • 管理员：拥有所有模块的增删改查权限<br/>
                                    • 运营专员：房源/租客/合同管理，不可查看财务<br/>
                                    • 维修/保洁：仅访问移动端任务工单界面
                                </p>
                            </div>
                         </div>
                         <Button onClick={() => setIsAddEmployeeOpen(true)}>+ 新增员工</Button>
                      </div>

                      <Card>
                        <table className="w-full text-left">
                          <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                            <tr>
                              <th className="px-6 py-4">员工姓名</th>
                              <th className="px-6 py-4">角色权限</th>
                              <th className="px-6 py-4">手机号</th>
                              <th className="px-6 py-4">最近登录</th>
                              <th className="px-6 py-4">状态</th>
                              <th className="px-6 py-4 text-right">操作</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {mockEmployees.map(emp => (
                              <tr key={emp.id} className="hover:bg-slate-50">
                                <td className="px-6 py-4 font-medium text-slate-900 flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs text-slate-600">
                                        {emp.name[0]}
                                    </div>
                                    {emp.name}
                                </td>
                                <td className="px-6 py-4">
                                  <Badge color={emp.role === 'admin' ? 'red' : emp.role === 'finance' ? 'yellow' : emp.role === 'maintenance' ? 'orange' : 'blue'}>
                                    {emp.role === 'admin' ? '超级管理员' : 
                                     emp.role === 'finance' ? '财务专员' : 
                                     emp.role === 'maintenance' ? '维修师傅' :
                                     emp.role === 'cleaning' ? '保洁阿姨' : '运营专员'}
                                  </Badge>
                                </td>
                                <td className="px-6 py-4 text-slate-500">{emp.phone}</td>
                                <td className="px-6 py-4 text-sm text-slate-500">{emp.lastLogin}</td>
                                <td className="px-6 py-4">
                                  <div className={`flex items-center gap-2 text-sm ${emp.status === 'active' ? 'text-green-600' : 'text-slate-400'}`}>
                                    <span className={`w-2 h-2 rounded-full ${emp.status === 'active' ? 'bg-green-500' : 'bg-slate-300'}`}></span>
                                    {emp.status === 'active' ? '正常' : '已禁用'}
                                  </div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <Button size="sm" variant="ghost">编辑</Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </Card>
                  </div>
              )}

              {/* ================= 6. INTEGRATIONS (NEW) ================= */}
              {activeTab === 'integrations' && (
                  <div className="space-y-6 animate-in fade-in">
                      <div className="p-4 bg-purple-50 rounded-xl border border-purple-100 mb-6">
                          <div className="flex gap-3">
                              <div className="p-2 bg-purple-100 text-purple-600 rounded-lg h-fit">
                                  <Cpu size={20} />
                              </div>
                              <div>
                                  <h3 className="font-bold text-purple-900">外部能力集成</h3>
                                  <p className="text-sm text-purple-700 mt-1">
                                      配置大模型 (LLM)、图像生成引擎及自动化浏览器的 API 接口，赋能营销内容创作。
                                  </p>
                              </div>
                          </div>
                      </div>

                      {/* Fingerprint Browser Config */}
                      <Card className="p-6">
                          <div className="flex items-center gap-2 mb-4 text-slate-900 font-bold text-lg border-b border-slate-100 pb-2">
                              <Globe size={20} className="text-blue-500" /> 指纹浏览器自动化
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <Select 
                                label="浏览器平台"
                                value={integrationConfig.browserProvider}
                                onChange={e => setIntegrationConfig({...integrationConfig, browserProvider: e.target.value})}
                                options={[
                                    { label: 'AdsPower', value: 'adspower' },
                                    { label: '比特浏览器 (BitBrowser)', value: 'bitbrowser' },
                                    { label: 'HubStudio', value: 'hubstudio' }
                                ]}
                              />
                              <Input 
                                label="API Endpoint (本地服务地址)"
                                placeholder="例如: http://127.0.0.1:50325"
                                value={integrationConfig.browserEndpoint}
                                onChange={e => setIntegrationConfig({...integrationConfig, browserEndpoint: e.target.value})}
                              />
                              <div className="md:col-span-2">
                                  <Input 
                                    label="API Key"
                                    type="password"
                                    placeholder="输入 API 密钥"
                                    value={integrationConfig.browserApiKey}
                                    onChange={e => setIntegrationConfig({...integrationConfig, browserApiKey: e.target.value})}
                                  />
                              </div>
                          </div>
                      </Card>

                      {/* LLM Config */}
                      <Card className="p-6">
                          <div className="flex items-center gap-2 mb-4 text-slate-900 font-bold text-lg border-b border-slate-100 pb-2">
                              <Server size={20} className="text-green-500" /> 大语言模型 (LLM)
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <Select 
                                label="模型服务商"
                                value={integrationConfig.llmProvider}
                                onChange={e => setIntegrationConfig({...integrationConfig, llmProvider: e.target.value})}
                                options={[
                                    { label: 'DeepSeek (深度求索)', value: 'deepseek' },
                                    { label: 'OpenAI (ChatGPT)', value: 'openai' },
                                    { label: 'Anthropic (Claude)', value: 'anthropic' },
                                    { label: '本地部署 (Ollama/vLLM)', value: 'local' }
                                ]}
                              />
                              <Input 
                                label="模型名称"
                                placeholder="例如: deepseek-chat, gpt-4o"
                                value={integrationConfig.llmModel}
                                onChange={e => setIntegrationConfig({...integrationConfig, llmModel: e.target.value})}
                              />
                              <Input 
                                label="Base URL (接口地址)"
                                placeholder="例如: https://api.deepseek.com/v1"
                                value={integrationConfig.llmBaseUrl}
                                onChange={e => setIntegrationConfig({...integrationConfig, llmBaseUrl: e.target.value})}
                              />
                              <Input 
                                label="API Key"
                                type="password"
                                placeholder="sk-..."
                                value={integrationConfig.llmApiKey}
                                onChange={e => setIntegrationConfig({...integrationConfig, llmApiKey: e.target.value})}
                              />
                          </div>
                      </Card>

                      {/* Image Gen Config */}
                      <Card className="p-6">
                          <div className="flex items-center gap-2 mb-4 text-slate-900 font-bold text-lg border-b border-slate-100 pb-2">
                              <ImageIcon size={20} className="text-purple-500" /> AI 绘图引擎
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <Select 
                                label="绘图服务商"
                                value={integrationConfig.imageProvider}
                                onChange={e => setIntegrationConfig({...integrationConfig, imageProvider: e.target.value})}
                                options={[
                                    { label: '即梦 (Jimeng/Jianying)', value: 'jimeng' },
                                    { label: 'Midjourney', value: 'midjourney' },
                                    { label: 'Stable Diffusion (WebUI)', value: 'sd' }
                                ]}
                              />
                              <div className="hidden md:block"></div>
                              <Input 
                                label="API Key / Access Token"
                                type="password"
                                value={integrationConfig.imageApiKey}
                                onChange={e => setIntegrationConfig({...integrationConfig, imageApiKey: e.target.value})}
                              />
                              <Input 
                                label="Secret Key (如需要)"
                                type="password"
                                value={integrationConfig.imageApiSecret}
                                onChange={e => setIntegrationConfig({...integrationConfig, imageApiSecret: e.target.value})}
                              />
                          </div>
                      </Card>

                      <div className="flex justify-end pt-4">
                          <Button onClick={handleSaveConfig}><Save size={16} className="mr-2"/> 保存集成配置</Button>
                      </div>
                  </div>
              )}
          </div>
      </div>

      <Modal
        isOpen={isAddEmployeeOpen}
        onClose={() => setIsAddEmployeeOpen(false)}
        title="新增内部员工"
        footer={
            <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setIsAddEmployeeOpen(false)}>取消</Button>
                <Button onClick={() => { setIsAddEmployeeOpen(false); alert('账号创建成功，默认密码 123456'); }}>创建账号</Button>
            </div>
        }
      >
        <div className="space-y-4">
             <div className="bg-yellow-50 p-3 rounded-lg text-xs text-yellow-700">
                 默认密码为 123456，请提醒员工登录后及时修改。
             </div>
             <Input label="员工姓名" required placeholder="真实姓名" />
             <Input label="手机号 (账号)" required placeholder="将作为登录账号" />
             <Select 
                 label="角色权限"
                 required
                 options={[
                     { label: '运营专员 (管房/管人)', value: 'operation' },
                     { label: '财务专员 (管钱/账单)', value: 'finance' },
                     { label: '维修师傅 (接维修单)', value: 'maintenance' },
                     { label: '保洁阿姨 (接保洁单)', value: 'cleaning' },
                     { label: '店长 (全权限)', value: 'admin' }
                 ]}
             />
        </div>
      </Modal>
    </div>
  );
};

export default Settings;