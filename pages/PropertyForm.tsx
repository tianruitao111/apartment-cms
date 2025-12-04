

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Upload, ArrowLeft, Plus, Trash2, Armchair } from 'lucide-react';
import { Button, Input, Select, Card } from '../components/UI';

const PropertyForm: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [assets, setAssets] = useState<{name: string, brand: string}[]>([
      { name: '空调', brand: '格力' },
      { name: '热水器', brand: '海尔' }
  ]);

  // Mock auto-fill logic
  const handleCommunityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // In a real app, this would look up the community to autofill Area/Circle
  };

  const handleAddAsset = () => {
      setAssets([...assets, { name: '', brand: '' }]);
  };

  const handleRemoveAsset = (idx: number) => {
      setAssets(assets.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length < 1) { // Spec says at least 1 to submit, ideally 3
      alert("请至少上传1张房源照片");
      return;
    }
    setIsSubmitting(true);
    // Simulate API
    setTimeout(() => {
      setIsSubmitting(false);
      alert("房源已录入，状态为‘待出租’");
      navigate('/properties');
    }, 1000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" onClick={() => navigate('/properties')}>
          <ArrowLeft size={20} />
        </Button>
        <h1 className="text-2xl font-bold text-slate-900">录入新房源</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <Card className="p-6 space-y-6">
          <h2 className="text-lg font-semibold text-slate-900 border-b pb-2">基础信息</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Select 
              label="区域" 
              required 
              options={[
                { label: '朝阳区', value: 'chaoyang' },
                { label: '海淀区', value: 'haidian' },
                { label: '东城区', value: 'dongcheng' },
                { label: '西城区', value: 'xicheng' },
              ]}
            />
            <Input 
              label="小区名称" 
              required 
              placeholder="输入首字母自动匹配小区名" 
              onChange={handleCommunityChange}
            />
            <Input 
              label="门牌号" 
              placeholder="如3号楼2单元101" 
              helpText="不填则默认“XX小区未知门牌号”"
            />
          </div>
        </Card>

        <Card className="p-6 space-y-6">
          <h2 className="text-lg font-semibold text-slate-900 border-b pb-2">核心参数</h2>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">户型 *</label>
            <div className="flex flex-wrap gap-3">
              {['单间', '一居', '二居', '三居', '四居+'].map(type => (
                <button
                  key={type}
                  type="button"
                  className="px-4 py-2 rounded-lg border border-slate-300 hover:border-blue-500 hover:bg-blue-50 focus:ring-2 focus:ring-blue-200 transition-all bg-white text-sm font-medium text-slate-700"
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <Input 
                label="月租金 (元/月)" 
                type="number" 
                required 
                placeholder="3500"
                helpText="参考周边均价 3200元"
                />
                <p className="text-xs text-slate-400 mt-1 ml-1">年租金预估: ¥ 0</p>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">押金方式</label>
              <div className="flex items-center gap-4 mt-3">
                 <label className="flex items-center gap-2 cursor-pointer group">
                   <input type="radio" name="deposit" className="w-4 h-4 text-blue-600" defaultChecked />
                   <span className="text-sm group-hover:text-blue-600">押一付三</span>
                 </label>
                 <label className="flex items-center gap-2 cursor-pointer group">
                   <input type="radio" name="deposit" className="w-4 h-4 text-blue-600" />
                   <span className="text-sm group-hover:text-blue-600">押二付一</span>
                 </label>
              </div>
            </div>
          </div>
        </Card>

        {/* Furniture & Assets Section */}
        <Card className="p-6 space-y-6">
            <div className="flex justify-between items-center border-b pb-2">
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                    <Armchair size={20} /> 房屋配置与资产
                </h2>
                <Button type="button" size="sm" variant="outline" onClick={handleAddAsset}>
                    <Plus size={16} className="mr-1" /> 添加物品
                </Button>
            </div>
            
            <div className="space-y-3">
                {assets.map((item, idx) => (
                    <div key={idx} className="flex gap-4 items-center">
                         <div className="flex-1">
                             <input 
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" 
                                placeholder="物品名称 (如: 冰箱)" 
                                value={item.name}
                                onChange={(e) => {
                                    const newAssets = [...assets];
                                    newAssets[idx].name = e.target.value;
                                    setAssets(newAssets);
                                }}
                             />
                         </div>
                         <div className="flex-1">
                             <input 
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" 
                                placeholder="品牌/型号 (选填)" 
                                value={item.brand}
                                onChange={(e) => {
                                    const newAssets = [...assets];
                                    newAssets[idx].brand = e.target.value;
                                    setAssets(newAssets);
                                }}
                             />
                         </div>
                         <button 
                            type="button" 
                            onClick={() => handleRemoveAsset(idx)}
                            className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                         >
                             <Trash2 size={18} />
                         </button>
                    </div>
                ))}
                {assets.length === 0 && (
                    <p className="text-center text-slate-400 text-sm py-4">暂无配置资产</p>
                )}
            </div>
            
            <div className="bg-blue-50 p-3 rounded-lg text-xs text-blue-700">
                💡 准确录入资产信息有助于生成《房屋交割单》和后续的资产折旧管理。
            </div>
        </Card>

        <Card className="p-6 space-y-6">
          <div className="flex justify-between items-center border-b pb-2">
            <h2 className="text-lg font-semibold text-slate-900">房源照片</h2>
            <span className="text-xs text-orange-500 font-medium">提示：至少3张（客厅+卧室+卫生间）照片越多，出租越快哦</span>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Upload Button */}
            <div 
                onClick={() => setImages([...images, "placeholder"])}
                className="aspect-square border-2 border-dashed border-blue-200 bg-blue-50 rounded-xl flex flex-col items-center justify-center hover:bg-blue-100 transition-colors cursor-pointer"
            >
                <div className="w-10 h-10 bg-white text-blue-600 rounded-full flex items-center justify-center mb-2 shadow-sm">
                    <Camera size={20} />
                </div>
                <p className="text-sm font-medium text-blue-700">拍照 / 相册</p>
            </div>

            {/* Previews */}
            {images.map((_, idx) => (
                <div key={idx} className="aspect-square bg-slate-100 rounded-xl overflow-hidden relative group border border-slate-200">
                    <img src={`https://picsum.photos/200?random=${idx}`} alt="Preview" className="w-full h-full object-cover" />
                    <button 
                        type="button"
                        onClick={() => setImages(images.filter((__, i) => i !== idx))}
                        className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                    >
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                    <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[10px] px-2 py-1 opacity-0 group-hover:opacity-100">
                        支持拖拽排序
                    </div>
                </div>
            ))}
          </div>
          {images.length < 3 && images.length > 0 && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                  建议至少上传3张照片以提高曝光率
              </p>
          )}
        </Card>

        <div className="sticky bottom-6 z-10 flex gap-4 justify-end bg-white/90 backdrop-blur p-4 rounded-xl border border-slate-200 shadow-2xl">
          <Button type="button" variant="secondary" onClick={() => navigate('/properties')}>保存为草稿</Button>
          <Button type="submit" isLoading={isSubmitting} className="bg-emerald-600 hover:bg-emerald-700">保存并上架</Button>
        </div>
      </form>
    </div>
  );
};

export default PropertyForm;