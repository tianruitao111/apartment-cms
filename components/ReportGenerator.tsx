import React, { useState } from 'react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { Select } from './forms/Select';
import { Download, FileText, Calendar, Filter, Search, RefreshCw } from 'lucide-react';

interface ReportType {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  categories: string[];
  availableFormats: string[];
}

interface ReportGeneratorProps {
  onGenerateReport: (type: string, params: any) => void;
  onExportReport: (type: string, format: string, params: any) => void;
}

const reportTypes: ReportType[] = [
  {
    id: 'financial_summary',
    name: '财务汇总报表',
    description: '包含收入、支出、利润等财务数据的汇总报表',
    icon: <FileText className="w-6 h-6 text-blue-500" />,
    categories: ['财务', '汇总'],
    availableFormats: ['PDF', 'Excel', 'CSV']
  },
  {
    id: 'tenant_list',
    name: '租客列表报表',
    description: '包含所有租客信息的详细报表',
    icon: <FileText className="w-6 h-6 text-green-500" />,
    categories: ['租客', '列表'],
    availableFormats: ['Excel', 'CSV', 'PDF']
  },
  {
    id: 'property_occupancy',
    name: '房源入住率报表',
    description: '展示房源入住情况和入住率统计',
    icon: <FileText className="w-6 h-6 text-purple-500" />,
    categories: ['房源', '统计'],
    availableFormats: ['PDF', 'Excel', 'PNG']
  },
  {
    id: 'rent_collection',
    name: '租金收缴报表',
    description: '展示租金收缴情况和拖欠情况',
    icon: <FileText className="w-6 h-6 text-orange-500" />,
    categories: ['财务', '收缴'],
    availableFormats: ['Excel', 'CSV', 'PDF']
  },
  {
    id: 'maintenance_report',
    name: '维修工单报表',
    description: '展示维修工单的处理情况和统计',
    icon: <FileText className="w-6 h-6 text-red-500" />,
    categories: ['维修', '统计'],
    availableFormats: ['PDF', 'Excel', 'CSV']
  }
];

export const ReportGenerator: React.FC<ReportGeneratorProps> = ({ onGenerateReport, onExportReport }) => {
  const [selectedReport, setSelectedReport] = useState<string>(reportTypes[0].id);
  const [dateRange, setDateRange] = useState<string>('month');
  const [format, setFormat] = useState<string>('PDF');
  const [isGenerating, setIsGenerating] = useState(false);
  const [filters, setFilters] = useState<any>({});

  const handleGenerate = () => {
    setIsGenerating(true);
    onGenerateReport(selectedReport, { dateRange, filters });
    setTimeout(() => setIsGenerating(false), 1500);
  };

  const handleExport = () => {
    setIsGenerating(true);
    onExportReport(selectedReport, format, { dateRange, filters });
    setTimeout(() => setIsGenerating(false), 1500);
  };

  const currentReport = reportTypes.find(r => r.id === selectedReport);

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
          <FileText className="w-6 h-6 text-blue-500" /> 报表生成器
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Report Type Selection */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">报表类型</label>
            <Select
              options={reportTypes.map(rt => ({ value: rt.id, label: rt.name }))}
              value={selectedReport}
              onChange={(e) => setSelectedReport(e.target.value)}
              className="w-full"
            />
            {currentReport && (
              <p className="text-xs text-slate-500 mt-1">{currentReport.description}</p>
            )}
          </div>

          {/* Date Range */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">时间范围</label>
            <div className="flex items-center gap-2">
              <Select
                options={[
                  { value: 'week', label: '近7天' },
                  { value: 'month', label: '本月' },
                  { value: 'quarter', label: '本季度' },
                  { value: 'year', label: '本年' },
                  { value: 'custom', label: '自定义' }
                ]}
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="flex-1"
              />
              {dateRange === 'custom' && (
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                  <span className="text-slate-400">至</span>
                  <input
                    type="date"
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Export Format */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">导出格式</label>
            <Select
              options={currentReport?.availableFormats.map(fmt => ({ value: fmt, label: fmt })) || []}
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 mt-6">
          <Button
            variant="primary"
            onClick={handleGenerate}
            isLoading={isGenerating}
            className="flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            生成报表
          </Button>
          <Button
            variant="secondary"
            onClick={handleExport}
            isLoading={isGenerating}
            className="flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            导出报表
          </Button>
          <Button
            variant="outline"
            className="flex items-center gap-2"
          >
            <Filter className="w-4 h-4" />
            高级筛选
          </Button>
        </div>
      </Card>

      {/* Recent Reports */}
      <Card className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-slate-900">最近生成的报表</h3>
          <Button variant="ghost" size="sm" className="text-sm">
            <RefreshCw className="w-4 h-4 mr-1" />
            刷新
          </Button>
        </div>

        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-medium text-slate-900">财务汇总报表</h4>
                  <p className="text-xs text-slate-500">生成于 2024-01-15 14:30 | PDF格式</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" className="text-xs">
                <Download className="w-4 h-4 mr-1" />
                下载
              </Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

// 报表预览组件
interface ReportPreviewProps {
  reportData?: any;
  isLoading?: boolean;
  onExport?: (format: string) => void;
}

export const ReportPreview: React.FC<ReportPreviewProps> = ({ reportData, isLoading, onExport }) => {
  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="flex flex-col items-center justify-center py-12">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-500 mb-4" />
          <p className="text-slate-500">正在生成报表...</p>
        </div>
      </Card>
    );
  }

  if (!reportData) {
    return (
      <Card className="p-6">
        <div className="flex flex-col items-center justify-center py-12 text-slate-400">
          <FileText className="w-12 h-12 mb-4" />
          <h3 className="text-lg font-medium">请选择报表类型并生成</h3>
          <p className="text-sm mt-2">选择报表类型、时间范围和导出格式，然后点击生成报表按钮</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-slate-900">报表预览</h3>
        <div className="flex gap-2">
          {['PDF', 'Excel', 'CSV'].map((format) => (
            <Button
              key={format}
              variant="outline"
              size="sm"
              onClick={() => onExport?.(format)}
              className="flex items-center gap-1 text-xs"
            >
              <Download className="w-4 h-4" />
              导出{format}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {/* Report Header */}
        <div className="border-b border-slate-200 pb-4">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">{reportData.title}</h2>
          <div className="flex flex-wrap gap-4 text-sm text-slate-500">
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {reportData.dateRange}
            </span>
            <span className="flex items-center gap-1">
              <FileText className="w-4 h-4" />
              {reportData.generatedAt}
            </span>
            <span className="flex items-center gap-1">
              <FileText className="w-4 h-4" />
              {reportData.generatedBy}
            </span>
          </div>
        </div>

        {/* Report Content */}
        <div className="space-y-4">
          {reportData.sections.map((section: any, index: number) => (
            <div key={index} className="space-y-2">
              <h3 className="text-lg font-semibold text-slate-800">{section.title}</h3>
              <div className="bg-slate-50 p-4 rounded-lg">
                {section.content}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};
