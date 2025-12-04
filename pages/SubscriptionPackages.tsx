import React, { useState, useEffect } from 'react';
import { Card, Button, Badge } from '../components/UI';
import { api } from '../services/api';
import { LayoutDashboard, CheckCircle, Clock, TrendingUp, Check } from 'lucide-react';

const SubscriptionPackages: React.FC = () => {
  const [packages, setPackages] = useState<any[]>([]);
  const [currentPackage, setCurrentPackage] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [packagesRes, currentRes] = await Promise.all([
          api.subscription.getPackages(),
          api.subscription.getCurrentPackage()
        ]);

        if (packagesRes.success && packagesRes.data && Array.isArray(packagesRes.data.packages)) {
          setPackages(packagesRes.data.packages);
        } else {
          const errorMsg = '无效的套餐数据格式';
          console.error(errorMsg);
          setPackages([]);
          setError(errorMsg);
        }

        if (currentRes.success && currentRes.data && currentRes.data.package) {
          setCurrentPackage(currentRes.data);
          setSelectedPackage(currentRes.data.package.id);
        } else {
          const errorMsg = '无效的当前套餐数据格式';
          console.error(errorMsg);
          setCurrentPackage(null);
          setSelectedPackage(null);
          setError(errorMsg);
        }
      } catch (error) {
        const errorMsg = `Failed to load subscription data: ${(error as Error).message}`;
        console.error(errorMsg);
        setPackages([]);
        setCurrentPackage(null);
        setSelectedPackage(null);
        setError(errorMsg);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSelectPackage = (packageId: string) => {
    setSelectedPackage(packageId);
  };

  const handleChangePackage = async () => {
    if (!selectedPackage) {
      const errorMsg = '未选择套餐';
      console.error(errorMsg);
      setError(errorMsg);
      alert(errorMsg);
      return;
    }

    try {
      const res = await api.subscription.changePackage(selectedPackage);
      
      if (res.success && res.data && res.data.order) {
        setError(null);
        alert('套餐变更已提交，请完成支付');
      } else {
        const errorMsg = '无效的套餐变更结果';
        console.error(errorMsg);
        setError(errorMsg);
        alert('套餐变更失败，请重试');
      }
    } catch (error) {
      const errorMsg = `Failed to change package: ${(error as Error).message}`;
      console.error(errorMsg);
      setError(errorMsg);
      alert('套餐变更失败，请重试');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm font-medium text-red-800">{error}</span>
          </div>
        </div>
      )}
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">订阅套餐</h1>
          <p className="text-slate-500 mt-1">选择适合您业务的订阅方案</p>
        </div>
        {currentPackage?.subscription && currentPackage?.package && (
          <div className="bg-slate-50 p-3 rounded-lg">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge color={currentPackage.subscription.status === 'active' ? 'green' : 'yellow'}>
                {currentPackage.subscription.status === 'active' ? '当前有效' : '已过期'}
              </Badge>
              <span className="text-sm text-slate-600">
                当前套餐：{currentPackage.package.name} | 到期时间：{currentPackage.subscription.endDate || '未知'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Packages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {packages.map((pkg) => {
          // 使用更稳定的key
          const key = pkg.id || `${pkg.name}-${pkg.price}`;
          
          // 更安全的属性访问
          const isCurrent = currentPackage?.package?.id === pkg.id;
          const isSelected = selectedPackage === pkg.id;
          
          return (
            <Card 
              key={key} 
              className={`relative overflow-hidden transition-all duration-300 shadow-sm hover:shadow-lg ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
            >
              {pkg.isRecommended && (
                <div className="absolute top-0 right-0 bg-blue-600 text-white px-4 py-1 text-sm font-medium">
                  推荐
                </div>
              )}
              
              <div className="p-6">
                <h3 className="text-xl font-bold text-slate-900 mb-2">{pkg.name || '未命名套餐'}</h3>
                <p className="text-slate-500 mb-4">{pkg.description || '无描述'}</p>
                
                <div className="mb-6">
                  <span className="text-3xl font-bold text-slate-900">¥{pkg.price || 0}</span>
                  <span className="text-slate-500 ml-1">/月</span>
                </div>

                {/* Features */}
                <div className="space-y-3 mb-8">
                  {(pkg.features || []).map((feature: string, index: number) => (
                    <div key={index} className="flex items-start gap-2">
                      <Check size={18} className="text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-700 text-sm">{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  {isCurrent ? (
                    <Button variant="secondary" className="w-full" disabled>
                      <CheckCircle size={16} className="mr-2" />
                      当前使用此套餐
                    </Button>
                  ) : (
                    <Button 
                      className="w-full" 
                      onClick={() => handleSelectPackage(pkg.id || '')}
                      variant={isSelected ? 'primary' : 'outline'}
                    >
                      {isSelected ? '立即升级' : '选择套餐'}
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Change Package Button */}
      {selectedPackage && currentPackage?.package && selectedPackage !== currentPackage.package.id && (
        <div className="flex justify-center mt-8">
          <Button size="lg" onClick={handleChangePackage}>
            确认变更套餐
          </Button>
        </div>
      )}

      {/* Empty State */}
      {packages.length === 0 && !isLoading && (
        <div className="bg-white p-8 rounded-xl text-center">
          <div className="w-24 h-24 mx-auto mb-4 opacity-50">
            <LayoutDashboard size={96} className="text-slate-300" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-2">暂无可用套餐</h3>
          <p className="text-slate-500 mb-6">请联系管理员获取可用的订阅套餐</p>
          <Button onClick={() => window.location.reload()}>
            刷新页面
          </Button>
        </div>
      )}

      {/* Subscription Info */}
      <Card className="p-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4">订阅说明</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
              <Clock size={20} />
            </div>
            <div>
              <h4 className="font-medium text-slate-900 mb-1">灵活续费</h4>
              <p className="text-sm text-slate-500">支持月付、季付、年付，可随时调整</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2 bg-green-100 text-green-600 rounded-lg">
              <CheckCircle size={20} />
            </div>
            <div>
              <h4 className="font-medium text-slate-900 mb-1">无隐藏费用</h4>
              <p className="text-sm text-slate-500">明码标价，无任何隐性消费</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
              <TrendingUp size={20} />
            </div>
            <div>
              <h4 className="font-medium text-slate-900 mb-1">按需升级</h4>
              <p className="text-sm text-slate-500">根据业务发展，随时升级套餐</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SubscriptionPackages;
