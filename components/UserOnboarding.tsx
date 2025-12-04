import React, { useState, useEffect } from 'react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { Home, Users, FileText, DollarSign, Wrench, Settings, Info } from 'lucide-react';

interface TourStep {
  id: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  targetId?: string;
}

interface UserOnboardingProps {
  isVisible: boolean;
  onClose: () => void;
  userId?: string;
}

export const UserOnboarding: React.FC<UserOnboardingProps> = ({ isVisible, onClose, userId }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [hasSeenTour, setHasSeenTour] = useState(false);

  const tourSteps: TourStep[] = [
    {
      id: 1,
      title: '欢迎使用公寓管家',
      description: '这是您的仪表盘，展示了关键的业务数据和统计信息。',
      icon: <Home className="w-6 h-6 text-blue-500" />
    },
    {
      id: 2,
      title: '房源管理',
      description: '管理您的所有房源信息，包括新增、编辑和查看房源详情。',
      icon: <Home className="w-6 h-6 text-green-500" />
    },
    {
      id: 3,
      title: '租客管理',
      description: '管理租客信息，包括租客档案、合同和支付记录。',
      icon: <Users className="w-6 h-6 text-purple-500" />
    },
    {
      id: 4,
      title: '合同管理',
      description: '创建和管理租赁合同，包括签署、续签和终止合同。',
      icon: <FileText className="w-6 h-6 text-orange-500" />
    },
    {
      id: 5,
      title: '财务管理',
      description: '查看和管理财务数据，包括账单、支付和报表。',
      icon: <DollarSign className="w-6 h-6 text-yellow-500" />
    },
    {
      id: 6,
      title: '维修管理',
      description: '处理维修工单，包括创建、分配和跟踪维修进度。',
      icon: <Wrench className="w-6 h-6 text-red-500" />
    },
    {
      id: 7,
      title: '系统设置',
      description: '自定义系统设置，包括公司信息、用户权限和通知设置。',
      icon: <Settings className="w-6 h-6 text-gray-500" />
    }
  ];

  useEffect(() => {
    // 检查用户是否已经看过引导
    const seenTour = localStorage.getItem(`onboarding-seen-${userId}`);
    setHasSeenTour(seenTour === 'true');
  }, [userId]);

  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    // 标记用户已经看过引导
    localStorage.setItem(`onboarding-seen-${userId}`, 'true');
    setHasSeenTour(true);
    onClose();
  };

  const handleSkip = () => {
    // 标记用户已经跳过引导
    localStorage.setItem(`onboarding-seen-${userId}`, 'true');
    setHasSeenTour(true);
    onClose();
  };

  if (!isVisible || hasSeenTour) return null;

  const currentTourStep = tourSteps[currentStep];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <Card className="w-full max-w-lg">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">新手指南</h2>
            <button 
              onClick={handleSkip}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              {currentTourStep.icon}
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">{currentTourStep.title}</h3>
            <p className="text-gray-600">{currentTourStep.description}</p>
          </div>

          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              {tourSteps.map((step, index) => (
                <div 
                  key={step.id}
                  className={`w-3 h-3 rounded-full transition-all ${index === currentStep ? 'bg-blue-500 w-6' : 'bg-gray-300'}`}
                ></div>
              ))}
            </div>

            <div className="flex gap-3">
              {currentStep > 0 && (
                <Button variant="outline" onClick={handlePrevious}>
                  上一步
                </Button>
              )}
              <Button onClick={handleNext}>
                {currentStep === tourSteps.length - 1 ? '完成' : '下一步'}
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

// 功能提示组件
interface FeatureTipProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  onClose: () => void;
  placement?: 'top' | 'bottom' | 'left' | 'right';
  targetId?: string;
}

export const FeatureTip: React.FC<FeatureTipProps> = ({ 
  title, 
  description, 
  icon = <Info className="w-5 h-5" />, 
  onClose, 
  placement = 'bottom',
  targetId 
}) => {
  return (
    <div className="fixed z-50 pointer-events-none">
      <div className="bg-white rounded-lg shadow-lg p-4 max-w-xs pointer-events-auto">
        <div className="flex items-start gap-3">
          <div className="text-blue-500">{icon}</div>
          <div className="flex-1">
            <h4 className="font-medium text-gray-900 mb-1">{title}</h4>
            <p className="text-sm text-gray-600 mb-3">{description}</p>
            <div className="flex justify-end">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onClose}
                className="text-xs"
              >
                知道了
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 帮助提示组件
interface HelpTooltipProps {
  children: React.ReactNode;
  content: string;
}

export const HelpTooltip: React.FC<HelpTooltipProps> = ({ children, content }) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative inline-block">
      <div 
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        className="cursor-help"
      >
        {children}
      </div>
      {isVisible && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 p-3 bg-gray-900 text-white text-xs rounded-lg shadow-lg whitespace-nowrap z-50">
          {content}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45"></div>
        </div>
      )}
    </div>
  );
};
