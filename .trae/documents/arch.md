## 1. 架构设计
```mermaid
graph TB
  subgraph "前端 (Client-side)"
    A[HTML5] --> B[CSS3]
    A --> C[JavaScript]
    C --> D[Canvas API]
    C --> E[LocalStorage]
  end
  subgraph "游戏引擎"
    F[游戏状态管理]
    G[碰撞检测]
    H[粒子系统]
    I[动画循环]
  end
  C --> F
  C --> G
  C --> H
  C --> I
```

## 2. 技术描述
- 前端：纯 HTML5 + CSS3 + JavaScript，不依赖框架，便于打包
- 游戏引擎：Canvas 2D API 实现
- 数据存储：LocalStorage 存储最高分
- 打包工具：后续可使用 Capacitor 或 Cordova 打包成原生应用

## 3. 文件结构
```
/workspace/
├── index.html          # 主入口文件
├── css/
│   └── style.css       # 样式文件
├── js/
│   ├── game.js         # 游戏主逻辑
│   ├── entities.js     # 游戏实体（玩家、敌机、子弹）
│   ├── particles.js    # 粒子系统
│   └── utils.js        # 工具函数
└── assets/
    └── (可选资源文件)
```

## 4. 核心模块设计

### 4.1 游戏状态管理
```javascript
const GameState = {
  START: 'start',
  PLAYING: 'playing',
  GAMEOVER: 'gameover'
};
```

### 4.2 游戏实体类
- Player：玩家飞机
- Enemy：敌机
- Bullet：子弹
- Particle：粒子效果

### 4.3 游戏循环
1. 输入处理
2. 更新游戏状态
3. 碰撞检测
4. 渲染画面

## 5. 触摸事件处理
- touchstart：开始拖拽飞机
- touchmove：移动飞机
- touchend：停止拖拽

## 6. 性能优化
- 对象池复用敌机和子弹
- 离屏 canvas 预渲染
- requestAnimationFrame 动画循环
- 合理控制粒子数量

## 7. 移动端适配
- 响应式 canvas 尺寸
- 触摸事件优先
- 禁止页面滚动
- 全屏显示
- 高 DPI 适配
