// 微信小程序全局类型声明

declare const Page: (options: any) => void;
declare const Component: (options: any) => void;
declare const App: (options: any) => void;
declare const Behavior: (options: any) => any;

declare namespace WechatMiniprogram {
  interface RequestOption {
    url: string;
    data?: any;
    header?: any;
    method?: string;
    dataType?: string;
    responseType?: string;
    success?: (res: { statusCode: number; data: any; header: any }) => void;
    fail?: (err: any) => void;
    complete?: () => void;
  }

  interface UploadFileOption {
    url: string;
    filePath: string;
    name: string;
    header?: any;
    formData?: any;
    success?: (res: { statusCode: number; data: any; header: any }) => void;
    fail?: (err: any) => void;
    complete?: () => void;
  }

  interface PreviewImageOption {
    current?: string;
    urls: string[];
  }

  interface ShowToastOption {
    title: string;
    icon?: string;
    image?: string;
    duration?: number;
    mask?: boolean;
  }

  interface ShowModalOption {
    title?: string;
    content: string;
    showCancel?: boolean;
    cancelText?: string;
    confirmText?: string;
    success?: (res: { confirm: boolean; cancel: boolean }) => void;
  }

  interface NavigateToOption {
    url: string;
  }

  interface NavigateBackOption {
    delta?: number;
  }
}

interface Wx {
  request(option: WechatMiniprogram.RequestOption): void;
  uploadFile(option: WechatMiniprogram.UploadFileOption): void;
  previewImage(option: WechatMiniprogram.PreviewImageOption): void;
  showToast(option: WechatMiniprogram.ShowToastOption): void;
  showModal(option: WechatMiniprogram.ShowModalOption): void;
  navigateTo(option: WechatMiniprogram.NavigateToOption): void;
  navigateBack(option?: WechatMiniprogram.NavigateBackOption): void;
  chooseImage(options: any): void;
  showLoading(options?: any): void;
  hideLoading(): void;
  getStorageSync(key: string): any;
  setStorageSync(key: string, value: any): void;
}

declare const wx: Wx;

declare module '*.json';
declare module '*.wxml';
declare module '*.wxss';
declare module '*.ts';
declare module '*.js';