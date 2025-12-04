
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Zap, Shield, Smartphone, BarChart3, Globe, CreditCard, LayoutDashboard, Users, ChevronRight } from 'lucide-react';
import { Button, Card } from '../components/UI';

const Website: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-blue-100">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <LayoutDashboard size={20} />
            </div>
            <span className="text-xl font-bold text-slate-900 tracking-tight">公寓管家 SaaS</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-blue-600 transition-colors">核心功能</a>
            <a href="#solutions" className="hover:text-blue-600 transition-colors">解决方案</a>
            <a href="#pricing" className="hover:text-blue-600 transition-colors">价格方案</a>
            <a href="#" className="hover:text-blue-600 transition-colors">客户案例</a>
          </div>
          <div className="flex items-center gap-4">
            <button className="text-sm font-medium text-slate-600 hover:text-blue-600">登录</button>
            <Button onClick={() => navigate('/')} className="shadow-lg shadow-blue-200">免费试用</Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="absolute inset-0 -z-10">
           <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[1000px] bg-blue-50 rounded-full blur-3xl opacity-50 mix-blend-multiply filter"></div>
           <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-purple-50 rounded-full blur-3xl opacity-50 mix-blend-multiply filter"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold mb-8 border border-blue-100 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            v2.0 全新发布：AI 营销与智能硬件深度融合
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-6 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100">
            让公寓管理<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">像呼吸一样简单</span>
          </h1>
          
          <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
            专为二房东与物业经理打造的一站式 SaaS 平台。
            从智能收租、硬件管控到全网营销，我们帮您省去 90% 的繁琐工作，让利润自动增长。
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
            <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-xl shadow-blue-200 hover:scale-105 transition-transform" onClick={() => navigate('/')}>
              立即开始免费试用 <ArrowRight className="ml-2" />
            </Button>
            <button className="h-14 px-8 text-lg font-medium text-slate-600 hover:text-slate-900 flex items-center gap-2 transition-colors">
              <Zap size={20} className="text-yellow-500" /> 观看 1 分钟演示
            </button>
          </div>

          {/* Dashboard Mockup */}
          <div className="mt-20 relative mx-auto max-w-5xl animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-500">
             <div className="relative rounded-2xl border border-slate-200 bg-slate-50/50 backdrop-blur p-2 shadow-2xl">
                 <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-white/20 to-transparent z-10 pointer-events-none"></div>
                 <img src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=2426&q=80" alt="Dashboard Preview" className="rounded-xl shadow-inner w-full" />
                 
                 {/* Floating Cards */}
                 <div className="absolute -right-12 top-20 bg-white p-4 rounded-xl shadow-xl border border-slate-100 hidden lg:block animate-bounce duration-[3000ms]">
                     <div className="flex items-center gap-3 mb-2">
                         <div className="bg-green-100 p-2 rounded-lg text-green-600"><CreditCard size={20}/></div>
                         <div>
                             <p className="text-xs text-slate-500">刚刚收到房租</p>
                             <p className="text-sm font-bold">¥ 4,500.00</p>
                         </div>
                     </div>
                     <div className="flex items-center gap-1 text-[10px] text-slate-400">
                         <CheckCircle2 size={10} className="text-green-500"/> 自动对账成功
                     </div>
                 </div>

                 <div className="absolute -left-8 bottom-20 bg-white p-4 rounded-xl shadow-xl border border-slate-100 hidden lg:block animate-bounce duration-[4000ms]">
                     <div className="flex items-center gap-3">
                         <div className="bg-blue-100 p-2 rounded-lg text-blue-600"><Smartphone size={20}/></div>
                         <div>
                             <p className="text-xs text-slate-500">智能门锁</p>
                             <p className="text-sm font-bold">临时密码已下发</p>
                         </div>
                     </div>
                 </div>
             </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">全流程自动化，告别手工记账</h2>
            <p className="text-lg text-slate-600">不仅仅是记录，更是您的 24 小时超级管家</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { 
                icon: CreditCard, color: 'text-blue-600', bg: 'bg-blue-50',
                title: '财务自动化', desc: '微信/支付宝自动扣款，流水自动对账。逾期账单自动计算滞纳金并发送催缴通知，坏账率降低 90%。'
              },
              { 
                icon: Shield, color: 'text-purple-600', bg: 'bg-purple-50',
                title: '智能硬件管控', desc: '深度集成涂鸦/通通锁。租约到期自动删除密码，欠费超过 7 天自动冻结权限，远程一键断水断电。'
              },
              { 
                icon: Globe, color: 'text-orange-600', bg: 'bg-orange-50',
                title: 'AI 营销获客', desc: '一键分发房源至 58、小红书、闲鱼。内置 AI 文案生成器，自动产出爆款种草笔记，获客效率提升 3 倍。'
              },
              { 
                icon: Users, color: 'text-green-600', bg: 'bg-green-50',
                title: '渠道分销体系', desc: '建立您的经纪人网络。支持设置佣金比例、自动结算分佣，让全城的房地产中介都为您带客。'
              },
              { 
                icon: Smartphone, color: 'text-indigo-600', bg: 'bg-indigo-50',
                title: '移动端矩阵', desc: '租客端小程序在线签约、报修；员工端 App 随时随地管房；老板端实时查看经营报表。'
              },
              { 
                icon: BarChart3, color: 'text-red-600', bg: 'bg-red-50',
                title: '业财一体报表', desc: '多维度经营分析看板。实时掌握出租率、空置期、现金流健康度，为扩张决策提供数据支持。'
              }
            ].map((feature, i) => (
              <div key={i} className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-shadow border border-slate-100 group">
                <div className={`w-14 h-14 ${feature.bg} ${feature.color} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <feature.icon size={28} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">灵活的订阅方案</h2>
            <p className="text-lg text-slate-600">无论您管理 10 间还是 10,000 间，都有适合您的方案</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Basic Plan */}
            <div className="rounded-2xl p-8 border border-slate-200 hover:border-blue-200 transition-all">
              <h3 className="text-xl font-bold text-slate-900">基础版</h3>
              <p className="text-sm text-slate-500 mt-2">适合起步阶段的小房东</p>
              <div className="my-6">
                <span className="text-4xl font-bold text-slate-900">¥ 299</span>
                <span className="text-slate-500">/年</span>
              </div>
              <ul className="space-y-3 mb-8">
                {['管理房源 50 间以内', '基础收租记账', '微信小程序 (租客端)', '电子合同 (50份/年)'].map(item => (
                  <li key={item} className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle2 size={16} className="text-green-500" /> {item}
                  </li>
                ))}
              </ul>
              <Button variant="outline" className="w-full" onClick={() => navigate('/')}>免费试用</Button>
            </div>

            {/* Pro Plan */}
            <div className="rounded-2xl p-8 border-2 border-blue-600 bg-white shadow-xl relative transform md:-translate-y-4">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-blue-600 text-white px-4 py-1 rounded-full text-xs font-bold tracking-wide">
                最受欢迎
              </div>
              <h3 className="text-xl font-bold text-slate-900">专业版</h3>
              <p className="text-sm text-slate-500 mt-2">适合职业二房东与中型公寓</p>
              <div className="my-6">
                <span className="text-4xl font-bold text-slate-900">¥ 1,299</span>
                <span className="text-slate-500">/年</span>
              </div>
              <ul className="space-y-3 mb-8">
                {['管理房源 200 间以内', '智能硬件对接 (门锁/水电)', '自动化催租规则', '渠道分销系统', '电子合同 (无限量)'].map(item => (
                  <li key={item} className="flex items-center gap-2 text-sm text-slate-900 font-medium">
                    <CheckCircle2 size={16} className="text-blue-600" /> {item}
                  </li>
                ))}
              </ul>
              <Button className="w-full py-3" onClick={() => navigate('/')}>立即订阅</Button>
            </div>

            {/* Flagship Plan */}
            <div className="rounded-2xl p-8 border border-slate-200 hover:border-purple-200 transition-all">
              <h3 className="text-xl font-bold text-slate-900">旗舰版</h3>
              <p className="text-sm text-slate-500 mt-2">适合品牌连锁公寓</p>
              <div className="my-6">
                <span className="text-4xl font-bold text-slate-900">¥ 4,999</span>
                <span className="text-slate-500">/年</span>
              </div>
              <ul className="space-y-3 mb-8">
                {['房源数量无限制', 'AI 营销推广中心', 'SaaS 品牌定制 (Logo/域名)', '专属客户经理', '私有化部署支持'].map(item => (
                  <li key={item} className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle2 size={16} className="text-purple-500" /> {item}
                  </li>
                ))}
              </ul>
              <Button variant="outline" className="w-full" onClick={() => alert('请联系销售顾问')}>联系销售</Button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-600 rounded-full blur-[120px] opacity-20"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-600 rounded-full blur-[100px] opacity-20"></div>
        
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl font-bold mb-6">准备好升级您的公寓生意了吗？</h2>
          <p className="text-xl text-slate-300 mb-10">加入 1,000+ 优秀公寓运营商的行列，开启智能化管理新时代。</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="h-14 px-10 text-lg bg-white text-slate-900 hover:bg-blue-50" onClick={() => navigate('/')}>
              免费注册体验
            </Button>
            <button className="h-14 px-10 text-lg border border-slate-700 hover:border-white rounded-lg transition-colors">
              预约演示
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="text-white font-bold mb-4">产品</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">功能特性</a></li>
                <li><a href="#" className="hover:text-white">价格方案</a></li>
                <li><a href="#" className="hover:text-white">更新日志</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">资源</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">帮助文档</a></li>
                <li><a href="#" className="hover:text-white">API 文档</a></li>
                <li><a href="#" className="hover:text-white">运营博客</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">公司</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">关于我们</a></li>
                <li><a href="#" className="hover:text-white">联系我们</a></li>
                <li><a href="#" className="hover:text-white">加入我们</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">关注我们</h4>
              <div className="flex gap-4">
                {/* Social Icons */}
                <div className="w-8 h-8 bg-slate-800 rounded flex items-center justify-center">WX</div>
                <div className="w-8 h-8 bg-slate-800 rounded flex items-center justify-center">WB</div>
              </div>
            </div>
          </div>
          <div className="pt-8 border-t border-slate-800 text-xs text-center">
            © 2023 公寓管家 SaaS 版权所有. 京ICP备12345678号
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Website;
