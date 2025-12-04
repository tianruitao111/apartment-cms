
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, FileText, ShieldCheck, PenTool, Camera, CheckCircle2, Loader2, ScanFace, Download, AlertCircle } from 'lucide-react';
import { Button, Card, Input, Modal } from '../../../components/UI';
import { api } from '../../../services/api';

const MobileTenantContract: React.FC = () => {
  const navigate = useNavigate();
  const { contractId } = useParams<{ contractId: string }>();
  const [step, setStep] = useState(1); // 1: Preview, 2: FaceID, 3: Sign, 4: Success
  const [isProcessing, setIsProcessing] = useState(false);
  const [contract, setContract] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [agreeChecked, setAgreeChecked] = useState(false);

  // Fetch contract details from API
  useEffect(() => {
    const fetchContract = async () => {
      if (!contractId) {
        setError('合同ID不能为空');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const response = await api.contracts.get(contractId);
        if (response.success) {
          setContract(response.data);
        } else {
          setError('获取合同失败');
        }
      } catch (err) {
        setError('网络错误，无法获取合同');
      } finally {
        setIsLoading(false);
      }
    };

    fetchContract();
  }, [contractId]);

  const handleNext = async () => {
    if (step === 1 && !agreeChecked) {
      setError('请阅读并同意合同条款');
      return;
    }

    setIsProcessing(true);
    setError('');

    try {
      if (step === 1) {
        // Move to FaceID step
        setStep(2);
      } else if (step === 2) {
        // Initiate Face ID authentication via API
        // For now, simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));
        setStep(3);
      } else if (step === 3) {
        // Submit signature via API
        if (contractId) {
          // In a real app, this would send the signature data to the server
          await api.contracts.initiateSignFlow(contractId);
          setStep(4);
        }
      }
    } catch (err) {
      setError('操作失败，请重试');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadContract = async () => {
    // Simulate PDF download
    setIsProcessing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      alert('合同PDF已开始下载');
    } catch (err) {
      setError('下载失败，请重试');
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-slate-50 min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  if (error || !contract) {
    return (
      <div className="bg-slate-50 min-h-screen flex flex-col items-center justify-center p-4">
        <AlertCircle size={48} className="text-red-500 mb-4" />
        <h2 className="text-lg font-bold text-slate-900 mb-2">{error || '合同不存在'}</h2>
        <Button onClick={() => navigate('/mobile/tenant/home')} className="mt-4">
          返回首页
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Header */}
      <div className="bg-white p-4 flex items-center gap-3 sticky top-0 z-10 border-b border-slate-100">
        <button onClick={() => navigate(-1)} className="p-1"><ArrowLeft size={20} /></button>
        <h1 className="text-lg font-bold text-slate-900">{contract.signStatus?.step === 'complete' ? '合同详情' : '电子合同签署'}</h1>
        <div className="ml-auto">
          <Button variant="ghost" size="sm" onClick={handleDownloadContract} isLoading={isProcessing}>
            <Download size={16} />
          </Button>
        </div>
      </div>

      {/* Progress Steps */}
      {contract.signStatus?.step !== 'complete' && (
        <div className="flex justify-center py-6 bg-white mb-4">
          {['合同预览', '实名认证', '在线签署'].map((label, idx) => (
            <div key={idx} className="flex items-center">
              <div className={`flex flex-col items-center gap-1 ${step === idx + 1 ? 'text-blue-600 font-bold' : step > idx + 1 ? 'text-green-600' : 'text-slate-300'}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border ${step === idx + 1 ? 'border-blue-600 bg-blue-50' : step > idx + 1 ? 'border-green-600 bg-green-50' : 'border-slate-300'}`}>
                  {step > idx + 1 ? <CheckCircle2 size={14} /> : idx + 1}
                </div>
                <span className="text-[10px]">{label}</span>
              </div>
              {idx < 2 && <div className={`w-8 h-0.5 mx-2 mb-4 ${step > idx + 1 ? 'bg-green-600' : 'bg-slate-200'}`}></div>}
            </div>
          ))}
        </div>
      )}

      <div className="p-4">
        {/* STEP 1: PREVIEW */}
        {step === 1 && (
          <div className="space-y-4 animate-in slide-in-from-right">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 min-h-[400px] text-xs leading-relaxed text-slate-600 font-serif">
              <h2 className="text-center text-base font-bold text-slate-900 mb-6">{contract.property?.community || '房屋租赁合同'}</h2>
              <p className="mb-4"><strong>出租方 (甲方)：</strong> {contract.landlord || '寓见未来公寓管理有限公司'}</p>
              <p className="mb-4"><strong>承租方 (乙方)：</strong> {contract.tenant?.name || '未知租客'} ({contract.tenant?.idNumber || '身份证号'})</p>
              <p className="mb-4"><strong>第一条 房屋基本情况</strong><br/>房屋坐落于：{contract.property?.community || ''} {contract.property?.unitNumber || ''}</p>
              <p className="mb-4"><strong>第二条 租赁期限</strong><br/>租赁期共 {contract.leaseTerm || 12} 个月，自 {contract.startDate || '2023-11-05'} 起至 {contract.endDate || '2024-11-04'} 止</p>
              <p className="mb-4"><strong>第三条 租金及押金</strong><br/>租金标准为 {contract.rent || 4500} 元/月，{contract.paymentMethod || '押一付三'}</p>
              <div className="h-32 bg-slate-50 border-2 border-dashed border-slate-200 rounded flex items-center justify-center text-slate-400 mt-8">
                <div className="text-center">
                  <FileText size={24} className="mb-2 mx-auto" />
                  <p>合同条款全文</p>
                </div>
              </div>
            </div>
            {error && (
              <div className="bg-red-50 text-red-600 text-xs p-3 rounded-lg flex items-center gap-2">
                <AlertCircle size={14} />
                {error}
              </div>
            )}
            <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
              <input 
                type="checkbox" 
                className="mt-1" 
                id="agree" 
                checked={agreeChecked}
                onChange={(e) => setAgreeChecked(e.target.checked)}
              />
              <label htmlFor="agree" className="text-xs text-blue-800">我已阅读并同意《房屋租赁合同》及《租客管理公约》的所有条款。</label>
            </div>
          </div>
        )}

        {/* STEP 2: FACE ID */}
        {step === 2 && (
          <div className="flex flex-col items-center py-12 space-y-8 animate-in slide-in-from-right">
            <div className="relative">
              <div className={`w-48 h-48 rounded-full border-4 ${isProcessing ? 'border-blue-500 animate-pulse' : 'border-slate-200'} flex items-center justify-center bg-slate-100 overflow-hidden`}>
                {isProcessing ? (
                  <div className="relative w-full h-full">
                    <img src="https://picsum.photos/200" className="w-full h-full object-cover opacity-50" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <ScanFace size={64} className="text-blue-600 animate-bounce" />
                    </div>
                    <div className="absolute top-0 w-full h-1 bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,1)] animate-[scan_2s_ease-in-out_infinite]"></div>
                  </div>
                ) : (
                  <Camera size={64} className="text-slate-400" />
                )}
              </div>
              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-white px-3 py-1 rounded-full shadow border border-slate-100 text-xs font-bold flex items-center gap-1">
                <ShieldCheck size={12} className="text-green-600"/> 公安部实名核验
              </div>
            </div>
            
            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-slate-900">{isProcessing ? '正在核验身份...' : '请进行人脸识别'}</h3>
              <p className="text-sm text-slate-500">请保持光线充足，正对屏幕，不要遮挡面部</p>
            </div>
          </div>
        )}

        {/* STEP 3: SIGNATURE */}
        {step === 3 && (
          <div className="space-y-6 animate-in slide-in-from-right">
            <Card className="p-4 bg-slate-50 border-dashed border-2 border-slate-300 rounded-xl min-h-[300px] flex flex-col items-center justify-center relative">
              <PenTool size={32} className="text-slate-300 mb-2" />
              <p className="text-sm text-slate-400">请在此区域手写签名</p>
              {isProcessing && (
                <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center">
                  <div className="text-center">
                    <Loader2 className="animate-spin text-blue-600 mx-auto mb-2" size={32} />
                    <p className="text-sm font-bold text-slate-700">合同正在区块链存证...</p>
                  </div>
                </div>
              )}
            </Card>
            <div className="flex justify-center">
              <button className="text-sm text-slate-500 underline">重写</button>
            </div>
          </div>
        )}

        {/* STEP 4: SUCCESS */}
        {step === 4 && (
          <div className="text-center py-12 animate-in zoom-in">
            <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-100">
              <CheckCircle2 size={48} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">签署成功</h2>
            <p className="text-slate-500 mt-2 px-8 text-sm">
              合同已生效，并在腾讯电子签平台归档。<br/>
              您的智能门锁密码将在10分钟内下发。
            </p>
            <div className="mt-8 space-y-3">
              <Button className="w-full bg-blue-600" onClick={() => navigate('/mobile/tenant/home')}>返回首页</Button>
              <Button variant="outline" className="w-full" onClick={handleDownloadContract} isLoading={isProcessing}>
                <Download size={16} className="mr-2" />
                下载合同 PDF
              </Button>
            </div>
          </div>
        )}

        {/* COMPLETED CONTRACT VIEW */}
        {contract.signStatus?.step === 'complete' && (
          <div className="space-y-4 animate-in slide-in-from-right">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 min-h-[400px] text-xs leading-relaxed text-slate-600 font-serif">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-center text-base font-bold text-slate-900">{contract.property?.community || '房屋租赁合同'}</h2>
                <div className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-xs font-bold">
                  已签署
                </div>
              </div>
              <p className="mb-4"><strong>出租方 (甲方)：</strong> {contract.landlord || '寓见未来公寓管理有限公司'}</p>
              <p className="mb-4"><strong>承租方 (乙方)：</strong> {contract.tenant?.name || '未知租客'} ({contract.tenant?.idNumber || '身份证号'})</p>
              <p className="mb-4"><strong>第一条 房屋基本情况</strong><br/>房屋坐落于：{contract.property?.community || ''} {contract.property?.unitNumber || ''}</p>
              <p className="mb-4"><strong>第二条 租赁期限</strong><br/>租赁期共 {contract.leaseTerm || 12} 个月，自 {contract.startDate || '2023-11-05'} 起至 {contract.endDate || '2024-11-04'} 止</p>
              <p className="mb-4"><strong>第三条 租金及押金</strong><br/>租金标准为 {contract.rent || 4500} 元/月，{contract.paymentMethod || '押一付三'}</p>
              <p className="mb-4"><strong>签署时间</strong><br/>{contract.signStatus?.tenantSignTime || '2023-11-05 10:00:00'}</p>
              <div className="h-32 bg-slate-50 border-2 border-dashed border-slate-200 rounded flex items-center justify-center text-slate-400 mt-8">
                <div className="text-center">
                  <FileText size={24} className="mb-2 mx-auto" />
                  <p>合同条款全文</p>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <Button className="flex-1 bg-blue-600" onClick={handleDownloadContract} isLoading={isProcessing}>
                <Download size={16} className="mr-2" />
                下载合同 PDF
              </Button>
              <Button variant="outline" className="flex-1" onClick={() => navigate('/mobile/tenant/home')}>
                返回首页
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      {step < 4 && contract.signStatus?.step !== 'complete' && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200">
          <Button 
            className="w-full h-12 text-lg shadow-lg shadow-blue-100" 
            onClick={handleNext} 
            isLoading={isProcessing}
          >
            {step === 1 ? '同意并继续' : step === 2 ? '开始识别' : '提交签名'}
          </Button>
        </div>
      )}
    </div>
  );
};

export default MobileTenantContract;
