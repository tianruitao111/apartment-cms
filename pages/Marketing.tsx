import React, { useState, useEffect } from 'react';
import { Megaphone, Smartphone, Globe, Layers, Sparkles, CheckCircle, ArrowLeft, RefreshCw, Copy, Wand2, Hash, Settings, Users, Plus, Link as LinkIcon, Trash2, Save, Type, Image, Palette, LayoutTemplate, XCircle, Check, Lock, Send, BellRing, Download, QrCode, ImageIcon, Upload, Camera, CheckSquare, Square, MapPin, Map, ShoppingBag, Edit3, Unlock, ChevronLeft, ChevronRight, Grid, ZoomIn, X, CheckSquare2, Sticker, HelpCircle, BookmarkPlus } from 'lucide-react';
import { Card, Button, Input, Select, Badge, Modal } from '../components/UI';
import { mockProperties, mockPromotionChannels, mockEmployees } from '../services/mockData';
import { PromotionChannel, Property } from '../types';
import { api } from '../services/api';

// --- Platform Specific Templates ---
const PLATFORM_TEMPLATES: Record<string, string[]> = {
  xhs: [
    "💥 哭死！北京{area}竟然能住这么好？{price}拿下！",
    "🏠 沉浸式看房｜独居女孩的梦中情房✨",
    "🔥 房东直租无中介！这装修绝了，拎包入住...",
    "🤫 捡漏贴！{community}精装{type}，手慢无！"
  ],
  '58': [
    "【房东直租】{community} {type} 精装全配 随时看房",
    "{area}核心地段 {community} {type} 南向采光好 无中介费",
    "近地铁 押一付一 {community} {type} 拎包入住",
    "【急租】{area} {community} {type} 价格可谈"
  ],
  anjuke: [
    "【房东直租】{community} {type} 精装全配 随时看房",
    "{area}核心地段 {community} {type} 南向采光好 无中介费",
    "近地铁 押一付一 {community} {type} 拎包入住",
    "【品牌公寓】{community} 专业保洁 维修免费"
  ],
  xianyu: [
    "工作调动急转！{community} {type} 无中介费",
    "房东直租！{area} {type} 捡漏价{price} 随时入住",
    "个人转租 仅限女生 {community} {type} 干净卫生",
    "室友回老家了，{community} {type} 诚心找室友"
  ],
  gaode: [
    "距地铁500米 {community} {type} {price}/月",
    "{area}核心商圈 {community} 精装{type} 交通便利",
    "{community} {type} 步行至地铁站仅需5分钟",
    "通勤首选 {community} {type} 周边配套齐全"
  ]
};

// --- Dynamic Poster Generator Logic (Text Only) ---

// 1. Color Palettes (Xiaohongshu Aesthetic: Dopamine, Retro, Minimal)
const PALETTES = [
    { name: '警戒黄', bg: '#FFD700', text: '#000000', accent: '#FFFFFF', border: '#000000' },
    { name: '极简黑', bg: '#000000', text: '#39FF14', accent: '#FF00FF', border: '#FFFFFF' },
    { name: '多巴胺粉', bg: '#FF69B4', text: '#FFFFFF', accent: '#FFFF00', border: '#FFFFFF' },
    { name: '克莱因蓝', bg: '#002FA7', text: '#FFFFFF', accent: '#FFD700', border: '#FFFFFF' },
    { name: '牛皮纸', bg: '#d4c49c', text: '#3e2723', accent: '#8d6e63', border: '#3e2723' },
    { name: '薄荷绿', bg: '#ccffcc', text: '#006600', accent: '#ff6666', border: '#006600' },
    { name: '复古红', bg: '#8B0000', text: '#FFD700', accent: '#FFFFFF', border: '#FFD700' },
    { name: '爱马仕橙', bg: '#f37021', text: '#FFFFFF', accent: '#000000', border: '#FFFFFF' },
    { name: '薰衣草', bg: '#E6E6FA', text: '#4B0082', accent: '#FF1493', border: '#4B0082' },
    { name: '报纸灰', bg: '#f0f0f0', text: '#1a1a1a', accent: '#ff3333', border: '#1a1a1a' },
    { name: '荧光紫', bg: '#7B68EE', text: '#00FA9A', accent: '#FFFFFF', border: '#000000' },
    { name: '珊瑚暖', bg: '#FF7F50', text: '#8B0000', accent: '#FFFACD', border: '#8B0000' },
];

// 2. Fonts (Expressive & Bold)
const FONTS = [
    { name: '站酷庆科黄油体', family: "'ZCOOL QingKe HuangYou', sans-serif" },
    { name: '站酷快乐体', family: "'ZCOOL KuaiLe', cursive" },
    { name: '马善政毛笔', family: "'Ma Shan Zheng', cursive" },
    { name: '思源黑体粗', family: "'Noto Sans SC', sans-serif", weight: '900' },
];

// 3. Background Patterns (CSS)
const PATTERNS = [
    'none',
    'grid', // linear-gradient grid
    'lines', // notebook lines
    'dots', // radial gradient dots
    'diagonal', // repeating linear gradient
    'checker', // checkerboard
];

// 4. Layout Styles
const LAYOUTS = ['center', 'tilted', 'split', 'border-box', 'big-word'];

// Type Definition
export interface PosterTemplate {
  id: string;
  name: string;
  layoutType: string;
  style: {
      backgroundColor: string;
      color: string;
      fontFamily: string;
      fontWeight?: string;
      accentColor: string;
      borderColor: string;
      backgroundImage?: string;
      textShadow?: string;
      boxShadow?: string;
  };
  tags?: string[];
}

// Generator Function
const generateTemplates = (count: number): PosterTemplate[] => {
    const templates: PosterTemplate[] = [];
    for (let i = 0; i < count; i++) {
        const palette = PALETTES[i % PALETTES.length]; // Cycle through palettes
        const font = FONTS[Math.floor(Math.random() * FONTS.length)];
        const layout = LAYOUTS[Math.floor(Math.random() * LAYOUTS.length)];
        const pattern = PATTERNS[Math.floor(Math.random() * PATTERNS.length)];
        
        let bgImage = '';
        if (pattern === 'grid') {
            bgImage = `linear-gradient(${palette.accent}33 1px, transparent 1px), linear-gradient(90deg, ${palette.accent}33 1px, transparent 1px)`;
        } else if (pattern === 'lines') {
            bgImage = `linear-gradient(${palette.bg} 96%, ${palette.accent}44 96%)`;
        } else if (pattern === 'diagonal') {
            bgImage = `repeating-linear-gradient(45deg, ${palette.bg}, ${palette.bg} 10px, ${palette.accent}22 10px, ${palette.accent}22 20px)`;
        } else if (pattern === 'dots') {
            bgImage = `radial-gradient(${palette.accent}44 2px, transparent 2px)`;
        }

        templates.push({
            id: `style_${Date.now()}_${i}`,
            name: `${palette.name}·${font.name.substr(0,2)}`,
            layoutType: layout,
            style: {
                backgroundColor: palette.bg,
                color: palette.text,
                fontFamily: font.family,
                fontWeight: font.weight || 'normal',
                accentColor: palette.accent,
                borderColor: palette.border,
                backgroundImage: bgImage,
                // Randomly add shadows for impact
                textShadow: Math.random() > 0.5 ? `2px 2px 0px ${palette.border}` : 'none',
            },
            tags: [palette.name, layout]
        });
    }
    return templates;
};

// Initialize 50 unique styles
const INITIAL_POSTER_STYLES = generateTemplates(50);


