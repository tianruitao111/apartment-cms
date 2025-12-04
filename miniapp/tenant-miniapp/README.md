# 公寓管家 - 租客端小程序

## 📱 项目简介

租客端小程序是公寓管家SaaS系统的移动端应用，为租客提供找房、签约、缴费、报修等一站式服务。

## ✨ 核心功能

### 1. 用户模块
- ✅ 微信授权登录
- ✅ 个人信息管理
- ✅ 实名认证
- ✅ 人脸识别认证

### 2. 房源模块
- ✅ 房源浏览与搜索
- ✅ 房源详情查看
- ✅ 在线预约看房
- ✅ 地图导航
- ✅ 收藏房源

### 3. 合同模块
- ✅ 电子合同查看
- ✅ 在线签署
- ✅ 合同下载
- ✅ 续约申请
- ✅ 退租申请

### 4. 支付模块
- ✅ 账单查询
- ✅ 在线支付（微信支付）
- ✅ 支付记录
- ✅ 自动扣费设置
- ✅ 电子发票

### 5. 报修模块
- ✅ 在线报修
- ✅ 报修进度查询
- ✅ 维修评价
- ✅ 图片上传

### 6. 生活服务
- ✅ 物业通知
- ✅ 社区活动
- ✅ 投诉建议
- ✅ 在线客服

## 🏗️ 技术栈

- **框架**: 微信小程序原生
- **语言**: TypeScript
- **UI库**: Vant Weapp
- **状态管理**: 小程序原生
- **网络请求**: wx.request封装

## 📂 项目结构

```
tenant-miniapp/
├── pages/                  # 页面
│   ├── index/             # 首页
│   ├── auth/              # 登录注册
│   ├── property/          # 房源
│   ├── contract/          # 合同
│   ├── payment/           # 支付
│   ├── repair/            # 报修
│   ├── service/           # 生活服务
│   └── profile/           # 个人中心
├── components/            # 组件
├── utils/                 # 工具
│   ├── request.ts        # 网络请求
│   ├── wechat.ts         # 微信API
│   ├── storage.ts        # 本地存储
│   └── init.ts           # 初始化
├── services/              # 服务层
│   ├── auth.ts           # 认证服务
│   ├── property.ts       # 房源服务
│   ├── contract.ts       # 合同服务
│   ├── payment.ts        # 支付服务
│   └── repair.ts         # 报修服务
├── styles/                # 样式
│   └── common.wxss       # 公共样式
├── assets/                # 资源
│   └── icons/            # 图标
├── app.json               # 小程序配置
├── app.ts                 # 入口文件
├── app.wxss               # 全局样式
├── project.config.json    # 项目配置
└── README.md              # 说明文档
```

## 🚀 快速开始

### 1. 环境准备

#### 安装微信开发者工具
下载地址：https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html

#### 注册小程序
1. 访问：https://mp.weixin.qq.com
2. 注册小程序账号
3. 获取AppID

### 2. 项目配置

#### 配置AppID
编辑 `project.config.json`：
```json
{
  "appid": "your-appid-here",
  "projectname": "tenant-miniapp"
}
```

#### 配置API地址
编辑 `app.ts`：
```typescript
globalData: {
  apiBaseUrl: 'https://api.yourdomain.com/api/v1'
}
```

#### 配置服务器域名
在小程序后台配置：
- request合法域名
- uploadFile合法域名
- downloadFile合法域名

### 3. 安装依赖

```bash
# 安装Vant Weapp
npm install @vant/weapp --save

# 构建npm
# 在微信开发者工具中：工具 -> 构建npm
```

### 4. 启动开发

1. 打开微信开发者工具
2. 导入项目
3. 选择项目目录
4. 开始开发

## 📝 开发规范

### 命名规范
- 文件名：小写字母，连字符分隔（kebab-case）
- 变量名：驼峰命名（camelCase）
- 常量名：大写字母，下划线分隔（UPPER_CASE）
- 组件名：大驼峰命名（PascalCase）

### 代码规范
- 使用TypeScript
- 使用ESLint检查代码
- 使用Prettier格式化代码
- 添加必要的注释

### Git提交规范
```
feat: 新功能
fix: 修复bug
docs: 文档更新
style: 代码格式调整
refactor: 代码重构
test: 测试相关
chore: 构建/工具相关
```

## 🎨 UI设计规范

### 颜色
- 主色：#1890ff
- 成功：#52c41a
- 警告：#faad14
- 错误：#f5222d
- 文本主色：#262626
- 文本次色：#8c8c8c

### 字体
- 超小：24rpx
- 小：28rpx
- 基础：32rpx
- 大：36rpx
- 超大：40rpx

### 间距
- xs: 8rpx
- sm: 16rpx
- md: 24rpx
- lg: 32rpx
- xl: 48rpx

## 🔐 安全规范

### 数据安全
- 敏感数据加密传输
- Token本地加密存储
- 支付密码二次验证

### 权限控制
- 页面访问权限验证
- 接口调用权限验证
- 敏感操作二次确认

## 📊 性能优化

### 加载优化
- 图片懒加载
- 分页加载数据
- 骨架屏占位
- 合理使用缓存

### 体验优化
- 加载状态提示
- 错误提示友好
- 操作反馈及时
- 离线提示

## 🧪 测试

### 功能测试
```bash
# 真机调试
# 在微信开发者工具中：预览 -> 扫码真机调试
```

### 兼容性测试
- iOS系统测试
- Android系统测试
- 不同机型测试
- 不同微信版本测试

## 📦 发布流程

### 1. 开发版
```bash
# 在微信开发者工具中：上传代码
```

### 2. 体验版
```bash
# 在小程序后台：版本管理 -> 开发版本 -> 选为体验版
```

### 3. 审核发布
```bash
# 在小程序后台：版本管理 -> 体验版本 -> 提交审核
# 审核通过后 -> 发布
```

## 📈 数据统计

### 接入微信统计
在 `app.json` 中配置：
```json
{
  "cloud": true,
  "plugins": {
    "wxacomponent": {
      "version": "latest",
      "provider": "wx..."
    }
  }
}
```

## 🐛 常见问题

### 1. 网络请求失败
- 检查服务器域名是否配置
- 检查网络连接
- 检查API地址是否正确

### 2. 图片不显示
- 检查图片URL是否正确
- 检查downloadFile域名是否配置
- 检查图片格式是否支持

### 3. 支付失败
- 检查微信支付配置
- 检查商户号是否正确
- 检查支付参数是否正确

## 📞 技术支持

- 微信小程序文档：https://developers.weixin.qq.com/miniprogram/dev/framework/
- Vant Weapp文档：https://vant-contrib.gitee.io/vant-weapp/
- 项目Issues：提交到项目仓库

## 📄 License

MIT License

---

**开发团队**: 公寓管家开发组  
**更新时间**: 2024-12-01  
**版本**: v1.0.0
