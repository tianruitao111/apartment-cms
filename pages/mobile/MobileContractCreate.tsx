
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, User, Calendar, CreditCard, CheckCircle2, Send, Loader2 } from 'lucide-react';
import { Button, Input, Select, Card } from '../../components/UI';
import { api } from '../../services/api';
import { Property } from '../../types';

const MobileContractCreate: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [properties, setProperties] = useState<Property[]>([]);
  
  const [formData, setFormData] = useState({
    propertyId: '',
    tenantName: '',
    tenantPhone: '',
    idCard: '',
    startDate: new Date().toISOString().split('T')[0],
    duration: '12',
    rent: ''
  });

  // Load Vacant Properties
  useEffect(() => {
    const loadProps = async () => {
      try {
        const res = await api.properties.list();
        if (res.success) {
          setProperties(res.data.filter(p => p.status === 'vacant'));
        }
      } catch (e) {
        console.error("Failed to load properties");
      }
    };
    loadProps();
  }, []);

  const handleNext = () => {
    if (step === 1 && !formData.propertyId) return alert('请选择房源');
    if (step === 2 && (!formData.tenantName || !formData.tenantPhone)) return alert('请填写租客信息');
    setStep(prev => prev + 1);
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      // 1. Create Contract via API
      const prop = properties.find(p => p.id === formData.propertyId);
      await api.contracts.create({
        tenantName: formData.tenantName,
        propertyName: prop ? `${prop.community} ${prop.unitNumber}` : '未知房源',
        startDate: formData.startDate,
        status: 'pending',
        // In a real app, more fields would go here
      });

      // 2. Simulate Sending SMS
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setStep(4); // Success Step
    } catch (e) {
      alert('发起失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <div className="bg-white p-4 flex items-center gap-3 sticky top-0 z-10 border-b border-slate-100">
        <button onClick={() => navigate(-1)} className="p-1"><ArrowLeft size={20} /></button>
        <h1 className="text-lg font-bold text-slate-900">发起签约</h1>
      </div>

      {/* Progress */}
      <div className="flex justify-between px-8 py-4 bg-white mb-4">
        {[1, 2, 3].map(i => (
          <div key={i} className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${step >= i ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
            {i}
          </div>
        ))}
      </div>

      <div className="p-4 space-y-6">
        {/* Step 1: Select Property */}
        {step === 1 && (
          <div className="space-y-4 animate-in slide-in-from-right">
            <div className="flex items-center gap-2 text-slate-900 font-bold mb-2">
              <Home className="text-blue-600" size={20} /> 选择房源
            </div>
            <div className="space-y-3">
              {properties.map(p => (
                <div 
                  key={p.id}
                  onClick={() => {
                    setFormData({...formData, propertyId: p.id, rent: p.price.toString()});
                  }}
                  className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${formData.propertyId === p.id ? 'border-blue-600 bg-blue-50' : 'border-white bg-white shadow-sm'}`}
                >
                  <div className="flex justify-between">
                    <span className="font-bold text-slate-900">{p.community} {p.unitNumber}</span>
                    <span className="text-blue-600 font-bold">¥{p.price}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{p.area} · {p.type}</p>
                </div>
              ))}
              {properties.length === 0 && <div className="text-center text-slate-400 py-8">暂无空置房源</div>}
            </div>
          </div>
        )}

        {/* Step 2: Tenant Info */}
        {step === 2 && (
          <div className="space-y-4 animate-in slide-in-from-right">
            <div className="flex items-center gap-2 text-slate-900 font-bold mb-2">
              <User className="text-blue-600" size={20} /> 租客信息
            </div>
            <Card className="p-4 space-y-4">
              <Input 
                label="租客姓名" 
                placeholder="真实姓名" 
                value={formData.tenantName}
                onChange={e => setFormData({...formData, tenantName: e.target.value})}
              />
              <Input 
                label="手机号码" 
                type="tel"
                placeholder="用于接收签约短信" 
                value={formData.tenantPhone}
                onChange={e => setFormData({...formData, tenantPhone: e.target.value})}
              />
              <Input 
                label="身份证号 (选填)" 
                placeholder="签约时可补录" 
                value={formData.idCard}
                onChange={e => setFormData({...formData, idCard: e.target.value})}
              />
            </Card>
          </div>
        )}

        {/* Step 3: Confirm Terms */}
        {step === 3 && (
          <div className="space-y-4 animate-in slide-in-from-right">
            <div className="flex items-center gap-2 text-slate-900 font-bold mb-2">
              <Calendar className="text-blue-600" size={20} /> 合同条款
            </div>
            <Card className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="起租日期" 
                  type="date" 
                  value={formData.startDate}
                  onChange={e => setFormData({...formData, startDate: e.target.value})}
                />
                <Select 
                  label="租期"
                  value={formData.duration}
                  onChange={e => setFormData({...formData, duration: e.target.value})}
                  options={[
                    { label: '1年', value: '12' },
                    { label: '6个月', value: '6' },
                    { label: '2年', value: '24' }
                  ]}
                />
              </div>
              <Input 
                label="租金 (元/月)" 
                type="number" 
                value={formData.rent}
                onChange={e => setFormData({...formData, rent: e.target.value})}
              />
              <div className="bg-blue-50 p-3 rounded-lg text-xs text-blue-700">
                <p>• 押金方式: 押一付三 (默认)</p>
                <p>• 电子签服务费: 由平台承担</p>
              </div>
            </Card>
          </div>
        )}

        {/* Step 4: Success */}
        {step === 4 && (
          <div className="text-center py-12 animate-in zoom-in">
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 size={40} />
            </div>
            <h2 className="text-xl font-bold text-slate-900">发送成功</h2>
            <p className="text-slate-500 mt-2 px-8">
              签约邀请短信已发送至 {formData.tenantPhone}。<br/>
              租客完成人脸识别签署后，合同将自动生效。
            </p>
            <Button className="mt-8 w-full" onClick={() => navigate(-1)}>返回工作台</Button>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      {step < 4 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 max-w-md mx-auto">
          {step === 3 ? (
            <Button className="w-full bg-blue-600" onClick={handleSubmit} isLoading={isLoading}>
              <Send size={18} className="mr-2" /> 发送签约邀请
            </Button>
          ) : (
            <Button className="w-full" onClick={handleNext}>下一步</Button>
          )}
        </div>
      )}
    </div>
  );
};

export default MobileContractCreate;
