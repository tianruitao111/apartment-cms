
import React, { useState } from 'react';
import { Search, Filter, MapPin, DollarSign, Copy, Download, Share2, ArrowLeft } from 'lucide-react';
import { Card, Badge, Button, Input, Modal } from '../../../components/UI';
import { mockProperties } from '../../../services/mockData';
import { useNavigate } from 'react-router-dom';

const MobileChannelMarket: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterArea, setFilterArea] = useState('all');
  const [selectedProperty, setSelectedProperty] = useState<any>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const vacantProps = mockProperties.filter(p => p.status === 'vacant');
  
  const filteredProps = vacantProps.filter(p => {
      const matchesSearch = p.community.includes(searchTerm) || p.area.includes(searchTerm);
      const matchesArea = filterArea === 'all' || p.area.includes(filterArea);
      return matchesSearch && matchesArea;
  });

  const handleCopyInfo = (p: any) => {
      const text = `【${p.community}】${p.type} ${p.area}\n租金：${p.price}/月 (无中介费)\n位置便利，精装全配，拎包入住！\n看房联系：138xxxxxxx`;
      navigator.clipboard.writeText(text);
      alert('房源推广文案已复制！');
  };

  const openShareModal = (p: any) => {
      setSelectedProperty(p);
      setIsShareModalOpen(true);
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Header */}
      <div className="bg-white p-4 sticky top-0 z-10 border-b border-slate-100 space-y-3">
          <div className="flex items-center gap-3">
              <button onClick={() => navigate(-1)} className="p-1 text-slate-500"><ArrowLeft size={20}/></button>
              <h1 className="text-lg font-bold text-slate-900">高佣房源市集</h1>
          </div>
          <div className="flex gap-2">
              <div className="relative flex-1">
                  <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <input 
                    className="w-full bg-slate-100 rounded-full pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-orange-100" 
                    placeholder="搜索小区/区域..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                  />
              </div>
              <button className="bg-slate-100 p-2 rounded-full text-slate-500">
                  <Filter size={18} />
              </button>
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {['all', '朝阳区', '海淀区', '通州区'].map(area => (
                  <button 
                    key={area}
                    onClick={() => setFilterArea(area)}
                    className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${filterArea === area ? 'bg-orange-500 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-600'}`}
                  >
                      {area === 'all' ? '全部区域' : area}
                  </button>
              ))}
          </div>
      </div>

      {/* List */}
      <div className="p-4 space-y-4">
          {filteredProps.map(p => (
              <Card key={p.id} className="overflow-hidden flex flex-col">
                  <div className="relative h-40">
                      <img src={p.images[0]} className="w-full h-full object-cover" />
                      <div className="absolute top-2 left-2 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded shadow-sm flex items-center gap-1">
                          <DollarSign size={12} /> 佣金 ¥{p.price * 0.5}
                      </div>
                      <div className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] px-2 py-1 rounded">
                          空置 5 天
                      </div>
                  </div>
                  <div className="p-3">
                      <div className="flex justify-between items-start mb-2">
                          <div>
                              <h3 className="font-bold text-slate-900 text-base">{p.community} {p.unitNumber}</h3>
                              <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                                  <MapPin size={12} /> {p.area} · {p.type}
                              </p>
                          </div>
                          <p className="text-blue-600 font-bold text-lg">¥{p.price}</p>
                      </div>
                      
                      <div className="flex gap-2 mt-4">
                          <Button size="sm" variant="outline" className="flex-1 h-8 text-xs" onClick={() => handleCopyInfo(p)}>
                              <Copy size={14} className="mr-1" /> 复制文案
                          </Button>
                          <Button size="sm" className="flex-1 h-8 text-xs bg-orange-500 hover:bg-orange-600 border-none" onClick={() => openShareModal(p)}>
                              <Share2 size={14} className="mr-1" /> 生成海报
                          </Button>
                      </div>
                  </div>
              </Card>
          ))}
          {filteredProps.length === 0 && (
              <div className="text-center py-12 text-slate-400">
                  <p>暂无符合条件的空置房源</p>
              </div>
          )}
      </div>

      {/* Share Modal */}
      <Modal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        title="推广海报预览"
        footer={<Button className="w-full bg-orange-500" onClick={() => {alert('海报已保存至相册'); setIsShareModalOpen(false)}}>保存图片</Button>}
      >
          {selectedProperty && (
              <div className="bg-white border border-slate-200 shadow-lg rounded-xl overflow-hidden max-w-[280px] mx-auto">
                  <div className="relative h-48">
                      <img src={selectedProperty.images[0]} className="w-full h-full object-cover" />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-10">
                          <p className="text-white font-bold text-lg">¥ {selectedProperty.price}/月</p>
                      </div>
                  </div>
                  <div className="p-4 text-center space-y-2">
                      <h3 className="font-bold text-slate-900 text-lg">{selectedProperty.community}</h3>
                      <p className="text-sm text-slate-500">{selectedProperty.type} | 精装全配 | 拎包入住</p>
                      <div className="my-4 flex justify-center">
                          <div className="w-24 h-24 bg-slate-900 rounded-lg flex items-center justify-center text-white text-xs">
                              二维码区域
                          </div>
                      </div>
                      <p className="text-[10px] text-slate-400">长按识别二维码 查看房源详情</p>
                  </div>
              </div>
          )}
      </Modal>
    </div>
  );
};

export default MobileChannelMarket;
