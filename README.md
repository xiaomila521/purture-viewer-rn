# Purture Viewer RN

一个使用 React Native 和 Expo 开发的高性能图片瀑布流展示应用。

## 功能特性

- 🌊 **瀑布流布局**: 使用 react-native-waterfall-flow 实现真正的瀑布流效果
- 📱 **响应式设计**: 自适应不同屏幕尺寸
- 🔄 **下拉刷新**: 支持下拉刷新获取最新图片
- ⬆️ **上拉加载**: 支持上拉加载更多图片
- 🖼️ **高清图片**: 使用 Pexels API 获取高质量图片
- 🔍 **图片预览**: 支持全屏预览、缩放、滑动浏览
- ⚡ **性能优化**: 图片预加载、智能缓存、虚拟化渲染
- 🎨 **现代 UI**: 美观的卡片式设计和流畅动画

## 技术栈

- React Native 0.81.4
- Expo ~54.0.10
- react-native-waterfall-flow (瀑布流布局)
- expo-image (高性能图片组件)
- Pexels API (图片数据源)

## 项目结构

```
src/
├── api/
│   └── index.js              # Pexels API 服务
└── components/
    ├── TrueWaterfallGrid.jsx # 主瀑布流组件
    ├── ImagePreview.js       # 图片预览组件
    ├── SmartImageItem.js     # 智能图片组件
    └── OptimizedImage.js     # 优化图片组件
```

## 快速开始

1. 安装依赖

```bash
npm install
```

2. 启动开发服务器

```bash
npm start
```

3. 在模拟器或真机上运行

```bash
npm run android  # Android
npm run ios      # iOS
npm run web      # Web
```

## 主要组件说明

### TrueWaterfallGrid

主要的瀑布流组件，包含：

- 真瀑布流布局计算
- 下拉刷新功能
- 上拉加载更多
- 图片预览功能
- 错误处理和重试机制

### ImagePreview

图片预览组件，包含：

- 全屏预览模式
- 图片缩放功能
- 左右滑动浏览
- 高清图片显示
- 加载状态指示

### SmartImageItem

智能图片组件，包含：

- 自动重试机制
- 加载失败处理
- 性能优化
- 错误回调

### OptimizedImage

优化图片组件，包含：

- expo-image 集成
- 缓存策略
- 优先级管理
- 过渡动画

### API 服务

Pexels API 集成，提供：

- 高质量图片数据
- 多尺寸图片支持
- 请求头配置
- 错误处理

## 使用说明

1. 打开应用后会自动加载第一页图片
2. 下拉页面可以刷新获取新图片
3. 滚动到底部会自动加载更多图片
4. 点击图片可以全屏预览
5. 在预览中可以缩放和滑动浏览图片

## 配置说明

### Pexels API 配置

在 `src/api/index.js` 中配置你的 Pexels API 密钥：

```javascript
const IMAGE_API = {
  name: "pexels",
  baseUrl: "https://api.pexels.com/v1/search",
  apiKey: "YOUR_PEXELS_API_KEY", // 替换为你的 API 密钥
  headers: {
    Authorization: "YOUR_PEXELS_API_KEY",
    "Content-Type": "application/json",
    "User-Agent": "PurtureViewer/1.0",
  },
};
```

### 图片尺寸配置

可以调整不同场景下的图片尺寸：

- 瀑布流：使用 `medium` 尺寸
- 预览：使用 `large` 尺寸
- 原始：使用 `original` 尺寸

## 性能优化

- 图片预加载和缓存
- 虚拟化渲染
- 智能重试机制
- 内存管理优化
- 滚动性能优化