// --- Poster Renderer Component (PURE TEXT & CSS) ---
const PosterRenderer: React.FC<{
    template: PosterTemplate;
    mainTitle: string;
    subTitle: string;
    tag?: string;
    emoji?: string;
    className?: string;
}> = ({ template, mainTitle, subTitle, tag, emoji, className = '' }) => {
    const s = template.style;

    // Common Text Block Style
    const textBlockStyle = {
        fontFamily: s.fontFamily,
        fontWeight: s.fontWeight,
        color: s.color,
        textShadow: s.textShadow,
    };

    const containerStyle: React.CSSProperties = {
        backgroundColor: s.backgroundColor,
        backgroundImage: s.backgroundImage,
        backgroundSize: s.backgroundImage?.includes('gradient') ? (s.backgroundImage.includes('96%') ? '100% 30px' : '20px 20px') : undefined,
    };

    return (
        <div className={`relative w-full h-full overflow-hidden flex flex-col ${className}`} style={containerStyle}>
            {/* --- LAYOUT: CENTER (Classic Big Poster) --- */}
            {template.layoutType === 'center' && (
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-6">
                    <div className="border-4 p-6 rounded-xl relative w-full" style={{ borderColor: s.borderColor, backgroundColor: 'rgba(255,255,255,0.1)' }}>
                        <h1 className="text-5xl leading-tight mb-2 break-words whitespace-pre-wrap" style={textBlockStyle}>{mainTitle}</h1>
                        <div className="absolute -top-6 -right-6 text-6xl transform rotate-12 drop-shadow-md">{emoji}</div>
                    </div>
                    <div className="px-4 py-2 rounded-full text-xl font-bold transform -rotate-2 shadow-lg border-2" style={{ backgroundColor: s.accentColor, color: s.backgroundColor, borderColor: s.borderColor }}>
                        {subTitle}
                    </div>
                    {tag && <span className="text-sm font-mono opacity-90 border-2 border-current px-2 py-1 rounded bg-white/20" style={{ color: s.color }}>#{tag}</span>}
                </div>
            )}

            {/* --- LAYOUT: TILTED (Dynamic & Trendy) --- */}
            {template.layoutType === 'tilted' && (
                <div className="flex-1 flex flex-col items-center justify-center p-4 relative">
                    <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: `radial-gradient(${s.color} 1px, transparent 1px)`, backgroundSize: '10px 10px' }}></div>
                    <div className="transform -rotate-6 bg-white/90 p-8 shadow-xl border-4" style={{ borderColor: s.borderColor }}>
                        <h1 className="text-6xl font-black leading-none mb-4 text-center whitespace-pre-wrap" style={{ ...textBlockStyle, color: s.borderColor, textShadow: 'none', WebkitTextStroke: `1px ${s.color}` }}>
                            {mainTitle}
                        </h1>
                        <p className="text-xl font-bold text-center px-2 py-1" style={{ color: s.backgroundColor, backgroundColor: s.color }}>{subTitle} {emoji}</p>
                    </div>
                    {tag && <div className="absolute bottom-8 right-8 text-2xl font-bold opacity-80" style={{ color: s.color, textShadow: `2px 2px 0px ${s.accentColor}` }}>#{tag}</div>}
                </div>
            )}

            {/* --- LAYOUT: SPLIT (Structured) --- */}
            {template.layoutType === 'split' && (
                <div className="flex-1 flex flex-col">
                    <div className="flex-1 flex items-center justify-center p-6 relative" style={{ backgroundColor: s.accentColor }}>
                        <div className="text-9xl absolute opacity-30 blur-sm">{emoji}</div>
                        <h1 className="text-5xl font-bold relative z-10 text-center leading-tight break-words w-full" style={{ color: s.backgroundColor }}>{mainTitle}</h1>
                    </div>
                    <div className="h-1/3 flex flex-col items-center justify-center p-4 border-t-4" style={{ backgroundColor: s.backgroundColor, borderColor: s.borderColor }}>
                        <div className="text-center">
                            <p className="text-2xl font-bold mb-2" style={{ color: s.color }}>{subTitle}</p>
                            {tag && <span className="px-3 py-1 rounded-full text-xs font-bold border" style={{ backgroundColor: s.color, color: s.backgroundColor, borderColor: s.borderColor }}>{tag}</span>}
                        </div>
                    </div>
                </div>
            )}

            {/* --- LAYOUT: BORDER BOX (Retro/Magazine) --- */}
            {template.layoutType === 'border-box' && (
                <div className="flex-1 p-4 flex flex-col">
                    <div className="flex-1 border-8 flex flex-col items-center justify-center p-4 relative" style={{ borderColor: s.color }}>
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 text-lg font-bold border-2" style={{ backgroundColor: s.accentColor, color: s.color, borderColor: s.color }}>
                            {tag || 'RECOMMENDED'}
                        </div>
                        <h1 className="text-5xl font-black text-center mb-4 break-words w-full" style={textBlockStyle}>{mainTitle}</h1>
                        <div className="w-12 h-2 bg-current mb-4" style={{ color: s.accentColor }}></div>
                        <p className="text-xl font-bold bg-white/30 px-2" style={{ color: s.color }}>{subTitle}</p>
                        <div className="absolute bottom-2 right-2 text-5xl opacity-80">{emoji}</div>
                    </div>
                </div>
            )}

            {/* --- LAYOUT: BIG WORD (Impact) --- */}
            {template.layoutType === 'big-word' && (
                <div className="flex-1 flex flex-col justify-between p-6 relative">
                    <div className="text-left">
                        <span className="text-sm font-black px-3 py-1 rounded-none border-2" style={{ backgroundColor: s.color, color: s.backgroundColor, borderColor: s.accentColor }}>#{tag}</span>
                    </div>
                    <div className="z-10">
                        <h1 className="text-7xl font-black leading-[0.9] tracking-tighter break-words whitespace-pre-wrap" style={{ ...textBlockStyle, wordBreak: 'break-all' }}>
                            {mainTitle}
                        </h1>
                    </div>
                    <div className="flex justify-between items-end border-t-4 pt-4" style={{ borderColor: s.borderColor }}>
                        <p className="text-xl font-bold w-2/3 leading-none" style={{ color: s.color }}>{subTitle}</p>
                        <span className="text-6xl absolute bottom-4 right-4 drop-shadow-md">{emoji}</span>
                    </div>
                </div>
            )}
        </div>
  );
};



// Types
interface XhsImageConfig {
  mode: 'poster' | 'img2img';
  posterStyleId: string;
  refImages: string[]; 
}

interface GenConfig {
  propertyIds: string[]; 
  platform: string; 
  count: number;
  customPrompt: string;
  xhsConfig: XhsImageConfig;
}

interface TextCandidate {
  id: string;
  propertyId: string; 
  propertyName: string;
  title: string;
  desc: string;
  tags: string[];
  isSelected: boolean; 
  targetAccount?: string; 
}

interface ImageCandidate {
  id: string;
  propertyId: string;
  url: string; 
  type: 'poster' | 'variation';
  isSelected: boolean;
  posterOverlay?: {
    styleId: string;
    mainTitle: string;
    subTitle: string;
    tag?: string;
    emoji?: string;
  };
  variations?: string[];
  textCandidateId?: string; 
  groupId?: number; 
}

interface PosterPreview {
    template: PosterTemplate;
    mainTitle: string;
    subTitle: string;
    tag: string;
    emoji: string;
}

// --- UI Helpers ---
const PlatformIcon: React.FC<{id: string, active: boolean}> = ({id, active}) => {
    const color = active ? 'text-blue-600' : 'text-slate-400';
    if(id==='xhs') return <Smartphone className={active ? 'text-red-500' : 'text-slate-400'} size={24} />;
    if(id==='58') return <Globe className={active ? 'text-orange-500' : 'text-slate-400'} size={24} />;
    if(id==='anjuke') return <Globe className={active ? 'text-green-500' : 'text-slate-400'} size={24} />;
    if(id==='gaode') return <Map className={active ? 'text-blue-500' : 'text-slate-400'} size={24} />;
    if(id==='xianyu') return <ShoppingBag className={active ? 'text-yellow-500' : 'text-slate-400'} size={24} />;
    return <Layers className={color} size={24} />;
};

const PlatformLabel = (id: string) => {
    const map: Record<string, string> = { 'xhs': '小红书', '58': '58同城', 'anjuke': '安居客', 'xianyu': '闲鱼', 'gaode': '高德地图' };
    return map[id] || id;
}

// --- AI Title Generation (Mock) ---
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

const mockAIGenerateTitle = async (templateName: string, prop: Property | null): Promise<{ mainTitle: string, subTitle: string }> => {
    await delay(200 + Math.random() * 400); // Simulate random delay

    const price = prop ? `¥${prop.price}` : '神仙价';
    const community = prop ? prop.community : '梦中情房';
    const type = prop ? prop.type : '一居室';

    if (templateName.includes('警戒') || templateName.includes('警告')) {
        return { mainTitle: "注意‼️ 全城寻找", subTitle: `这套 ${community} 的天选租客` };
    }
    if (templateName.includes('通知') || templateName.includes('施工')) {
        return { mainTitle: "紧急通知📢", subTitle: `房租直降500！手慢无！` };
    }
    if (templateName.includes('便签') || templateName.includes('作业')) {
        return { mainTitle: "📝租房笔记", subTitle: `月薪5k也能住的 ${type}` };
    }
    if (templateName.includes('多巴胺') || templateName.includes('奶油')) {
        return { mainTitle: "好心情😊", subTitle: `从住进 ${price} 的小家开始` };
    }
    if (templateName.includes('极简') || templateName.includes('黑')) {
        return { mainTitle: "Less is More", subTitle: `这套极简风 ${community} 爱了` };
    }
    // Default random titles
    const randomTitles = [
        { mainTitle: "💥哭死", subTitle: `北京竟然有这么好的房` },
        { mainTitle: "‼️听劝", subTitle: `这套房 ${price} 拿下不亏` },
        { mainTitle: "💡租房灵感", subTitle: `${community} 的神仙日子` },
        { mainTitle: "🥹谁懂啊", subTitle: `这采光！这装修！` },
    ];
    return randomTitles[Math.floor(Math.random() * randomTitles.length)];
};


