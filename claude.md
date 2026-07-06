# SPARK - 碎片时间知识积累工具

## 项目概述

「SPARK」是一款面向个人用户的碎片时间知识积累工具。用户在等待、通勤等碎片时间中，通过完成简短的"仪式"（学习一个概念、写一句诗、记录一个想法等），将碎片时间转化为个人知识库。

核心原则：
- 单人使用，零社交
- 每次只做一件事，做完即走
- 所有积累都是用户的，可导出、可回顾
- 极简美学，无干扰

## 技术栈

- **框架**: React Native 0.81.5 + Expo ~54.0.0
- **路由**: Expo Router（文件系统路由）
- **样式**: NativeWind 4.1.23（Tailwind CSS for RN）
- **状态管理**: Zustand 5.0.0
- **动画**: React Native Animated（内联实现锤子火花动画）
- **存储**: AsyncStorage 2.2.0（本地优先）
- **图标**: Lucide React Native 0.460.0 + emoji
- **Toast**: react-native-toast-message 2.3.3

## 项目结构

```
app/                              # Expo Router 路由目录
├── _layout.tsx                   # 根布局：Stack + Toast + StatusBar
├── (tabs)/                       # Tab 导航组
│   ├── _layout.tsx               # Tab 布局：底部导航栏
│   ├── index.tsx                 # 首页：仪式选择 + 推荐 + 快捷入口
│   ├── library.tsx               # 知识库：碎片列表 + 搜索 + 分类筛选 + 收藏
│   └── stats.tsx                 # 统计：本周概览 + 连续天数 + 趋势图 + 类型分布
├── ritual/
│   └── [id].tsx                  # 仪式执行页：倒计时 + 锤子动画 + 内容展示 + 输入
└── complete/
    └── [id].tsx                  # 完成页：庆祝 + 碎片卡片 + 导航

src/
├── constants/
│   ├── colors.ts                 # 主题色常量（当前未被引用）
│   └── rituals.ts                # 仪式类型配置（标签/图标/颜色）
├── data/
│   ├── mock-data.ts              # Mock 碎片数据 + Mock 统计数据（空数据时展示）
│   ├── parser.ts                 # Markdown 仪式解析器
│   ├── rituals-data.ts           # 内嵌仪式数据（TS 字符串，避免 RN 无法 import .md）
│   └── rituals/                  # 原始 Markdown 仪式数据文件
│       ├── knowledge.md
│       ├── creation.md
│       ├── record.md
│       └── thinking.md
├── store/
│   ├── useRitualStore.ts         # 仪式状态：加载/推荐/当前仪式
│   ├── useFragmentStore.ts       # 碎片状态：增删改查/收藏/导出
│   └── useStatsStore.ts          # 统计状态：记录/连续天数/周统计
├── types/
│   └── index.ts                  # TypeScript 类型定义
└── utils/
    ├── export.ts                 # Markdown/JSON 导出
    ├── storage.ts                # AsyncStorage 封装
    └── time.ts                   # 时间格式化工具

├── global.css                    # NativeWind 全局样式
├── tailwind.config.js            # Tailwind 配置（含 NativeWind preset）
├── babel.config.js               # Babel 配置（nativewind/babel）
├── metro.config.js               # Metro 配置
├── app.json                      # Expo 配置
└── tsconfig.json                 # TS 配置（含路径别名 @/*）
```

## 核心类型定义

```typescript
// src/types/index.ts

export type RitualType = 'knowledge' | 'creation' | 'record' | 'thinking';

export interface Ritual {
  id: string;
  type: RitualType;
  title: string;
  content: string;
  hint?: string;
  duration: number;        // 秒
  category?: string;
  source?: string;         // 来源（书籍、作者等）
}

export interface Fragment {
  id: string;
  ritualId: string;
  type: RitualType;
  title: string;
  content: string;
  userInput?: string;      // 用户创作/记录的内容
  category?: string;
  createdAt: string;
  scene?: string;          // 场景标签
  isFavorite: boolean;
}

export interface DailyStats {
  date: string;
  fragmentCount: number;
  duration: number;        // 分钟
  byType: Record<RitualType, number>;
}

export interface UserStats {
  totalFragments: number;
  totalDuration: number;
  currentStreak: number;
  longestStreak: number;
  dailyStats: DailyStats[];
}

export interface RitualCategory {
  name: string;
  count: number;
}
```

## 状态管理 (Zustand)

### useRitualStore

```typescript
interface RitualState {
  rituals: Ritual[];
  currentRitual: Ritual | null;
  lastRitualId: string | null;
  isLoaded: boolean;
  loadRituals: () => void;                                    // 加载内置仪式
  setCurrentRitual: (ritual: Ritual | null) => void;
  getRitualsByType: (type: RitualType) => Ritual[];
  getRecommendedRitual: (type?: RitualType, duration?: number) => Ritual | null;
}
```

- 仪式数据内嵌在 `src/data/rituals-data.ts` 中，合并为单一大字符串后调用 `parseRitualMarkdown()` 解析
- 推荐逻辑：先按类型/时长筛选，排除上次做过的，随机选择；无匹配时 fallback

### useFragmentStore

