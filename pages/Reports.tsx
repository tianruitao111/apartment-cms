import React, { useState, useEffect } from 'react';
import { Download, Calendar, Filter, TrendingUp, Home, Users, DollarSign, MapPin, BarChart3, PieChart } from 'lucide-react';
import { Card, Button, Select, Input } from '../components/UI';
import { BarChart, LineChart, PieChart as PieChartComponent, MetricsGrid } from '../components/Charts';
import { api } from '../services/api';

export const Reports: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter' | 'year'>('month');
  const [reportType, setReportType] = useState<'overview' | 'financial' | 'properties' | 'tenants'>('overview');
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportData, setReportData] = useState<any>(null);

  // Mock report data
  const mockReportData = {
    overview: {
      metrics: [
        {
          title: "总营收",
          value: "¥ 256,800",
          change: { value: 12.5, type: 'increase' },
          chartData: [45, 52, 38, 65, 72, 68, 80, 90],
          color: '#10b981',
          icon: <DollarSign className="text-emerald-600" size={24} />
        },
        {
          title: "出租率",
          value: "92%",
          change: { value: 3.2, type: 'increase' },
          chartData: [85, 88, 90, 91, 92, 93, 94, 92],
          color: '#3b82f6',
          icon: <Home className="text-blue-600" size={24} />
        },
        {
          title: "新增租客",
          value: "28",
          change: { value: 8.1, type: 'increase' },
          chartData: [20, 22, 25, 28, 30, 32, 35, 28],
          color: '#f59e0b',
          icon: <Users className="text-orange-600" size={24} />
        },
        {
          title: "平均租金",
          value: "¥ 4,200",
          change: { value: 2.5, type: 'increase' },
          chartData: [3800, 3900, 4000, 4100, 4200, 4300, 4400, 4200],
          color: '#8b5cf6',
          icon: <TrendingUp className="text-purple-600" size={24} />
        }
      ],
      charts: {
        revenue: [
          { x: '1月', y: 45000 },
          { x: '2月', y: 52000 },
          { x: '3月', y: 48000 },
          { x: '4月', y: 65000 },
          { x: '5月', y: 72000 },
          { x: '6月', y: 68000 }
        ],
        occupancy: [
          { label: '一室', value: 45, color: '#3b82f6' },
          { label: '两室', value: 32, color: '#10b981' },
          { label: '三室', value: 18, color: '#f59e0b' },
          { label: '其他', value: 5, color: '#8b5cf6' }
        ],
        regions: [
          { label: '朝阳区', value: 35, color: '#3b82f6' },
          { label: '海淀区', value: 28, color: '#10b981' },
          { label: '丰台区', value: 18, color: '#f59e0b' },
          { label: '东城区', value: 12, color: '#8b5cf6' },
          { label: '其他', value: 7, color: '#ef4444' }
        ]
      }
    },
    financial: {
      // Financial report data would go here
    },
    properties: {
      // Properties report data would go here
    },
    tenants: {
      // Tenants report data would go here
    }
  };

  useEffect(() => {
    // Fetch report data from API
    const fetchReportData = async () => {
      setIsGenerating(true);
      try {
        let response;
        if (reportType === 'overview') {
          response = await api.analytics.getDashboard();
          if (response.success && response.data && response.data.dashboard) {
            setReportData(response.data.dashboard.overview);
          }
        } else if (reportType === 'financial') {
          // Generate date range based on timeRange
          const endDate = new Date();
          const startDate = new Date();
          if (timeRange === 'week') {
            startDate.setDate(startDate.getDate() - 7);
          } else if (timeRange === 'month') {
            startDate.setMonth(startDate.getMonth() - 1);
          } else if (timeRange === 'quarter') {
            startDate.setMonth(startDate.getMonth() - 3);
          } else if (timeRange === 'year') {
            startDate.setFullYear(startDate.getFullYear() - 1);
          }
          response = await api.analytics.getFinancialReport(
            startDate.toISOString().split('T')[0],
            endDate.toISOString().split('T')[0]
          );
          if (response.success && response.data && response.data.report) {
            setReportData(response.data.report);
          }
        } else if (reportType === 'properties') {
          response = await api.analytics.getPropertyAnalysis();
          if (response.success && response.data && response.data.properties) {
            setReportData(response.data.properties);
          }
        }
      } catch (error) {
        console.error('Failed to fetch report data:', error);
        // Fallback to mock data if API call fails
        setReportData(mockReportData[reportType]);
      } finally {
        setIsGenerating(false);
      }
    };

    fetchReportData();
  }, [reportType, timeRange]);

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    // Simulate report generation
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsGenerating(false);
    
    // Trigger download
    const blob = new Blob(['Report data would be here'], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `公寓管家报告_${new Date().toISOString().split('T')[0]}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!reportData) {
    return (
      <div className="h-96 flex flex-col items-center justify-center text-slate-400">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        <p className="mt-4">正在生成报告...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 mobile-optimized">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">数据分析报告</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            深入了解业务表现和市场趋势
          </p>
        </div>
        
        <div className="flex gap-2 sm:gap-3 w-full sm:w-auto">
          <Button variant="outline" onClick={handleGenerateReport} isLoading={isGenerating} className="flex-1 sm:flex-none">
            <Download size={16} className="mr-1 sm:mr-2" />
            导出报告
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-3 sm:p-4">
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500">
            <Filter size={14} className="sm:size-4" />
            <span>筛选条件:</span>
          </div>
          
          <div className="grid grid-cols-2 sm:flex gap-2 sm:gap-3 w-full sm:w-auto">
            <Select 
              value={reportType}
              onChange={(e) => setReportType(e.target.value as any)}
              options={[
                { label: '运营总览', value: 'overview' },
                { label: '财务报表', value: 'financial' },
                { label: '房源分析', value: 'properties' },
                { label: '租客分析', value: 'tenants' }
              ]}
              className="w-full sm:w-40"
            />
            
            <Select 
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as any)}
              options={[
                { label: '近7天', value: 'week' },
                { label: '本月', value: 'month' },
                { label: '本季度', value: 'quarter' },
                { label: '本年', value: 'year' }
              ]}
              className="w-full sm:w-32"
            />
          </div>
          
          <div className="flex gap-2 w-full sm:w-auto">
            <Input type="date" placeholder="开始日期" className="flex-1 sm:w-32" />
            <span className="text-slate-400 hidden sm:inline">至</span>
            <Input type="date" placeholder="结束日期" className="flex-1 sm:w-32" />
          </div>
        </div>
      </Card>

      {/* Report Content */}
      {reportType === 'overview' && (
        <div className="space-y-4 sm:space-y-6">
          {/* Key Metrics */}
          <MetricsGrid metrics={reportData.metrics} />
          
          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Revenue Trend */}
            <Card className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-0 mb-3 sm:mb-4">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2 text-sm sm:text-base">
                  <TrendingUp size={18} className="text-green-500 sm:size-5" />
                  营收趋势分析
                </h3>
                <span className="text-xs sm:text-sm text-slate-500">{timeRange === 'month' ? '月度' : '季度'}数据</span>
              </div>
              <LineChart 
                data={reportData.charts.revenue}
                height={180}
                color="#10b981"
              />
            </Card>
            
            {/* Occupancy Distribution */}
            <Card className="p-4 sm:p-6">
              <h3 className="font-semibold text-slate-900 mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
                <Home size={18} className="text-blue-500 sm:size-5" />
                户型分布统计
              </h3>
              <PieChartComponent 
                data={reportData.charts.occupancy}
                size={160}
              />
            </Card>
          </div>
          
          {/* Region Distribution */}
          <Card className="p-4 sm:p-6">
            <h3 className="font-semibold text-slate-900 mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
              <MapPin size={18} className="text-purple-500 sm:size-5" />
              区域房源分布
            </h3>
            <BarChart 
              data={reportData.charts.regions}
              height={150}
              showValues={true}
            />
          </Card>
          
          {/* Detailed Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <Card className="p-3 sm:p-4 text-center">
              <div className="bg-blue-50 p-2 sm:p-3 rounded-lg inline-block mb-2 sm:mb-3">
                <Calendar className="text-blue-600" size={20} />
              </div>
              <h4 className="font-semibold text-slate-900 text-sm sm:text-base">平均出租周期</h4>
              <p className="text-xl sm:text-2xl font-bold text-blue-600 mt-1 sm:mt-2">15 天</p>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">较上月减少 2 天</p>
            </Card>
            
            <Card className="p-3 sm:p-4 text-center">
              <div className="bg-green-50 p-2 sm:p-3 rounded-lg inline-block mb-2 sm:mb-3">
                <DollarSign className="text-green-600" size={20} />
              </div>
              <h4 className="font-semibold text-slate-900 text-sm sm:text-base">租金回报率</h4>
              <p className="text-xl sm:text-2xl font-bold text-green-600 mt-1 sm:mt-2">4.8%</p>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">高于行业平均水平</p>
            </Card>
            
            <Card className="p-3 sm:p-4 text-center">
              <div className="bg-orange-50 p-2 sm:p-3 rounded-lg inline-block mb-2 sm:mb-3">
                <Users className="text-orange-600" size={20} />
              </div>
              <h4 className="font-semibold text-slate-900 text-sm sm:text-base">租客满意度</h4>
              <p className="text-xl sm:text-2xl font-bold text-orange-600 mt-1 sm:mt-2">92%</p>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">基于 156 份评价</p>
            </Card>
          </div>
        </div>
      )}
      
      {/* Financial Report */}
      {reportType === 'financial' && (
        <Card className="p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-3 sm:mb-4">财务报表</h2>
          <p className="text-slate-500 text-sm sm:text-base">财务报告功能开发中...</p>
        </Card>
      )}
      
      {/* Properties Report */}
      {reportType === 'properties' && (
        <Card className="p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-3 sm:mb-4">房源分析报告</h2>
          <p className="text-slate-500 text-sm sm:text-base">房源分析报告功能开发中...</p>
        </Card>
      )}
      
      {/* Tenants Report */}
      {reportType === 'tenants' && (
        <Card className="p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-3 sm:mb-4">租客分析报告</h2>
          <p className="text-slate-500 text-sm sm:text-base">租客分析报告功能开发中...</p>
        </Card>
      )}

      {/* Report Footer */}
      <Card className="p-4 sm:p-6 bg-slate-50 border-slate-200">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
          <div>
            <p className="text-xs sm:text-sm text-slate-600">
              报告生成时间: {new Date().toLocaleString('zh-CN')}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              数据来源: 公寓管家管理系统
            </p>
          </div>
          
          <div className="flex gap-2 sm:gap-3 mobile-button-group">
            <Button variant="outline" size="sm">
              <BarChart3 size={14} className="mr-1 sm:mr-2" />
              打印图表
            </Button>
            <Button variant="outline" size="sm">
              <PieChart size={14} className="mr-1 sm:mr-2" />
              导出数据
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};