const Marketing: React.FC = () => {
  const [mainTab, setMainTab] = useState<'push' | 'creation' | 'channels'>('push');

  // --- Active Config (Loaded from Settings) ---
  const [activeConfig, setActiveConfig] = useState<any>({});

  useEffect(() => {
      const savedConfig = localStorage.getItem('integrationConfig');
      if (savedConfig) {
          setActiveConfig(JSON.parse(savedConfig));
      } else {
          // Defaults
          setActiveConfig({ llmProvider: 'openai', imageProvider: 'jimeng' });
      }
  }, []);

  // --- Content Gen State ---
  const [step, setStep] = useState(1); 
  const [posterTemplates, setPosterTemplates] = useState<PosterTemplate[]>(INITIAL_POSTER_STYLES);
  const [genConfig, setGenConfig] = useState<GenConfig>({
    propertyIds: [],
    platform: 'xhs', 
    count: 3,
    customPrompt: '',
    xhsConfig: {
      mode: 'poster',
      posterStyleId: posterTemplates[0].id, 
      refImages: []
    }
  });
  
  const [textCandidates, setTextCandidates] = useState<TextCandidate[]>([]);
  const [imageCandidates, setImageCandidates] = useState<ImageCandidate[]>([]);
  
  // --- New state for poster previews with AI titles ---
  const [posterPreviews, setPosterPreviews] = useState<PosterPreview[]>([]);
  const [isGeneratingTitles, setIsGeneratingTitles] = useState(false);

  // Loading States
  const [isGeneratingText, setIsGeneratingText] = useState(false);
  const [isGeneratingImages, setIsGeneratingImages] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  
  // Push Config State
  const [pushConfig, setPushConfig] = useState({
      selectedPropertyIds: [] as string[],
      message: '',
  });
  const [isPushing, setIsPushing] = useState(false);
  const [isGeneratingPushMessage, setIsGeneratingPushMessage] = useState(false);
  
  // Push Message Templates State
  const [messageTemplates, setMessageTemplates] = useState([
      { id: 'tpl_1', name: '🔥 高佣急推', content: '🔥本周急推！佣金置顶，速推！\n\n📍区域：{area}\n💰价格：{price}\n✨亮点：随时看房，非诚勿扰' },
      { id: 'tpl_2', name: '📉 降价通知', content: '📉房东急租，价格已调！\n\n原价{old_price}，现价{price}！\n手慢无，速联！' },
      { id: 'tpl_3', name: '🆕 新房上架', content: '🆕新出好房！\n\n{community} {type}，精装修拎包入住。\n图片实拍，钥匙在手。' },
      { id: 'tpl_4', name: '🌙 深夜福利', content: '🌙加完班来看看房？\n\n离公司近一点，早上多睡一小时。\n好房不等人，预约走起！' }
  ]);
  const [isSaveTemplateModalOpen, setIsSaveTemplateModalOpen] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');

  // Step 2 Preview State
  const [activePreviewTextId, setActivePreviewTextId] = useState<string | null>(null);

  // Step 4 Preview State
  const [previewViewMode, setPreviewViewMode] = useState<'grid' | 'detail'>('grid');
  const [currentPreviewIndex, setCurrentPreviewIndex] = useState(0);

  // Channel Mgmt State
  const [selectedPlatformView, setSelectedPlatformView] = useState<string | null>(null);
  const [isBindModalOpen, setIsBindModalOpen] = useState(false);
  const [bindForm, setBindForm] = useState({ accountName: '', managerId: '' });

  // FIX: Moved generatePosterContent function declaration before its usage to resolve a hoisting error.
  // Helper to extract dynamic content - Robust
  const generatePosterContent = (text: TextCandidate, prop?: Property | null) => {
      // 1. Extract Emoji
      const emojiMatch = text.title.match(/([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF])/);
      const emoji = emojiMatch ? emojiMatch[0] : '';

      // 2. Clean Title (Remove emojis and common brackets)
      let cleanTitle = text.title.replace(/([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF])/g, '').trim();
      cleanTitle = cleanTitle.replace(/【.*?】/g, '').trim();

      // 3. Extract Tag (From hashtags or default to Type)
      let tag = (text.tags && text.tags.length > 0) ? text.tags[0].replace('#', '') : (prop?.type || '精选');
      
      // 4. Intelligent Title Split for Poster
      const parts = cleanTitle.split(/[！!？?：:|｜,，\s]+/).filter(p => p.length > 0);
      
      let mainTitle = '';
      let subTitle = '';

      if (parts.length > 0) {
          // Priority: Find price digits or short punchy phrases
          const pricePart = parts.find(p => p.includes('¥') || /\d{3,}/.test(p));
          
          if (pricePart) {
              mainTitle = pricePart;
              subTitle = parts.filter(p => p !== pricePart).slice(0, 2).join(' ');
          } else {
              mainTitle = parts[0];
              subTitle = parts.slice(1).join(' ');
          }
      }

      // Ultimate Fallback if extraction failed
      if (!mainTitle && prop) mainTitle = `¥${prop.price}/月`;
      if (!subTitle && prop) subTitle = `${prop.community} ${prop.type}`;
      if (!mainTitle) mainTitle = "房东直租"; 

      // Truncate if too long
      if (mainTitle.length > 10) mainTitle = mainTitle.substring(0, 10);
      if (subTitle.length > 18) subTitle = subTitle.substring(0, 16) + '...';

      return { mainTitle, subTitle, tag, emoji };
  };

  // Derived Data
  const availableAccounts = mockPromotionChannels.filter(c => c.platform === genConfig.platform);
  const vacantProperties = mockProperties.filter(p => p.status === 'vacant');

  const sampleTextCandidate = textCandidates.find(t => t.isSelected) || textCandidates[0];
  const sampleProp = sampleTextCandidate ? mockProperties.find(p => p.id === sampleTextCandidate.propertyId) : null;
  const sampleContent = sampleTextCandidate ? generatePosterContent(sampleTextCandidate, sampleProp) : { mainTitle: '4500/月', subTitle: '阳光花园 两居', tag: '急租', emoji: '🔥' };

  // --- Generate Dynamic Titles for Poster Gallery ---
  useEffect(() => {
      const generateDynamicTitlesForGallery = async () => {
          if (step === 3 && genConfig.xhsConfig.mode === 'poster' && posterPreviews.length === 0) {
              setIsGeneratingTitles(true);
              
              const previews = await Promise.all(posterTemplates.map(async (template) => {
                  const { mainTitle, subTitle } = await mockAIGenerateTitle(template.name, sampleProp);
                  return {
                      template: template,
                      mainTitle: mainTitle,
                      subTitle: subTitle,
                      tag: sampleContent.tag, // Use consistent tag/emoji for now
                      emoji: sampleContent.emoji
                  };
              }));
              
              setPosterPreviews(previews);
              setIsGeneratingTitles(false);
          }
      };

      generateDynamicTitlesForGallery();
  }, [step, genConfig.xhsConfig.mode, posterTemplates]);

  // --- Auto-Fill Ref Images (Aggregated) ---
  useEffect(() => {
    const allImages: string[] = [];
    genConfig.propertyIds.forEach(pid => {
        const p = mockProperties.find(mp => mp.id === pid);
        if (p && p.images.length > 0) {
            allImages.push(...p.images);
        }
    });
    if (allImages.length > 0) {
        setGenConfig(prev => ({
            ...prev,
            xhsConfig: { ...prev.xhsConfig, refImages: Array.from(new Set(allImages)) }
        }));
    }
  }, [genConfig.propertyIds]);

  // --- Handlers ---
  const handleTemplateUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      // Simulate regenerating templates
      alert("已为您刷新随机设计模版库！");
      const newTemplates = generateTemplates(50);
      setPosterTemplates(newTemplates);
      setPosterPreviews([]); // Clear previews to trigger regeneration
      // Reset selection to first new template
      setGenConfig(prev => ({...prev, xhsConfig: {...prev.xhsConfig, posterStyleId: newTemplates[0].id}}));
  };

  const handleDeleteTemplate = (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      if (posterTemplates.length <= 1) {
          alert("至少保留一个模版");
          return;
      }
      
      if (!confirm('确定要删除这个模版吗？')) return;
      
      const newTemplates = posterTemplates.filter(t => t.id !== id);
      setPosterTemplates(newTemplates);
      setPosterPreviews(prev => prev.filter(p => p.template.id !== id));
      
      // If the deleted template was selected, switch to the first available one
      if (genConfig.xhsConfig.posterStyleId === id) {
          setGenConfig(prev => ({...prev, xhsConfig: {...prev.xhsConfig, posterStyleId: newTemplates[0].id}}));
      }
  };

  const handleGenTextCandidates = () => {
    if (genConfig.propertyIds.length === 0) return alert("请至少选择一套房源");
    setIsGeneratingText(true);
    
    setTimeout(() => {
      const kept = textCandidates.filter(c => c.isSelected);
      const newCandidates: TextCandidate[] = [];
      const platform = genConfig.platform;
      const templates = PLATFORM_TEMPLATES[platform] || PLATFORM_TEMPLATES['58'];
      
      genConfig.propertyIds.forEach(pid => {
          const prop = mockProperties.find(p => p.id === pid);
          if (!prop) return;

          const existingForProp = kept.filter(k => k.propertyId === pid).length;
          const needed = Math.max(0, genConfig.count - existingForProp);

          for (let i = 0; i < needed; i++) {
            let titleTemplate = templates[(i + existingForProp) % templates.length];
            titleTemplate = titleTemplate.replace('{area}', prop.area).replace('{price}', `¥${prop.price}`).replace('{community}', prop.community).replace('{type}', prop.type);

            let desc = "";
            const highlights = genConfig.customPrompt || '近地铁，采光好，随时看房。';

            if (platform === 'xhs') {
                desc = `📍坐标：${prop.area} ${prop.community}\n💰租金：${prop.price} (押一付三)\n🏠户型：${prop.type}\n\n✨房源亮点：\n${highlights}\n\n📸实拍原图，所见即所得！\n💬感兴趣的宝宝后台私信我～\n\n#北京租房 #同城租房 #${prop.area}租房 #整租`;
            } else if (platform === '58' || platform === 'anjuke') {
                desc = `【房源概况】\n小区：${prop.community}\n区域：${prop.area}\n户型：${prop.type}\n价格：${prop.price}元/月\n\n【房源优势】\n${highlights}\n\n【费用详情】\n押一付三，无中介费。\n\n联系我时，请说是在${PlatformLabel(platform)}上看到的，谢谢！`;
            } else if (platform === 'xianyu') {
                desc = `因工作调动，转租自住的${prop.type}！\n\n位置在${prop.community}，${highlights}。\n\n房东直租，没有中介费！\n价格${prop.price}一个月，押一付三。\n\n照片都是实拍的，家里东西都保养得很好。\n仅限长租，中介勿扰！`;
            } else if (platform === 'gaode') {
                desc = `位于${prop.area}核心区域，${prop.community}。\n距离地铁站步行5分钟，交通极其便利。\n\n户型：${prop.type}\n租金：${prop.price}\n\n周边配套：超市、医院、学校齐全。`;
            }

            const newId = `TXT-${pid}-${Date.now()}-${i}`;
            newCandidates.push({
              id: newId,
              propertyId: pid,
              propertyName: prop.community + ' ' + prop.unitNumber,
              title: titleTemplate,
              desc: desc,
              tags: platform === 'xhs' ? ["#租房", "#整租"] : [],
              isSelected: false
            });
          }
      });

      const combined = [...kept, ...newCandidates];
      setTextCandidates(combined);
      if (newCandidates.length > 0) setActivePreviewTextId(newCandidates[0].id);
      else if (combined.length > 0) setActivePreviewTextId(combined[0].id);
      
      setIsGeneratingText(false);
    }, 1500);
  };

  const handleGenImageCandidates = () => {
    const adopted = textCandidates.filter(t => t.isSelected);
    if (adopted.length === 0) return alert("请先在第二步采纳至少一篇文案");

    setIsGeneratingImages(true);
    setTimeout(() => {
      const candidates: ImageCandidate[] = [];
      
      adopted.forEach((text, i) => {
        const prop = mockProperties.find(p => p.id === text.propertyId);
        const baseId = `IMG-${text.id}-${i}`;
        
        if (genConfig.xhsConfig.mode === 'poster') {
            const styleId = genConfig.xhsConfig.posterStyleId;
            const selectedPreview = posterPreviews.find(p => p.template.id === styleId);

            // Use the pre-generated AI title if available, otherwise fallback
            const { mainTitle, subTitle, tag, emoji } = selectedPreview 
                ? { mainTitle: selectedPreview.mainTitle, subTitle: selectedPreview.subTitle, tag: selectedPreview.tag, emoji: selectedPreview.emoji }
                : generatePosterContent(text, prop);

            candidates.push({
                id: baseId,
                propertyId: text.propertyId,
                textCandidateId: text.id,
                url: prop?.images[0] || `https://picsum.photos/400/300?random=${i}`,
                type: 'poster',
                isSelected: true,
                groupId: i,
                posterOverlay: { styleId, mainTitle, subTitle, tag, emoji }
            });
        } else {
            const setImages: string[] = [];
            const sourceImages = prop?.images.length ? prop.images : genConfig.xhsConfig.refImages;
            for (let j = 0; j < 3; j++) {
                const imgUrl = sourceImages.length > 0 ? sourceImages[j % sourceImages.length] : `https://picsum.photos/400/300?random=${j}`;
                setImages.push(imgUrl);
            }
            candidates.push({
                id: baseId,
                propertyId: text.propertyId,
                textCandidateId: text.id,
                url: setImages[0],
                type: 'variation',
                isSelected: true,
                groupId: i,
                variations: setImages
            });
        }
      });

      setImageCandidates(candidates);
      setIsGeneratingImages(false);
    }, 2000);
  };

  const handlePublish = () => {
      setIsPublishing(true);
      setTimeout(() => {
          alert(`发布成功！\n\n共发布 ${imageCandidates.length} 篇内容。\n已分发至选定的账号。`);
          setIsPublishing(false);
          setStep(1);
          setTextCandidates([]);
          setImageCandidates([]);
          setGenConfig(prev => ({...prev, propertyIds: []}));
          setPreviewViewMode('grid');
      }, 1500);
  };

  // --- Push Message AI Generator ---
  const handleAiGenPushMsg = () => {
      if (pushConfig.selectedPropertyIds.length === 0) {
          return alert("请先在左侧选择要推送的房源");
      }
      
      setIsGeneratingPushMessage(true);
      const modelName = activeConfig.llmModel || 'DeepSeek-V3'; // Default if not set

      // Simulate AI Generation
      setTimeout(() => {
          const selectedProps = mockProperties.filter(p => pushConfig.selectedPropertyIds.includes(p.id));
          const propNames = selectedProps.map(p => `${p.community} ${p.type}`).join('、');
          const minPrice = Math.min(...selectedProps.map(p => p.price));
          
          const aiMessage = `【本周急推】${propNames} 捡漏价 ¥${minPrice} 起！🔥\n\n📍 核心地段：${selectedProps[0].area}商圈，近地铁\n🏠 精装全配：${selectedProps.length}套优质房源，拎包入住\n✨ 独家权益：签约即送搬家券，首月95折！\n\n👇 点击下方小程序，在线预约看房！\n(由 ${modelName} 智能生成)`;
          
          setPushConfig(prev => ({ ...prev, message: aiMessage }));
          setIsGeneratingPushMessage(false);
      }, 1500);
  };

  // --- Template Handlers ---
  const handleApplyTemplate = (tpl: {id: string, content: string}) => {
      let msg = tpl.content;
      // Simple mock interpolation if properties are selected
      if (pushConfig.selectedPropertyIds.length > 0) {
          const prop = mockProperties.find(p => p.id === pushConfig.selectedPropertyIds[0]);
          if (prop) {
              msg = msg.replace('{area}', prop.area)
                       .replace('{price}', `${prop.price}/月`)
                       .replace('{old_price}', `${prop.price + 500}`)
                       .replace('{community}', prop.community)
                       .replace('{type}', prop.type);
          }
      }
      setPushConfig({...pushConfig, message: msg});
  };

  const handleDeleteMsgTemplate = (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      setMessageTemplates(prev => prev.filter(t => t.id !== id));
  };

  const handleSaveMsgTemplate = () => {
      if (!pushConfig.message) return alert("消息内容不能为空");
      setNewTemplateName('');
      setIsSaveTemplateModalOpen(true);
  };

  const confirmSaveTemplate = () => {
      if (!newTemplateName) return alert("请输入模版名称");
      const newTpl = {
          id: `tpl_custom_${Date.now()}`,
          name: newTemplateName,
          content: pushConfig.message
      };
      setMessageTemplates([...messageTemplates, newTpl]);
      setIsSaveTemplateModalOpen(false);
  };

  // --- Helper Handlers ---
  const updateTextCandidate = (id: string, field: 'title' | 'desc', value: string) => {
      setTextCandidates(prev => prev.map(t => t.id === id ? { ...t, [field]: value } : t));
  };

  const toggleTextAdoption = (id: string) => {
      setTextCandidates(prev => prev.map(t => t.id === id ? { ...t, isSelected: !t.isSelected } : t));
  };

  const handleAdoptAll = () => {
      setTextCandidates(prev => prev.map(t => ({ ...t, isSelected: true })));
  };

  const togglePropertySelection = (id: string) => {
      const current = genConfig.propertyIds;
      if (current.includes(id)) {
          setGenConfig({...genConfig, propertyIds: current.filter(cid => cid !== id)});
      } else {
          setGenConfig({...genConfig, propertyIds: [...current, id]});
      }
  };

  const handlePushVacancy = async () => {
      if (pushConfig.selectedPropertyIds.length === 0) return alert("请至少选择一套房源");
      setIsPushing(true);
      try {
          await api.marketing.pushVacancy({
              target: ['internal', 'external'],
              propertyIds: pushConfig.selectedPropertyIds,
              message: pushConfig.message || "最新空置房源推送"
          });
          alert("已通过公众号模版消息推送至相关人员！");
          setPushConfig({ ...pushConfig, selectedPropertyIds: [] });
      } catch(e) {
          alert("推送失败");
      } finally {
          setIsPushing(false);
      }
  };

  const handleBindAccount = () => {
      if(!bindForm.accountName) return alert('请输入账号名称');
      alert('绑定成功');
      setIsBindModalOpen(false);
      setBindForm({accountName: '', managerId: ''});
  };

  const activePreviewText = textCandidates.find(t => t.id === activePreviewTextId);
  const adoptedTexts = textCandidates.filter(t => t.isSelected);
  const currentPost = adoptedTexts[currentPreviewIndex];
  const currentImage = imageCandidates.find(img => img.textCandidateId === currentPost?.id);

  // Find the actual template object for rendering
  const getTemplateById = (id: string) => posterTemplates.find(t => t.id === id) || posterTemplates[0];

  return (
    <div className="space-y-6 pb-20">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-slate-900">营销推广中心</h1>
           <p className="text-sm text-slate-500 mt-1">一站式管理内容创作与渠道分发</p>
        </div>
        <div className="bg-slate-100 p-1 rounded-lg flex">
           <button onClick={() => setMainTab('push')} className={`px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${mainTab === 'push' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}>
             <Send size={16} /> 房源推送
           </button>
           <button onClick={() => setMainTab('creation')} className={`px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${mainTab === 'creation' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}>
             <Sparkles size={16} /> 内容创作
           </button>
           <button onClick={() => setMainTab('channels')} className={`px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${mainTab === 'channels' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}>
             <Settings size={16} /> 渠道管理
           </button>
        </div>
      </div>

      {/* ... (Tab 1: Push Vacancy) ... */}
      {mainTab === 'push' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in">
              <div className="lg:col-span-1 space-y-4">
                  <Card className="p-6 h-full flex flex-col">
                      <h2 className="font-bold text-slate-900 mb-4">待推广空置房源</h2>
                      <div className="flex-1 overflow-y-auto space-y-2 pr-2 max-h-[500px]">
                          {vacantProperties.map(p => (
                              <div 
                                key={p.id} 
                                className={`p-3 rounded-lg border cursor-pointer flex justify-between items-center transition-colors ${pushConfig.selectedPropertyIds.includes(p.id) ? 'border-blue-50 bg-blue-50' : 'border-slate-200 hover:border-blue-300'}`}
                                onClick={() => {
                                    const ids = pushConfig.selectedPropertyIds;
                                    setPushConfig({
                                        ...pushConfig, 
                                        selectedPropertyIds: ids.includes(p.id) ? ids.filter(id => id !== p.id) : [...ids, p.id]
                                    });
                                }}
                              >
                                  <div>
                                      <p className="font-bold text-sm text-slate-900">{p.community} {p.unitNumber}</p>
                                      <p className="text-xs text-slate-500">{p.type} · ¥{p.price}</p>
                                  </div>
                                  {pushConfig.selectedPropertyIds.includes(p.id) && <CheckCircle size={16} className="text-blue-600" />}
                              </div>
                          ))}
                      </div>
                  </Card>
              </div>
              <div className="lg:col-span-2">
                  <Card className="p-6 space-y-6">
                      <div className="flex justify-between items-center">
                          <h2 className="font-bold text-slate-900 flex items-center gap-2">
                              消息配置 (公众号模版)
                              <Badge color="purple">AI Engine: {activeConfig.llmProvider || 'Default'}</Badge>
                          </h2>
                      </div>

                      {/* Template Selector */}
                      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                          {messageTemplates.map(tpl => (
                              <button
                                key={tpl.id}
                                onClick={() => handleApplyTemplate(tpl)}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 transition-all text-xs font-medium text-slate-600 group shrink-0"
                              >
                                  <span>{tpl.name}</span>
                                  <span 
                                    onClick={(e) => handleDeleteMsgTemplate(tpl.id, e)}
                                    className="text-slate-300 hover:text-red-500"
                                  >
                                      <X size={12} />
                                  </span>
                              </button>
                          ))}
                      </div>

                      <textarea 
                          className="w-full border border-slate-300 rounded-lg p-3 text-sm h-32 focus:outline-none focus:ring-2 focus:ring-blue-100"
                          placeholder="输入推荐语..."
                          value={pushConfig.message}
                          onChange={e => setPushConfig({...pushConfig, message: e.target.value})}
                      />
                      
                      <div className="flex justify-between items-center mt-1">
                          <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                variant="secondary" 
                                onClick={handleAiGenPushMsg} 
                                isLoading={isGeneratingPushMessage}
                                className="bg-purple-50 text-purple-700 hover:bg-purple-100"
                              >
                                  <Sparkles size={14} className="mr-1" /> AI 生成
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                onClick={handleSaveMsgTemplate}
                              >
                                  <BookmarkPlus size={14} className="mr-1" /> 存为模版
                              </Button>
                          </div>
                          
                          <Button className="w-32" onClick={handlePushVacancy} isLoading={isPushing}>
                              <Send size={16} className="mr-2" /> 一键推送
                          </Button>
                      </div>
                  </Card>
              </div>
          </div>
      )}

      {/* ================= TAB 2: CONTENT CREATION ================= */}
      {mainTab === 'creation' && (
        <div className="animate-in fade-in">
            {/* Steps Indicator */}
            <div className="flex justify-center mb-8">
                {['房源/平台', 'AI文案', '图片素材', '预览发布'].map((label, idx) => (
                    <div key={idx} className="flex items-center">
                        <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold ${step === idx + 1 ? 'bg-blue-600 text-white shadow-lg' : step > idx + 1 ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-400'}`}>
                            <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">{idx + 1}</span>
                            {label}
                        </div>
                        {idx < 3 && <div className="w-8 h-0.5 bg-slate-200 mx-2"></div>}
                    </div>
                ))}
            </div>

            <div className="max-w-6xl mx-auto">
                {step === 1 && (
                    <Card className="p-8 space-y-8 animate-in slide-in-from-right-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                    <CheckSquare2 size={20} className="text-blue-600" /> 
                                    选择房源 (可多选)
                                </h3>
                                <div className="border border-slate-200 rounded-xl h-96 overflow-y-auto p-2 space-y-2 bg-slate-50/50">
                                    {vacantProperties.map(p => (
                                        <div 
                                            key={p.id}
                                            onClick={() => togglePropertySelection(p.id)}
                                            className={`p-3 rounded-lg border-2 cursor-pointer flex items-center gap-3 transition-all ${genConfig.propertyIds.includes(p.id) ? 'border-blue-500 bg-blue-50' : 'border-white bg-white hover:border-blue-200'}`}
                                        >
                                            <div className={`w-5 h-5 rounded border flex items-center justify-center ${genConfig.propertyIds.includes(p.id) ? 'bg-blue-600 border-blue-600' : 'border-slate-300 bg-white'}`}>
                                                {genConfig.propertyIds.includes(p.id) && <Check size={14} className="text-white" />}
                                            </div>
                                            <img src={p.images[0]} className="w-16 h-16 object-cover rounded-md bg-slate-200" />
                                            <div className="flex-1">
                                                <p className="font-bold text-sm text-slate-900">{p.community} {p.unitNumber}</p>
                                                <p className="text-xs text-slate-500">{p.area} · {p.type}</p>
                                            </div>
                                            <span className="font-bold text-blue-600 text-sm">¥{p.price}</span>
                                        </div>
                                    ))}
                                </div>
                                <p className="text-xs text-slate-500 text-right">已选 {genConfig.propertyIds.length} 套房源</p>
                            </div>
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 mb-4">发布平台</h3>
                                    <div className="grid grid-cols-2 gap-3">
                                        {['xhs', 'anjuke', '58', 'xianyu', 'gaode'].map(pid => (
                                            <button 
                                                key={pid}
                                                onClick={() => setGenConfig({...genConfig, platform: pid})}
                                                className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${genConfig.platform === pid ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-blue-200'}`}
                                            >
                                                <PlatformIcon id={pid} active={genConfig.platform === pid} />
                                                <span className={`text-sm font-bold ${genConfig.platform === pid ? 'text-blue-700' : 'text-slate-600'}`}>{PlatformLabel(pid)}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900 mb-2">每个房源生成数量</h3>
                                    <div className="flex items-center gap-4">
                                        <input 
                                            type="range" 
                                            min="1" 
                                            max="5" 
                                            step="1" 
                                            value={genConfig.count} 
                                            onChange={e => setGenConfig({...genConfig, count: parseInt(e.target.value)})} 
                                            className="flex-1 accent-blue-600"
                                        />
                                        <span className="text-lg font-bold text-blue-600 w-8 text-center">{genConfig.count}</span>
                                    </div>
                                    <p className="text-xs text-slate-400 mt-1">生成 {genConfig.count} 篇/套 × {genConfig.propertyIds.length} 套 = 共 {genConfig.count * genConfig.propertyIds.length} 篇</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end pt-4">
                            <Button onClick={() => setStep(2)} disabled={genConfig.propertyIds.length === 0} className="w-32">下一步</Button>
                        </div>
                    </Card>
                )}

                {step === 2 && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in slide-in-from-right-4">
                        <div className="lg:col-span-8 space-y-6">
                            <Card className="p-6">
                                <h3 className="text-lg font-bold text-slate-900 mb-4 flex justify-between items-center">
                                    文案生成
                                    <Badge color="purple">{activeConfig.llmProvider || 'DeepSeek'} (Active)</Badge>
                                </h3>
                                <div className="flex gap-2 mb-4">
                                    <Input value={genConfig.customPrompt} onChange={e => setGenConfig({...genConfig, customPrompt: e.target.value})} placeholder="输入核心卖点 (如: 近地铁、可养宠)" className="flex-1" />
                                    <Button onClick={handleGenTextCandidates} isLoading={isGeneratingText}>
                                        <Wand2 size={16} className="mr-2" /> AI 生成
                                    </Button>
                                </div>
                                {textCandidates.length > 0 && (
                                    <div className="flex justify-between items-center mb-2">
                                        <p className="text-xs text-slate-500">
                                            已选 {genConfig.propertyIds.length} 套房源，每套 {genConfig.count} 篇
                                        </p>
                                        <Button size="sm" variant="secondary" onClick={handleAdoptAll}>全选采纳</Button>
                                    </div>
                                )}
                            </Card>

                            <div className="space-y-3 h-[600px] overflow-y-auto pr-2 pb-20">
                                {textCandidates.map((t, idx) => (
                                    <Card 
                                        key={t.id} 
                                        className={`p-4 cursor-pointer transition-all border-2 group ${t.isSelected ? 'border-green-500 bg-green-50/20' : 'border-transparent hover:border-blue-300'} ${activePreviewTextId === t.id ? 'ring-2 ring-blue-200 shadow-md' : ''}`}
                                        onMouseEnter={() => setActivePreviewTextId(t.id)} 
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <Badge color="gray" className="text-[10px]">{t.propertyName}</Badge>
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); toggleTextAdoption(t.id); }}
                                                className={`text-xs px-3 py-1 rounded-full font-bold flex items-center gap-1 transition-colors ${t.isSelected ? 'bg-green-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                                            >
                                                {t.isSelected ? <Check size={12}/> : <Square size={12}/>} 采纳
                                            </button>
                                        </div>
                                        <h4 className="font-bold text-sm text-slate-900 line-clamp-1 mb-1">{t.title}</h4>
                                        <p className="text-xs text-slate-500 line-clamp-2">{t.desc}</p>
                                    </Card>
                                ))}
                                {textCandidates.length === 0 && !isGeneratingText && (
                                    <div className="text-center py-20 text-slate-400">点击生成开始创作</div>
                                )}
                            </div>
                        </div>

                        <div className="lg:col-span-4">
                            <div className="sticky top-6">
                                <div className="bg-slate-800 rounded-[3rem] p-4 shadow-2xl border-4 border-slate-700">
                                    <div className="bg-white rounded-[2rem] overflow-hidden h-[600px] relative flex flex-col">
                                        <div className="h-8 bg-slate-100 flex justify-center items-center text-[10px] text-slate-400">Preview Mode</div>
                                        
                                        {activePreviewText ? (
                                            <div className="flex-1 overflow-y-auto no-scrollbar bg-white relative">
                                                <div className="h-64 bg-slate-200 relative flex items-center justify-center text-slate-400">
                                                    <ImageIcon size={32} />
                                                    <span className="text-xs ml-2">图片将在下一步生成</span>
                                                </div>
                                                <div className="p-4 space-y-3">
                                                    <textarea
                                                        className="w-full font-bold text-lg text-slate-900 bg-transparent border-none resize-none focus:ring-0 p-0 placeholder-slate-300"
                                                        rows={2}
                                                        value={activePreviewText.title}
                                                        onChange={(e) => updateTextCandidate(activePreviewText.id, 'title', e.target.value)}
                                                        placeholder="标题"
                                                    />
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-6 h-6 rounded-full bg-slate-200"></div>
                                                        <span className="text-xs text-slate-400">某某公寓</span>
                                                    </div>
                                                    <textarea
                                                        className="w-full text-sm text-slate-700 bg-transparent border-none resize-none focus:ring-0 p-0 h-64 placeholder-slate-300 leading-relaxed"
                                                        value={activePreviewText.desc}
                                                        onChange={(e) => updateTextCandidate(activePreviewText.id, 'desc', e.target.value)}
                                                        placeholder="正文内容"
                                                    />
                                                    <div className="flex flex-wrap gap-1">
                                                        {activePreviewText.tags.map(tag => (
                                                            <span key={tag} className="text-blue-600 text-xs">{tag}</span>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex-1 flex items-center justify-center text-slate-400 text-sm px-8 text-center">
                                                鼠标悬停在左侧列表卡片上，即可在此预览并编辑
                                            </div>
                                        )}
                                        
                                        {activePreviewText && (
                                            <div className="p-3 border-t border-slate-100 bg-white/90 backdrop-blur absolute bottom-0 w-full">
                                                <button 
                                                    onClick={() => toggleTextAdoption(activePreviewText.id)}
                                                    className={`w-full py-2 rounded-full text-sm font-bold transition-colors ${activePreviewText.isSelected ? 'bg-green-600 text-white' : 'bg-slate-100 text-slate-600'}`}
                                                >
                                                    {activePreviewText.isSelected ? '已采纳 (保留)' : '采纳此文案'}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 z-50 flex justify-between lg:pl-72">
                            <Button variant="ghost" onClick={() => setStep(1)}>上一步</Button>
                            <Button onClick={() => setStep(3)} disabled={textCandidates.filter(t => t.isSelected).length === 0}>
                                下一步 (已采纳 {textCandidates.filter(t => t.isSelected).length} 篇)
                            </Button>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <Card className="p-8 space-y-8 animate-in slide-in-from-right-4 mb-20">
                        <div className="text-center">
                            <h3 className="text-xl font-bold text-slate-900 flex justify-center items-center gap-2">
                                选择图片生成模式
                                <Badge color="purple">{activeConfig.imageProvider || 'Jimeng'} (Active)</Badge>
                            </h3>
                            <p className="text-sm text-slate-500 mt-2">将为 {textCandidates.filter(t=>t.isSelected).length} 篇已采纳文案生成配套图片</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
                            {/* Option 1: Smart Poster */}
                            <div 
                                onClick={() => setGenConfig(prev => ({...prev, xhsConfig: {...prev.xhsConfig, mode: 'poster'}}))}
                                className={`p-6 rounded-2xl border-2 cursor-pointer transition-all flex flex-col gap-4 hover:shadow-xl ${genConfig.xhsConfig.mode === 'poster' ? 'border-red-500 bg-red-50/30 ring-4 ring-red-100' : 'border-slate-200 hover:border-red-200'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center">
                                        <Type size={24} />
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-bold text-slate-900">纯文字大字报</h4>
                                        <p className="text-xs text-slate-500">AI 为每个模版生成专属文案，突出核心卖点</p>
                                    </div>
                                    {genConfig.xhsConfig.mode === 'poster' && <CheckCircle className="text-red-500 ml-auto" />}
                                </div>
                            </div>

                            {/* Option 2: AI Img2Img */}
                            <div 
                                onClick={() => setGenConfig(prev => ({...prev, xhsConfig: {...prev.xhsConfig, mode: 'img2img'}}))}
                                className={`p-6 rounded-2xl border-2 cursor-pointer transition-all flex flex-col gap-4 hover:shadow-xl ${genConfig.xhsConfig.mode === 'img2img' ? 'border-purple-500 bg-purple-50/30 ring-4 ring-purple-100' : 'border-slate-200 hover:border-purple-200'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center">
                                        <Sparkles size={24} />
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-bold text-slate-900">AI 图生图</h4>
                                        <p className="text-xs text-slate-500">即梦(Jimeng)引擎驱动，风格重绘</p>
                                    </div>
                                    {genConfig.xhsConfig.mode === 'img2img' && <CheckCircle className="text-purple-500 ml-auto" />}
                                </div>
                            </div>
                        </div>

                        {/* EXPANDED: Template Gallery for Poster Mode */}
                        {genConfig.xhsConfig.mode === 'poster' && (
                            <div className="animate-in fade-in slide-in-from-top-2 space-y-4">
                                <div className="flex justify-between items-end">
                                    <div>
                                        <h4 className="font-bold text-slate-900 flex items-center gap-2"><LayoutTemplate size={18} /> 模版画廊 ({posterPreviews.length}款)</h4>
                                        <p className="text-xs text-slate-500 mt-1">AI 已为每个模版生成专属文案，点击选择应用</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button size="sm" variant="outline" onClick={() => setPosterTemplates(generateTemplates(50))}>
                                            <RefreshCw size={14} className="mr-1" /> 换一批
                                        </Button>
                                    </div>
                                </div>
                                
                                {isGeneratingTitles ? (
                                    <div className="text-center py-20 text-slate-400">AI 正在为模版生成专属文案...</div>
                                ) : (
                                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                        {posterPreviews.map(preview => (
                                            <div 
                                                key={preview.template.id}
                                                onClick={() => setGenConfig(prev => ({...prev, xhsConfig: {...prev.xhsConfig, posterStyleId: preview.template.id}}))}
                                                className={`relative rounded-xl overflow-hidden cursor-pointer border-2 transition-all group aspect-[3/4] flex flex-col ${genConfig.xhsConfig.posterStyleId === preview.template.id ? 'border-blue-500 ring-4 ring-blue-100 scale-105 shadow-xl' : 'border-slate-200 hover:border-blue-300 hover:shadow-md'}`}
                                            >
                                                <div className={`flex-1 flex flex-col items-center justify-center p-2 overflow-hidden relative`}>
                                                    <div className="w-[200%] h-[200%] transform scale-50 origin-top-left absolute top-0 left-0 pointer-events-none">
                                                        <PosterRenderer 
                                                            template={preview.template}
                                                            mainTitle={preview.mainTitle}
                                                            subTitle={preview.subTitle}
                                                            tag={preview.tag}
                                                            emoji={preview.emoji}
                                                            className="h-full"
                                                        />
                                                    </div>
                                                </div>
                                                
                                                <div className="bg-white p-2 border-t border-slate-100 relative z-10">
                                                    <p className="font-bold text-slate-900 text-xs truncate">{preview.template.name}</p>
                                                </div>

                                                <button
                                                    onClick={(e) => handleDeleteTemplate(preview.template.id, e)}
                                                    className="absolute top-2 left-2 bg-black/40 hover:bg-red-600 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-all z-30 backdrop-blur-sm"
                                                    title="删除模版"
                                                >
                                                    <Trash2 size={12} />
                                                </button>

                                                {genConfig.xhsConfig.posterStyleId === preview.template.id && (
                                                    <div className="absolute top-2 right-2 bg-blue-600 text-white rounded-full p-1 shadow-md z-20">
                                                        <Check size={12} strokeWidth={3} />
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* EXPANDED: Reference Images for Img2Img Mode */}
                        {genConfig.xhsConfig.mode === 'img2img' && genConfig.xhsConfig.refImages.length > 0 && (
                            <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 max-w-3xl mx-auto animate-in fade-in slide-in-from-top-2">
                                <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                                    <ImageIcon size={16} /> 已选择的参考底图 ({genConfig.xhsConfig.refImages.length}张)
                                </h4>
                                <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
                                    {genConfig.xhsConfig.refImages.map((img, i) => (
                                        <div key={i} className="relative flex-shrink-0 group">
                                            <img src={img} className="w-24 h-24 object-cover rounded-lg border border-slate-200 shadow-sm" />
                                            <div className="absolute bottom-1 right-1 bg-black/60 text-white text-[10px] px-1.5 rounded">参考图 {i+1}</div>
                                        </div>
                                    ))}
                                </div>
                                <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                                    <Sparkles size={12} className="text-purple-500"/> 
                                    AI 将基于以上房源实拍图进行风格重绘与裂变，生成新的高质量素材。
                                </p>
                            </div>
                        )}

                        <div className="flex justify-center mt-8">
                            <Button size="lg" onClick={handleGenImageCandidates} isLoading={isGeneratingImages} className="w-64 h-12 text-lg shadow-lg shadow-blue-100">
                                <Wand2 size={20} className="mr-2" /> 开始生成素材
                            </Button>
                        </div>

                        {imageCandidates.length > 0 && (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8 border-t border-slate-100">
                                {imageCandidates.map((img, idx) => (
                                    <div key={img.id} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 group shadow-sm">
                                        {img.type === 'poster' ? (
                                            <PosterRenderer 
                                                template={getTemplateById(img.posterOverlay!.styleId)}
                                                mainTitle={img.posterOverlay!.mainTitle}
                                                subTitle={img.posterOverlay!.subTitle}
                                                tag={img.posterOverlay!.tag}
                                                emoji={img.posterOverlay!.emoji}
                                            />
                                        ) : (
                                            <img src={img.url} className="w-full h-full object-cover" />
                                        )}
                                        
                                        {img.type === 'variation' && (
                                            <div className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] px-2 py-1 rounded-full">
                                                套图 x3
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs">
                                            已生成
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="flex justify-between pt-4">
                            <Button variant="ghost" onClick={() => setStep(2)}>上一步</Button>
                            <Button onClick={() => setStep(4)} disabled={imageCandidates.length === 0}>下一步</Button>
                        </div>
                    </Card>
                )}

                {step === 4 && (
                    <div className="animate-in slide-in-from-right-4 mb-20">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-xl text-slate-900">预览与发布</h3>
                            <Button variant="outline" onClick={() => setStep(3)}>返回修改</Button>
                        </div>

                        {previewViewMode === 'grid' && (
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {textCandidates.filter(t => t.isSelected).map((post, idx) => {
                                        const img = imageCandidates.find(i => i.textCandidateId === post.id);
                                        return (
                                            <Card key={post.id} className="overflow-hidden flex flex-col group hover:shadow-md transition-all">
                                                <div 
                                                    className="p-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between cursor-pointer"
                                                    onClick={() => { setCurrentPreviewIndex(idx); setPreviewViewMode('detail'); }}
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-6 h-6 bg-slate-200 rounded-full text-xs flex items-center justify-center font-bold text-slate-500">{idx + 1}</div>
                                                        <span className="text-xs font-bold text-slate-700">{post.propertyName}</span>
                                                    </div>
                                                    <PlatformIcon id={genConfig.platform} active={true} />
                                                </div>

                                                <div 
                                                    className="relative aspect-video bg-slate-200 cursor-pointer overflow-hidden"
                                                    onClick={() => { setCurrentPreviewIndex(idx); setPreviewViewMode('detail'); }}
                                                >
                                                    {img ? (
                                                        img.type === 'poster' ? (
                                                            <PosterRenderer 
                                                                template={getTemplateById(img.posterOverlay!.styleId)}
                                                                mainTitle={img.posterOverlay!.mainTitle}
                                                                subTitle={img.posterOverlay!.subTitle}
                                                                tag={img.posterOverlay!.tag}
                                                                emoji={img.posterOverlay!.emoji}
                                                                className="h-full"
                                                            />
                                                        ) : (
                                                            <img src={img.url} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                                                        )
                                                    ) : (
                                                        <div className="flex items-center justify-center h-full text-slate-400">无图</div>
                                                    )}
                                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center pointer-events-none">
                                                        <ZoomIn className="text-white opacity-0 group-hover:opacity-100" size={32}/>
                                                    </div>
                                                </div>

                                                <div className="p-4 flex-1 flex flex-col">
                                                    <h4 className="font-bold text-sm text-slate-900 line-clamp-1 mb-2">{post.title}</h4>
                                                    <p className="text-xs text-slate-500 line-clamp-3 mb-4">{post.desc}</p>
                                                    
                                                    <div className="mt-auto">
                                                        <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">发布账号</label>
                                                        <Select 
                                                            value={post.targetAccount || ''}
                                                            onChange={(e) => setTextCandidates(prev => prev.map(t => t.id === post.id ? { ...t, targetAccount: e.target.value } : t))}
                                                            options={[
                                                                { label: '✨ 随机账号', value: '' },
                                                                ...availableAccounts.map(acc => ({ label: acc.accountName, value: acc.accountName }))
                                                            ]}
                                                            className="text-xs"
                                                        />
                                                    </div>
                                                </div>
                                            </Card>
                                        );
                                    })}
                                </div>

                                <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 z-50 flex items-center justify-between lg:pl-72 shadow-lg">
                                    <div className="text-sm text-slate-600">
                                        共 <span className="font-bold text-slate-900">{textCandidates.filter(t=>t.isSelected).length}</span> 篇内容待发布
                                    </div>
                                    <Button onClick={handlePublish} isLoading={isPublishing} className="bg-green-600 hover:bg-green-700 w-48 h-12 text-lg shadow-green-200">
                                        <Send size={20} className="mr-2" /> 批量发布
                                    </Button>
                                </div>
                            </div>
                        )}

                        {/* Detail View */}
                        {previewViewMode === 'detail' && currentPost && (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[600px]">
                                <div className="flex flex-col items-center justify-center bg-slate-100 rounded-2xl p-8 border border-slate-200 relative">
                                    <button 
                                        onClick={() => setPreviewViewMode('grid')}
                                        className="absolute top-4 left-4 bg-white p-2 rounded-full shadow-sm hover:bg-slate-50 text-slate-600 z-10"
                                    >
                                        <X size={20} />
                                    </button>

                                    <div className="bg-slate-900 rounded-[2.5rem] p-4 w-full max-w-[320px] shadow-2xl border-8 border-slate-900 aspect-[9/19] relative overflow-hidden">
                                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-900 rounded-b-xl z-20"></div>
                                        <div className="bg-white w-full h-full rounded-[1.5rem] overflow-y-auto no-scrollbar relative animate-in fade-in duration-300 flex flex-col">
                                            <div className="h-64 bg-slate-200 relative shrink-0 overflow-hidden">
                                                {currentImage ? (
                                                    currentImage.type === 'poster' ? (
                                                        <PosterRenderer 
                                                            template={getTemplateById(currentImage.posterOverlay!.styleId)}
                                                            mainTitle={currentImage.posterOverlay!.mainTitle}
                                                            subTitle={currentImage.posterOverlay!.subTitle}
                                                            tag={currentImage.posterOverlay!.tag}
                                                            emoji={currentImage.posterOverlay!.emoji}
                                                            className="h-full"
                                                        />
                                                    ) : (
                                                        <img src={currentImage.url} className="w-full h-full object-cover" />
                                                    )
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-slate-400">无配图</div>
                                                )}
                                                <div className="absolute top-4 left-4 bg-black/30 p-2 rounded-full text-white"><ArrowLeft size={16}/></div>
                                            </div>
                                            <div className="p-4 flex-1 flex flex-col">
                                                <input 
                                                    className="w-full font-bold text-lg text-slate-900 mb-2 bg-transparent border-b border-transparent hover:border-blue-200 focus:border-blue-500 focus:outline-none transition-colors placeholder-slate-300"
                                                    value={currentPost.title}
                                                    onChange={(e) => updateTextCandidate(currentPost.id, 'title', e.target.value)}
                                                    placeholder="点击编辑标题"
                                                />
                                                <textarea 
                                                    className="w-full text-sm text-slate-800 whitespace-pre-line leading-relaxed bg-transparent border-l-2 border-transparent hover:border-blue-200 focus:border-blue-500 focus:outline-none transition-colors resize-none flex-1 placeholder-slate-300"
                                                    value={currentPost.desc}
                                                    onChange={(e) => updateTextCandidate(currentPost.id, 'desc', e.target.value)}
                                                    placeholder="点击编辑正文内容..."
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {adoptedTexts.length > 1 && (
                                        <div className="flex items-center gap-4 bg-white p-2 rounded-full shadow-sm border border-slate-200 mt-6">
                                            <button onClick={() => setCurrentPreviewIndex(prev => Math.max(0, prev - 1))} disabled={currentPreviewIndex === 0} className="p-2 rounded-full hover:bg-slate-100 disabled:opacity-30"><ChevronLeft size={20} /></button>
                                            <span className="text-sm font-bold text-slate-600 w-24 text-center">{currentPreviewIndex + 1} / {adoptedTexts.length}</span>
                                            <button onClick={() => setCurrentPreviewIndex(prev => Math.min(adoptedTexts.length - 1, prev + 1))} disabled={currentPreviewIndex === adoptedTexts.length - 1} className="p-2 rounded-full hover:bg-slate-100 disabled:opacity-30"><ChevronRight size={20} /></button>
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-col justify-center space-y-6">
                                    <div className="bg-blue-50 border border-blue-100 p-6 rounded-xl">
                                        <h4 className="font-bold text-blue-900 mb-2 flex items-center gap-2"><Edit3 size={18} /> 编辑提示</h4>
                                        <p className="text-sm text-blue-800 leading-relaxed">您可以在左侧手机屏幕中<b>直接点击</b>标题或正文进行修改。修改后的内容将自动保存。</p>
                                    </div>
                                    <Card className="p-6 space-y-4">
                                        <div className="pt-2">
                                            <Button onClick={() => setPreviewViewMode('grid')} variant="outline" className="w-full mb-3">保存修改并返回概览</Button>
                                        </div>
                                    </Card>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
      )}

      {/* ... (Tab 3: Channels - Unchanged) ... */}
      {mainTab === 'channels' && (
        <div className="animate-in fade-in space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {['xhs', '58', 'anjuke', 'xianyu', 'gaode'].map(pid => (
                    <Card 
                        key={pid} 
                        onClick={() => setSelectedPlatformView(pid)}
                        className={`p-4 cursor-pointer transition-all border-2 ${selectedPlatformView === pid ? 'border-blue-500 shadow-md' : 'border-transparent hover:border-blue-200'}`}
                    >
                        <div className="flex flex-col items-center gap-2 text-center">
                            <PlatformIcon id={pid} active={true} />
                            <span className="font-bold text-sm text-slate-900">{PlatformLabel(pid)}</span>
                            <Badge color="blue" className="mt-1">{mockPromotionChannels.filter(c => c.platform === pid).length} 个账号</Badge>
                        </div>
                    </Card>
                ))}
            </div>
            <Card>
                <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold text-slate-900">{selectedPlatformView ? PlatformLabel(selectedPlatformView) : '所有'} 账号列表</h3>
                    <Button size="sm" onClick={() => setIsBindModalOpen(true)}>+ 绑定账号</Button>
                </div>
                <table className="w-full text-left text-sm">
                    <thead><tr className="text-slate-500 border-b"><th className="p-4">平台</th><th className="p-4">账号</th><th className="p-4">状态</th><th className="p-4 text-right">操作</th></tr></thead>
                    <tbody>
                        {mockPromotionChannels.filter(c => !selectedPlatformView || c.platform === selectedPlatformView).map(c => (
                            <tr key={c.id} className="border-b">
                                <td className="p-4"><PlatformIcon id={c.platform} active={true} /></td>
                                <td className="p-4 font-bold">{c.accountName}</td>
                                <td className="p-4"><Badge color="green">正常</Badge></td>
                                <td className="p-4 text-right"><button className="text-red-500"><Trash2 size={16}/></button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Card>
        </div>
      )}

      {/* Modals */}
      <Modal
        isOpen={isBindModalOpen}
        onClose={() => setIsBindModalOpen(false)}
        title="绑定新账号"
        footer={<Button onClick={handleBindAccount} className="w-full">确认绑定</Button>}
      >
          <div className="space-y-4">
              <Select label="选择平台" options={['xhs', '58', 'anjuke', 'xianyu', 'gaode'].map(p => ({ label: PlatformLabel(p), value: p }))} />
              <Input label="账号名称" value={bindForm.accountName} onChange={e => setBindForm({...bindForm, accountName: e.target.value})} />
          </div>
      </Modal>

      <Modal
        isOpen={isSaveTemplateModalOpen}
        onClose={() => setIsSaveTemplateModalOpen(false)}
        title="保存为新模版"
        footer={
            <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setIsSaveTemplateModalOpen(false)}>取消</Button>
                <Button onClick={confirmSaveTemplate}>确认保存</Button>
            </div>
        }
      >
          <div className="space-y-4">
              <Input 
                label="模版名称" 
                placeholder="例如：周末促销话术" 
                value={newTemplateName}
                onChange={e => setNewTemplateName(e.target.value)}
                autoFocus
              />
              <div className="bg-slate-50 p-3 rounded text-xs text-slate-500 border border-slate-100">
                  <p className="font-bold mb-1">预览内容:</p>
                  <p className="line-clamp-3">{pushConfig.message || '(空)'}</p>
              </div>
          </div>
      </Modal>
    </div>
  );
};

export default Marketing;