```typescript
interface FragmentState {
  fragments: Fragment[];
  isLoaded: boolean;
  loadFragments: () => Promise<void>;                          // 从 AsyncStorage 加载
  addFragment: (fragment: Omit<Fragment, 'id' | 'createdAt'>) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  deleteFragment: (id: string) => Promise<void>;
  getFragmentsByType: (type: RitualType) => Fragment[];
  getFragmentsByCategory: (category: string) => Fragment[];
  exportFragments: () => string;
}
```

- 存储键：`@spark_fragments`
- `loadFragments` 在空数据时设置 `isLoaded: true`，页面使用 `MOCK_FRAGMENTS` 兜底展示

### useStatsStore

```typescript
interface StatsState {
  stats: UserStats;
  isLoaded: boolean;
  loadStats: () => Promise<void>;                              // 从 AsyncStorage 加载
  recordRitual: (type: RitualType, duration: number) => Promise<void>;
  getWeeklyStats: () => DailyStats[];
  getTypeDistribution: () => Record<RitualType, number>;
}
```

- 存储键：`@spark_stats`
- `recordRitual` 自动更新今日统计、计算连续天数、更新最长连续
- 连续天数计算：从今天倒推，检查每天是否有记录

## 页面路由

| 路由 | 页面 | 说明 |
|---|---|---|
| `/` | 首页 `(tabs)/index.tsx` | 时间/类型筛选、推荐仪式、快捷随机开始、本周统计摘要 |
| `/library` | 知识库 `(tabs)/library.tsx` | 碎片列表、搜索、类型筛选、主题分类、收藏 |
| `/stats` | 统计 `(tabs)/stats.tsx` | 本周概览、连续天数、近10天趋势柱状图、类型分布、总计 |
| `/ritual/:id` | 仪式执行 `ritual/[id].tsx` | 倒计时、锤子火花动画、仪式内容、用户输入（创造/记录类）、进度条 |
| `/complete/:id` | 完成页 `complete/[id].tsx` | 庆祝动画、碎片卡片、本周计数、再做一个/去知识库 |

## 特色功能

### 1. SPARK 锤子动画
仪式执行页中，倒计时旁展示一个 🔨 锤子敲打动画，伴随火花粒子飞散效果。使用 **React Native 原生 Animated** 实现（绕过 Reanimated worklet 兼容性问题）。

### 2. Toast 提示系统
全链路 Toast 反馈：仪式开始、完成、跳过、收藏/取消收藏等操作均有对应提示。

### 3. Mock 数据兜底
知识库和统计页在无真实数据时展示 `MOCK_FRAGMENTS` / `MOCK_DAILY_STATS`，让用户首次打开即有内容可浏览。

### 4. 收藏系统
知识库页点击 ☆/⭐ 可收藏/取消收藏碎片，配合 Toast 提示。

### 5. 近10天趋势图
统计页展示柱状图，视觉化呈现最近10天的碎片积累趋势，含透明度渐变效果。

## Markdown 仪式数据格式

```markdown
# 知识类仪式

## 经济学概念

### 沉没成本
- duration: 60
- category: 经济学

已付出且不可收回的成本，不应影响未来决策。

例子：买了电影票但电影不好看，不应因为「已经花了钱」而继续看完。

---
```

解析规则：
- `# 标题` → 推断仪式类型（知识/创造/记录/思考）
- `## 分类名` → 当前分类
- `### 仪式标题` → 仪式标题
- `- key: value` → 元数据（duration/category/source/hint）
- 元数据后的文本 → 仪式内容
- `---` → 分隔符

## 依赖清单

```json
{
  "dependencies": {
    "expo": "~54.0.0",
    "expo-router": "~6.0.24",
    "expo-status-bar": "~3.0.9",
    "react": "19.1.0",
    "react-native": "0.81.5",
    "react-native-gesture-handler": "~2.28.0",
    "react-native-reanimated": "~4.1.1",
    "react-native-safe-area-context": "~5.6.0",
    "react-native-screens": "~4.16.0",
    "react-native-svg": "15.12.1",
    "react-native-toast-message": "^2.3.3",
    "@react-native-async-storage/async-storage": "2.2.0",
    "nativewind": "^4.1.23",
    "tailwindcss": "^3.4.17",
    "zustand": "^5.0.0",
    "lucide-react-native": "^0.460.0"
  },
  "devDependencies": {
    "@types/react": "~19.1.10",
    "typescript": "~5.9.2"
  }
}
```

## 构建配置

```javascript
// tailwind.config.js
const nativewind = require('nativewind/preset');

module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [nativewind],
  theme: {
    extend: {
      colors: {
        primary: '#1A1A1A',
        secondary: '#666666',
        tertiary: '#999999',
        surface: '#F5F5F5',
      },
    },
  },
  plugins: [],
};
```

```javascript
// babel.config.js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: ['nativewind/babel'],
  };
};
```

```json
// tsconfig.json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["**/*.ts", "**/*.tsx", "nativewind-env.d.ts"]
}
```

## 设计原则检查清单

- [x] 每个页面只有一个核心动作
- [x] 大字体，高对比，易阅读
- [x] 动画简洁，不干扰内容
- [x] 离线优先，无需联网
- [x] 数据可导出，用户拥有所有权
- [x] 零社交，无分享按钮
- [x] 完成即走，无挽留设计
