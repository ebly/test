# 太空战机 - 移动应用打包指南

本指南将帮助你将这款网页游戏打包成 iOS 和 Android 原生应用。

## 项目结构
```
/workspace/
├── index.html          # 游戏主页
├── css/
│   └── style.css       # 样式文件
├── js/
│   ├── game.js         # 游戏主逻辑
│   ├── entities.js     # 游戏实体
│   ├── particles.js    # 粒子系统
│   └── utils.js        # 工具函数
└── assets/             # 资源文件夹（如需）
```

## 推荐方案：使用 Capacitor

Capacitor 是一个跨平台原生运行时，让你可以使用现代 Web 技术构建 iOS、Android 和 Progressive Web App。

### 1. 环境准备
确保你的系统已安装：
- Node.js (v16 或更高)
- npm 或 yarn
- 对于 iOS：Xcode (仅 macOS)
- 对于 Android：Android Studio

### 2. 初始化 Capacitor 项目

```bash
# 进入项目目录
cd /workspace

# 初始化 npm 项目（如果还没有 package.json）
npm init -y

# 安装 Capacitor
npm install @capacitor/core @capacitor/cli

# 初始化 Capacitor
npx cap init "太空战机" com.example.spaceshooter
```

### 3. 添加原生平台

```bash
# 安装平台
npm install @capacitor/android @capacitor/ios

# 添加平台
npx cap add android
npx cap add ios
```

### 4. 构建并同步

```bash
# 将 Web 资源复制到原生项目
npx cap sync
```

### 5. 打开原生 IDE 并构建

```bash
# 打开 Android Studio
npx cap open android

# 或打开 Xcode (仅 macOS)
npx cap open ios
```

### 6. 在原生 IDE 中构建并测试

- **Android**：在 Android Studio 中点击 "Run" 按钮构建并运行到设备或模拟器
- **iOS**：在 Xcode 中选择目标设备并点击运行按钮

## 替代方案：使用 Cordova

如果你更熟悉 Cordova，也可以使用它来打包。

## 替代方案：使用 PWA Builder

你可以访问 [pwabuilder.com](https://www.pwabuilder.com)，将你的游戏 URL 输入进去，它会帮你生成各个平台的应用包。

## 应用商店发布准备

### Android (Google Play Store)
- 创建 Google Play 开发者账号 ($25 一次性费用)
- 准备应用图标、截图、描述等资料
- 生成签名密钥
- 构建发布版本 APK 或 AAB

### iOS (App Store)
- 创建 Apple 开发者账号 ($99/年)
- 准备应用图标、截图、描述等资料
- 设置 Bundle ID 和证书
- 在 Xcode 中归档并上传

## 游戏特色回顾
- 🎮 手机竖屏设计，支持触摸操作
- 🌟 精美的星空背景和霓虹效果
- 💥 流畅的粒子爆炸效果
- 📊 分数系统和最高分记录
- 🎯 三种不同类型的敌机
- ⚡ 难度会随时间逐渐增加

祝你游戏开发顺利！
