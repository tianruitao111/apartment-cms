
import React from 'react';
import { Share2, Wand2, Image as ImageIcon, Copy, MessageCircle } from 'lucide-react';
import { Card, Button, Badge } from '../../components/UI';
import { mockProperties } from '../../services/mockData';

const MobileMarketing: React.FC = () => {
  const hotProps = mockProperties.filter(p => p.status === 'vacant').slice(0, 3);

  const handleCopyMoments = (p: any) => {
      const text = `🔥【本周急推】${p.community} ${p.type}\n💰租金仅需 ${p.price}元/月\n✨精装修，近地铁，采光无敌！\n👋手慢无，感兴趣的朋友私聊我看房！\n#北京租房 #房东直租`;
      navigator.clipboard.writeText(text);
      alert('朋友圈文案已复制！');
  };

  return (
    <div className="space-y-6 p-4">
      <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold text-slate-900">房源推广</h1>
          <div className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded">内部工具</div>
      </div>
      
      {/* Featured Tool */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10">
            <div className="flex justify-between items-center mb-4">
            <h2 className="font-bold text-lg">一键发朋友圈</h2>
            <MessageCircle className="opacity-80" />
            </div>
            <p className="text-blue-100 text-sm mb-4">系统每日自动生成今日推荐房源九宫格图片与文案。</p>
            <button className="bg-white text-blue-600 px-4 py-2 rounded-lg text-sm font-bold shadow-sm active:bg-blue-50 transition-colors w-full">
            获取今日素材
            </button>
        </div>
        <div className="absolute right-[-20px] bottom-[-20px] opacity-20">
            <Share2 size={100} />
        </div>
      </div>

      {/* Property List to Share */}
      <div>
        <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Wand2 size={16} className="text-purple-500"/> 智能推荐列表
        </h3>
        <div className="space-y-4">
          {hotProps.map((p) => (
            <Card key={p.id} className="overflow-hidden">
              <div className="h-32 bg-slate-200 relative">
                <img src={p.images[0]} className="w-full h-full object-cover" alt="room" />
                <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                  ¥ {p.price}/月
                </div>
                <Badge color="red" className="absolute top-2 left-2">急租</Badge>
              </div>
              <div className="p-3">
                <h4 className="font-bold text-slate-800">{p.community} {p.type}</h4>
                <p className="text-xs text-slate-500 mt-1">{p.area} · 近地铁 · 拎包入住</p>
                <div className="flex gap-2 mt-3">
                  <Button size="sm" variant="outline" className="flex-1 text-xs h-8" onClick={() => handleCopyMoments(p)}>
                    <Copy size={14} className="mr-1" /> 复制文案
                  </Button>
                  <Button size="sm" className="flex-1 text-xs bg-green-600 hover:bg-green-700 h-8 border-none">
                    <Share2 size={14} className="mr-1" /> 微信分享
                  </Button>
                </div>
              </div>
            </Card>
          ))}
          {hotProps.length === 0 && <div className="text-center text-slate-400 py-8">暂无急推房源</div>}
        </div>
      </div>
    </div>
  );
};

export default MobileMarketing;
