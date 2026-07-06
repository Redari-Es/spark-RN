# SPARK - 碎片时间知识积累工具

## 项目概述

「SPARK」是一款面向个人用户的碎片时间知识积累工具。用户在等待、通勤等碎片时间中，通过完成简短的"仪式"（学习一个概念、写一句诗、记录一个想法等），将碎片时间转化为个人知识库。

核心原则：
- 单人使用，零社交
- 每次只做一件事，做完即走
- 所有积累都是用户的，可导出、可回顾
- 极简美学，无干扰

## 技术栈

- **框架**: React Native (Expo)
- **样式**: NativeWind (Tailwind CSS for RN)
- **状态管理**: Zustand
- **动画**: React Native Reanimated + Moti
- **存储**: AsyncStorage (本地优先)
- **导航**: React Navigation (Bottom Tabs)
- **图标**: Lucide React Native

## 项目结构

```
app/
├── src/
│   ├── app/
│   │   ├── _layout.tsx              # 根布局，导航配置
│   │   ├── index.tsx                # 首页（开始）
│   │   ├── ritual/
│   │   │   └── [id].tsx             # 仪式执行页
│   │   ├── complete/
│   │   │   └── [id].tsx             # 完成页
│   │   ├── library/
│   │   │   └── index.tsx            # 知识库页
│   │   └── stats/
│   │       └── index.tsx            # 统计页
│   │
│   ├── components/
│   │   ├── ui/                      # 基础UI组件
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Timer.tsx
│   │   │   ├── Tag.tsx
│   │   │   └── ProgressRing.tsx
│   │   │
│   │   ├── ritual/                  # 仪式相关组件
│   │   │   ├── RitualCard.tsx
│   │   │   ├── RitualContent.tsx
│   │   │   └── RitualInput.tsx
│   │   │
│   │   ├── library/                 # 知识库组件
│   │   │   ├── FragmentCard.tsx
│   │   │   ├── FragmentList.tsx
│   │   │   └── CategoryFilter.tsx
│   │   │
│   │   └── stats/                   # 统计组件
│   │       ├── WeeklySummary.tsx
│   │       ├── StreakCounter.tsx
│   │       └── TypeDistribution.tsx
│   │
│   ├── store/
│   │   ├── useRitualStore.ts        # 仪式状态
│   │   ├── useFragmentStore.ts      # 碎片状态
│   │   └── useStatsStore.ts         # 统计状态
│   │
│   ├── data/
│   │   ├── rituals/                 # 仪式数据（Markdown插件）
│   │   │   ├── knowledge.md
│   │   │   ├── creation.md
│   │   │   ├── record.md
│   │   │   └── thinking.md
│   │   └── parser.ts                # Markdown解析器
│   │
│   ├── types/
│   │   └── index.ts                 # TypeScript类型定义
│   │
│   ├── utils/
│   │   ├── storage.ts               # AsyncStorage封装
│   │   ├── export.ts                # 数据导出
│   │   └── time.ts                  # 时间工具
│   │
│   └── constants/
│       ├── colors.ts                # 主题色
│       └── rituals.ts               # 仪式常量
│
├── assets/                          # 静态资源
├── app.json                         # Expo配置
├── babel.config.js                  # Babel配置
├── tailwind.config.js               # Tailwind配置
└── package.json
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
  duration: number; // 秒
  category?: string;
  source?: string; // 来源（书籍、作者等）
}

export interface Fragment {
  id: string;
  ritualId: string;
  type: RitualType;
  title: string;
  content: string;
  userInput?: string; // 用户创作/记录的内容
  createdAt: string;
  scene?: string; // 场景标签
  isFavorite: boolean;
}

export interface DailyStats {
  date: string;
  fragmentCount: number;
  duration: number; // 分钟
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

```typescript
// src/store/useRitualStore.ts

import { create } from 'zustand';
import { Ritual, RitualType } from '../types';
import { parseRitualMarkdown } from '../data/parser';

interface RitualState {
  rituals: Ritual[];
  currentRitual: Ritual | null;
  lastRitualId: string | null;
  loadRituals: () => void;
  loadRitualFromMarkdown: (markdown: string) => void;
  setCurrentRitual: (ritual: Ritual | null) => void;
  getRitualsByType: (type: RitualType) => Ritual[];
  getRecommendedRitual: (type?: RitualType, duration?: number) => Ritual | null;
}

export const useRitualStore = create<RitualState>((set, get) => ({
  rituals: [],
  currentRitual: null,
  lastRitualId: null,

  loadRituals: () => {
    // 加载内置仪式数据
    const defaultRituals = parseRitualMarkdown(defaultMarkdown);
    set({ rituals: defaultRituals });
  },

  loadRitualFromMarkdown: (markdown: string) => {
    const newRituals = parseRitualMarkdown(markdown);
    set((state) => ({ 
      rituals: [...state.rituals, ...newRituals] 
    }));
  },

  setCurrentRitual: (ritual) => {
    if (ritual) {
      set({ currentRitual: ritual, lastRitualId: ritual.id });
    } else {
      set({ currentRitual: null });
    }
  },

  getRitualsByType: (type) => {
    return get().rituals.filter((r) => r.type === type);
  },

  getRecommendedRitual: (type, duration) => {
    const { rituals, lastRitualId } = get();
    let filtered = rituals;

    if (type) {
      filtered = filtered.filter((r) => r.type === type);
    }
    if (duration) {
      filtered = filtered.filter((r) => r.duration <= duration);
    }

    // 排除上次做的，增加多样性
    filtered = filtered.filter((r) => r.id !== lastRitualId);

    if (filtered.length === 0) return null;
    return filtered[Math.floor(Math.random() * filtered.length)];
  },
}));
```

```typescript
// src/store/useFragmentStore.ts

import { create } from 'zustand';
import { Fragment, RitualType } from '../types';
import { storage } from '../utils/storage';

interface FragmentState {
  fragments: Fragment[];
  loadFragments: () => Promise<void>;
  addFragment: (fragment: Omit<Fragment, 'id' | 'createdAt'>) => void;
  toggleFavorite: (id: string) => void;
  deleteFragment: (id: string) => void;
  getFragmentsByType: (type: RitualType) => Fragment[];
  getFragmentsByCategory: (category: string) => Fragment[];
  exportFragments: () => string;
}

const STORAGE_KEY = '@spark_fragments';

export const useFragmentStore = create<FragmentState>((set, get) => ({
  fragments: [],

  loadFragments: async () => {
    const data = await storage.getItem(STORAGE_KEY);
    if (data) {
      set({ fragments: JSON.parse(data) });
    }
  },

  addFragment: async (fragment) => {
    const newFragment: Fragment = {
      ...fragment,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    set((state) => {
      const updated = [newFragment, ...state.fragments];
      storage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return { fragments: updated };
    });
  },

  toggleFavorite: (id) => {
    set((state) => {
      const updated = state.fragments.map((f) =>
        f.id === id ? { ...f, isFavorite: !f.isFavorite } : f
      );
      storage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return { fragments: updated };
    });
  },

  deleteFragment: (id) => {
    set((state) => {
      const updated = state.fragments.filter((f) => f.id !== id);
      storage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return { fragments: updated };
    });
  },

  getFragmentsByType: (type) => {
    return get().fragments.filter((f) => f.type === type);
  },

  getFragmentsByCategory: (category) => {
    return get().fragments.filter((f) => f.title.includes(category));
  },

  exportFragments: () => {
    const { fragments } = get();
    return JSON.stringify(fragments, null, 2);
  },
}));
```

```typescript
// src/store/useStatsStore.ts

import { create } from 'zustand';
import { DailyStats, UserStats, RitualType } from '../types';
import { storage } from '../utils/storage';

interface StatsState {
  stats: UserStats;
  loadStats: () => Promise<void>;
  recordRitual: (type: RitualType, duration: number) => void;
  getWeeklyStats: () => DailyStats[];
  getTypeDistribution: () => Record<RitualType, number>;
}

const STORAGE_KEY = '@spark_stats';

const defaultStats: UserStats = {
  totalFragments: 0,
  totalDuration: 0,
  currentStreak: 0,
  longestStreak: 0,
  dailyStats: [],
};

export const useStatsStore = create<StatsState>((set, get) => ({
  stats: defaultStats,

  loadStats: async () => {
    const data = await storage.getItem(STORAGE_KEY);
    if (data) {
      set({ stats: JSON.parse(data) });
    }
  },

  recordRitual: (type, duration) => {
    set((state) => {
      const today = new Date().toISOString().split('T')[0];
      const todayStats = state.stats.dailyStats.find((d) => d.date === today);

      let dailyStats: DailyStats[];

      if (todayStats) {
        dailyStats = state.stats.dailyStats.map((d) =>
          d.date === today
            ? {
                ...d,
                fragmentCount: d.fragmentCount + 1,
                duration: d.duration + duration,
                byType: { ...d.byType, [type]: (d.byType[type] || 0) + 1 },
              }
            : d
        );
      } else {
        const newDaily: DailyStats = {
          date: today,
          fragmentCount: 1,
          duration,
          byType: { [type]: 1 } as Record<RitualType, number>,
        };
        dailyStats = [newDaily, ...state.stats.dailyStats];
      }

      // 计算连续天数
      const sortedDates = dailyStats
        .map((d) => d.date)
        .sort()
        .reverse();

      let currentStreak = 0;
      const todayDate = new Date();

      for (let i = 0; i < sortedDates.length; i++) {
        const checkDate = new Date(todayDate);
        checkDate.setDate(checkDate.getDate() - i);
        if (sortedDates[i] === checkDate.toISOString().split('T')[0]) {
          currentStreak++;
        } else {
          break;
        }
      }

      const updated: UserStats = {
        totalFragments: state.stats.totalFragments + 1,
        totalDuration: state.stats.totalDuration + duration,
        currentStreak,
        longestStreak: Math.max(state.stats.longestStreak, currentStreak),
        dailyStats,
      };

      storage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return { stats: updated };
    });
  },

  getWeeklyStats: () => {
    const { dailyStats } = get().stats;
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    return dailyStats.filter(
      (d) => new Date(d.date) >= weekAgo
    );
  },

  getTypeDistribution: () => {
    const { fragments } = get().stats;
    // 从碎片统计计算类型分布
    const distribution: Record<string, number> = {};
    // 实现统计逻辑
    return distribution as Record<RitualType, number>;
  },
}));
```

## Markdown 仪式数据格式

```markdown
<!-- src/data/rituals/knowledge.md -->

# 知识类仪式

## 经济学概念

### 沉没成本
- duration: 60
- category: 经济学

已付出且不可收回的成本，不应影响未来决策。

例子：买了电影票但电影不好看，不应因为「已经花了钱」而继续看完。

---

### 边际效用递减
- duration: 60
- category: 经济学

连续消费同一物品时，每多消费一单位，带来的满足感逐渐减少。

例子：第一口冰淇淋最美味，吃到第五口就没那么好了。

---

## 哲学思想

### 尼采：超人
- duration: 60
- category: 哲学
- source: 尼采《查拉图斯特拉如是说》

「那些没有消灭你的，会使你更强大。」

超人不是超越他人，而是超越自己。不断自我克服，创造自己的价值。

---

### 苏格拉底：认识你自己
- duration: 60
- category: 哲学
- source: 苏格拉底

未经审视的人生不值得过。

认识自己的无知，是智慧的开始。

---

## 心理学概念

### 确认偏误
- duration: 60
- category: 心理学

人们倾向于寻找、解读、记忆和重视那些支持自己已有信念的信息，而忽略或贬低相反的信息。

例子：相信星座的人，会记住「准」的预测，忘记不准的。

---

### 心流
- duration: 60
- category: 心理学
- source: 米哈里·契克森米哈伊

完全沉浸在某项活动中，忘记时间、忘记自我，达到最佳体验状态。

条件：明确目标、即时反馈、挑战与技能平衡。

---

## 文学诗句

### 海子：面朝大海，春暖花开
- duration: 60
- category: 文学
- source: 海子

从明天起，做一个幸福的人
喂马，劈柴，周游世界
从明天起，关心粮食和蔬菜
我有一所房子，面朝大海，春暖花开

---

### 木心：从前慢
- duration: 60
- category: 文学
- source: 木心

记得早先少年时
大家诚诚恳恳
说一句 是一句

清早上火车站
长街黑暗无行人
卖豆浆的小店冒着热气

从前的日色变得慢
车，马，邮件都慢
一生只够爱一个人

---

## 历史事件

### 文艺复兴
- duration: 60
- category: 历史

14-17世纪，起源于意大利的文化运动。

核心：人文主义，从神本主义转向人本主义。

代表人物：达芬奇、米开朗基罗、但丁。

---

### 丝绸之路
- duration: 60
- category: 历史

古代连接中国与西方的贸易通道。

不仅运输丝绸，还有瓷器、茶叶、香料、思想、宗教。

张骞出使西域，开启了这条文明交流之路。

---
```

```markdown
<!-- src/data/rituals/creation.md -->

# 创造类仪式

## 诗句

### 写一句关于「等待」的诗
- duration: 120
- category: 诗句

提示：电梯、红灯、咖啡机、任何你在等的东西。

---

### 用「雨」和「咖啡」写一句诗
- duration: 120
- category: 诗句

---

### 写一首三行诗（俳句）
- duration: 120
- category: 诗句

提示：5-7-5 音节，关于此刻的感受。

---

## 比喻

### 把「时间」比作一个东西
- duration: 90
- category: 比喻

例子：时间像一条河，像一本书，像一个吝啬的商人。

---

### 把「孤独」比作一个场景
- duration: 90
- category: 比喻

---

## 如果

### 如果人类可以冬眠
- duration: 120
- category: 如果

你会选择什么时候冬眠？冬眠前会做什么准备？

---

### 如果书可以说话
- duration: 120
- category: 如果

你书架上的哪本书会第一个开口？它会说什么？

---

## 点子

### 设计一个解决「等电梯无聊」的产品
- duration: 120
- category: 点子

不限形式，一个想法、一个功能、一个场景都可以。

---

### 想一个「不用手机的约会方式」
- duration: 120
- category: 点子

---
```

```markdown
<!-- src/data/rituals/record.md -->

# 记录类仪式

## 感受

### 用三个词描述现在的情绪
- duration: 60
- category: 感受

不用思考，第一反应的三个词。

---

### 此刻身体哪个部位最放松
- duration: 60
- category: 感受

闭上眼睛，扫描全身，找到最放松的那个点。

---

## 场景

### 描述你现在的位置，用三个细节
- duration: 90
- category: 场景

一个颜色、一个声音、一个气味。

---

### 记录今天让你微笑的一件小事
- duration: 90
- category: 场景

多小都可以：阳光照在桌上、陌生人的微笑、一杯好喝的咖啡。

---

## 学到

### 今天学到的一件事
- duration: 90
- category: 学到

任何新知道的东西：一个单词、一个概念、一个技能、一个事实。

---

### 一个让你惊讶的事实
- duration: 90
- category: 学到

任何让你「哇」的事实。

---
```

```markdown
<!-- src/data/rituals/thinking.md -->

# 思考类仪式

## 哲学

### 什么是幸福
- duration: 120
- category: 哲学

不要定义，直接回答：你现在觉得幸福是什么？

---

### 自由意志存在吗
- duration: 120
- category: 哲学

你的每一个决定，真的是你自己做的吗？

---

### 如果知道生命只剩一年
- duration: 120
- category: 哲学

你会做什么？会告诉谁？会放弃什么？

---

## 道德

### 善意的谎言可以被接受吗
- duration: 120
- category: 道德

为了保护某人而说谎，是对还是错？

---

### 个人利益与集体利益冲突时
- duration: 120
- category: 道德

你会怎么选择？为什么？

---

## 如果

### 如果可以回到过去一天
- duration: 120
- category: 如果

你会选择哪一天？会改变什么？

---

### 如果可以和一个历史人物对话
- duration: 120
- category: 如果

你会选择谁？问什么问题？

---
```

## Markdown 解析器

```typescript
// src/data/parser.ts

import { Ritual, RitualType } from '../types';

interface ParsedRitual {
  title: string;
  meta: Record<string, string>;
  content: string;
}

export function parseRitualMarkdown(markdown: string): Ritual[] {
  const rituals: Ritual[] = [];
  const sections = markdown.split(/^---\s*$/m);

  let currentCategory = '';
  let currentType: RitualType = 'knowledge';

  // 从文件名推断类型
  if (markdown.includes('# 知识类')) currentType = 'knowledge';
  if (markdown.includes('# 创造类')) currentType = 'creation';
  if (markdown.includes('# 记录类')) currentType = 'record';
  if (markdown.includes('# 思考类')) currentType = 'thinking';

  for (const section of sections) {
    const trimmed = section.trim();
    if (!trimmed) continue;

    // 解析分类标题
    const categoryMatch = trimmed.match(/^##\s+(.+)$/m);
    if (categoryMatch) {
      currentCategory = categoryMatch[1].trim();
      continue;
    }

    // 解析仪式
    const ritualMatch = trimmed.match(/^###\s+(.+)$/m);
    if (ritualMatch) {
      const title = ritualMatch[1].trim();
      const meta: Record<string, string> = {};

      // 解析元数据
      const metaMatches = trimmed.matchAll(/^-\s+(\w+):\s*(.+)$/gm);
      for (const match of metaMatches) {
        meta[match[1]] = match[2].trim();
      }

      // 解析内容（### 标题后的内容）
      const contentMatch = trimmed.match(/^###\s+.+
+([\s\S]*?)$/m);
      const content = contentMatch ? contentMatch[1].trim() : '';

      const ritual: Ritual = {
        id: `${currentType}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: currentType,
        title,
        content,
        hint: meta.hint,
        duration: parseInt(meta.duration) || 60,
        category: meta.category || currentCategory,
        source: meta.source,
      };

      rituals.push(ritual);
    }
  }

  return rituals;
}

// 加载所有内置仪式
export function loadAllRituals(): Ritual[] {
  // 实际实现中从文件系统读取
  // 这里返回空数组，实际由构建时注入
  return [];
}
```

## 页面设计

### 首页 (app/index.tsx)

```tsx
// 首页：快速开始 + 时间/类型选择 + 推荐
// 设计：极简，打开即用，零决策成本

import { View, Text, ScrollView, Pressable } from 'react-native';
import { useCallback, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useRitualStore } from '../store/useRitualStore';
import { useFragmentStore } from '../store/useFragmentStore';
import { useStatsStore } from '../store/useStatsStore';
import { RitualType } from '../types';
import { COLORS, RITUAL_TYPE_CONFIG } from '../constants/rituals';

const DURATIONS = [30, 60, 120, 180];
const DURATION_LABELS = ['30秒', '1分钟', '2分钟', '3分钟'];

export default function HomeScreen() {
  const router = useRouter();
  const { rituals, lastRitualId, loadRituals, getRecommendedRitual } = useRitualStore();
  const { fragments, loadFragments } = useFragmentStore();
  const { stats, loadStats } = useStatsStore();

  const [selectedDuration, setSelectedDuration] = useState(60);
  const [selectedType, setSelectedType] = useState<RitualType | null>(null);

  useEffect(() => {
    loadRituals();
    loadFragments();
    loadStats();
  }, []);

  const recommendedRitual = useCallback(() => {
    return getRecommendedRitual(selectedType || undefined, selectedDuration);
  }, [selectedType, selectedDuration]);

  const lastRitual = rituals.find((r) => r.id === lastRitualId);
  const weeklyCount = stats.dailyStats
    .slice(0, 7)
    .reduce((sum, d) => sum + d.fragmentCount, 0);

  const handleStartRitual = (ritual: Ritual) => {
    useRitualStore.getState().setCurrentRitual(ritual);
    router.push(`/ritual/${ritual.id}`);
  };

  return (
    <ScrollView className="flex-1 bg-white">
      {/* Header */}
      <View className="px-6 pt-12 pb-6">
        <Text className="text-2xl font-medium text-gray-900">SPARK</Text>
        <Text className="text-sm text-gray-500 mt-1">碎片时间，知识火花</Text>
      </View>

      {/* Continue Last */}
      {lastRitual && (
        <View className="px-6 mb-6">
          <Pressable
            onPress={() => handleStartRitual(lastRitual)}
            className="bg-gray-50 rounded-2xl p-5 border border-gray-100"
          >
            <Text className="text-xs text-gray-400 mb-2">继续上次的仪式</Text>
            <Text className="text-lg font-medium text-gray-900">{lastRitual.title}</Text>
            <View className="flex-row items-center mt-2">
              <View
                className="px-2 py-0.5 rounded-full mr-2"
                style={{ backgroundColor: RITUAL_TYPE_CONFIG[lastRitual.type].lightColor }}
              >
                <Text className="text-xs" style={{ color: RITUAL_TYPE_CONFIG[lastRitual.type].color }}>
                  {RITUAL_TYPE_CONFIG[lastRitual.type].label}
                </Text>
              </View>
              <Text className="text-xs text-gray-400">{lastRitual.duration}秒</Text>
            </View>
          </Pressable>
        </View>
      )}

      {/* Duration Selection */}
      <View className="px-6 mb-6">
        <Text className="text-sm text-gray-500 mb-3">时间</Text>
        <View className="flex-row justify-between">
          {DURATIONS.map((duration, index) => (
            <Pressable
              key={duration}
              onPress={() => setSelectedDuration(duration)}
              className={`flex-1 mx-1 py-3 rounded-xl items-center ${
                selectedDuration === duration
                  ? 'bg-gray-900'
                  : 'bg-gray-50'
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  selectedDuration === duration ? 'text-white' : 'text-gray-600'
                }`}
              >
                {DURATION_LABELS[index]}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Type Selection */}
      <View className="px-6 mb-6">
        <Text className="text-sm text-gray-500 mb-3">类型</Text>
        <View className="flex-row flex-wrap">
          {(Object.keys(RITUAL_TYPE_CONFIG) as RitualType[]).map((type) => (
            <Pressable
              key={type}
              onPress={() => setSelectedType(selectedType === type ? null : type)}
              className={`mr-3 mb-3 px-4 py-2 rounded-full border ${
                selectedType === type
                  ? 'border-gray-900 bg-gray-900'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <Text
                className={`text-sm ${
                  selectedType === type ? 'text-white' : 'text-gray-600'
                }`}
              >
                {RITUAL_TYPE_CONFIG[type].icon} {RITUAL_TYPE_CONFIG[type].label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Recommended Ritual */}
      <View className="px-6 mb-6">
        <Text className="text-sm text-gray-500 mb-3">推荐</Text>
        {(() => {
          const ritual = recommendedRitual();
          if (!ritual) return null;
          return (
            <Pressable
              onPress={() => handleStartRitual(ritual)}
              className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm"
            >
              <View className="flex-row items-center justify-between mb-2">
                <View
                  className="px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: RITUAL_TYPE_CONFIG[ritual.type].lightColor }}
                >
                  <Text className="text-xs" style={{ color: RITUAL_TYPE_CONFIG[ritual.type].color }}>
                    {RITUAL_TYPE_CONFIG[ritual.type].label}
                  </Text>
                </View>
                <Text className="text-xs text-gray-400">{ritual.duration}秒</Text>
              </View>
              <Text className="text-lg font-medium text-gray-900">{ritual.title}</Text>
              {ritual.content && (
                <Text className="text-sm text-gray-500 mt-2" numberOfLines={2}>
                  {ritual.content}
                </Text>
              )}
            </Pressable>
          );
        })()}
      </View>

      {/* Weekly Stats */}
      <View className="px-6 pb-8">
        <Pressable
          onPress={() => router.push('/stats')}
          className="bg-gray-50 rounded-2xl p-4 flex-row items-center justify-between"
        >
          <View>
            <Text className="text-sm text-gray-500">本周已积累</Text>
            <Text className="text-2xl font-medium text-gray-900 mt-1">
              {weeklyCount} <Text className="text-sm text-gray-400">个碎片</Text>
            </Text>
          </View>
          <Text className="text-gray-400">→</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
```

### 仪式执行页 (app/ritual/[id].tsx)

```tsx
// 仪式执行页：展示仪式内容 + 倒计时 + 完成/跳过
// 设计：沉浸式，无干扰，大字体

import { View, Text, Pressable, TextInput, ScrollView } from 'react-native';
import { useEffect, useState, useRef } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useRitualStore } from '../../store/useRitualStore';
import { useFragmentStore } from '../../store/useFragmentStore';
import { useStatsStore } from '../../store/useStatsStore';
import { RitualType } from '../../types';
import { RITUAL_TYPE_CONFIG } from '../../constants/rituals';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';

export default function RitualScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { currentRitual } = useRitualStore();
  const { addFragment } = useFragmentStore();
  const { recordRitual } = useStatsStore();

  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [userInput, setUserInput] = useState('');
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const ritual = currentRitual;

  useEffect(() => {
    if (ritual) {
      setTimeLeft(ritual.duration);
      setIsRunning(true);
    }
  }, [ritual]);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, timeLeft]);

  if (!ritual) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text className="text-gray-500">仪式不存在</Text>
      </View>
    );
  }

  const handleComplete = () => {
    if (timerRef.current) clearInterval(timerRef.current);

    const fragment = {
      ritualId: ritual.id,
      type: ritual.type,
      title: ritual.title,
      content: ritual.content,
      userInput: userInput || undefined,
      scene: '碎片时间', // 可扩展为实际场景
      isFavorite: false,
    };

    addFragment(fragment);
    recordRitual(ritual.type, Math.floor((ritual.duration - timeLeft) / 60) + 1);

    router.push(`/complete/${ritual.id}`);
  };

  const handleSkip = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    router.back();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const isCreation = ritual.type === 'creation' || ritual.type === 'record';

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="px-6 pt-12 pb-4 flex-row items-center">
        <Pressable onPress={handleSkip} className="mr-4">
          <Text className="text-2xl text-gray-400">←</Text>
        </Pressable>
        <View
          className="px-3 py-1 rounded-full"
          style={{ backgroundColor: RITUAL_TYPE_CONFIG[ritual.type].lightColor }}
        >
          <Text className="text-sm" style={{ color: RITUAL_TYPE_CONFIG[ritual.type].color }}>
            {RITUAL_TYPE_CONFIG[ritual.type].icon} {RITUAL_TYPE_CONFIG[ritual.type].label}
          </Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-6">
        {/* Timer */}
        <View className="items-center py-8">
          <Text className="text-4xl font-light text-gray-300">{formatTime(timeLeft)}</Text>
        </View>

        {/* Content */}
        <View className="mb-8">
          <Text className="text-2xl font-medium text-gray-900 leading-relaxed">
            {ritual.title}
          </Text>
          {ritual.content && (
            <Text className="text-base text-gray-600 leading-relaxed mt-4">
              {ritual.content}
            </Text>
          )}
          {ritual.hint && (
            <Text className="text-sm text-gray-400 mt-4 italic">{ritual.hint}</Text>
          )}
        </View>

        {/* User Input (for creation/record types) */}
        {isCreation && (
          <View className="mb-8">
            <TextInput
              multiline
              placeholder="写下你的想法..."
              value={userInput}
              onChangeText={setUserInput}
              className="bg-gray-50 rounded-2xl p-4 text-base text-gray-900 min-h-[120]"
              textAlignVertical="top"
            />
          </View>
        )}
      </ScrollView>

      {/* Actions */}
      <View className="px-6 pb-8 pt-4">
        <Pressable
          onPress={handleComplete}
          className="bg-gray-900 rounded-2xl py-4 items-center"
        >
          <Text className="text-white text-lg font-medium">
            {isCreation ? '完成' : '记住了'}
          </Text>
        </Pressable>

        <Pressable onPress={handleSkip} className="mt-3 py-3 items-center">
          <Text className="text-gray-400">跳过</Text>
        </Pressable>
      </View>
    </View>
  );
}
```

### 完成页 (app/complete/[id].tsx)

```tsx
// 完成页：庆祝 + 知识碎片卡片 + 导航
// 设计：成就感，强化积累

import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useFragmentStore } from '../../store/useFragmentStore';
import { useStatsStore } from '../../store/useStatsStore';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useEffect } from 'react';

export default function CompleteScreen() {
  const router = useRouter();
  const { fragments } = useFragmentStore();
  const { stats } = useStatsStore();

  const latestFragment = fragments[0];
  const weeklyCount = stats.dailyStats
    .slice(0, 7)
    .reduce((sum, d) => sum + d.fragmentCount, 0);

  const scale = useSharedValue(0);

  useEffect(() => {
    scale.value = withSpring(1, { damping: 10, stiffness: 100 });
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  if (!latestFragment) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text className="text-gray-500">没有碎片</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white items-center justify-center px-6">
      {/* Celebration */}
      <Animated.View style={animatedStyle} className="items-center mb-8">
        <Text className="text-6xl mb-4">✓</Text>
        <Text className="text-xl font-medium text-gray-900">一个SPARK已留下</Text>
      </Animated.View>

      {/* Fragment Card */}
      <View className="w-full bg-gray-50 rounded-2xl p-5 mb-8">
        <View className="flex-row items-center mb-3">
          <Text className="text-xs text-gray-400">
            {new Date(latestFragment.createdAt).toLocaleTimeString('zh-CN', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
          <Text className="text-xs text-gray-300 mx-2">·</Text>
          <Text className="text-xs text-gray-400">碎片时间</Text>
        </View>

        <Text className="text-lg font-medium text-gray-900 mb-2">{latestFragment.title}</Text>
        <Text className="text-sm text-gray-600 leading-relaxed">{latestFragment.content}</Text>

        {latestFragment.userInput && (
          <View className="mt-3 pt-3 border-t border-gray-200">
            <Text className="text-sm text-gray-500 italic">"{latestFragment.userInput}"</Text>
          </View>
        )}
      </View>

      {/* Stats */}
      <Text className="text-sm text-gray-500 mb-8">
        已加入你的知识库 · 本周第 {weeklyCount} 个碎片
      </Text>

      {/* Actions */}
      <View className="w-full">
        <Pressable
          onPress={() => router.push('/')}
          className="bg-gray-900 rounded-2xl py-4 items-center"
        >
          <Text className="text-white text-lg font-medium">再做一个</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/library')}
          className="mt-3 py-3 items-center"
        >
          <Text className="text-gray-600">去知识库</Text>
        </Pressable>
      </View>
    </View>
  );
}
```

### 知识库页 (app/library/index.tsx)

```tsx
// 知识库页：碎片列表 + 分类筛选 + 搜索
// 设计：图书馆感，安静浏览

import { View, Text, Pressable, ScrollView, TextInput } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useFragmentStore } from '../../store/useFragmentStore';
import { Fragment, RitualType } from '../../types';
import { RITUAL_TYPE_CONFIG } from '../../constants/rituals';

export default function LibraryScreen() {
  const router = useRouter();
  const { fragments } = useFragmentStore();
  const [filter, setFilter] = useState<RitualType | 'all'>('all');
  const [search, setSearch] = useState('');

  const filtered = fragments.filter((f) => {
    if (filter !== 'all' && f.type !== filter) return false;
    if (search && !f.title.includes(search) && !f.content.includes(search)) return false;
    return true;
  });

  // 按主题分组统计
  const categories = fragments.reduce((acc, f) => {
    const cat = f.category || '其他';
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="px-6 pt-12 pb-4">
        <Text className="text-2xl font-medium text-gray-900">知识库</Text>
        <Text className="text-sm text-gray-500 mt-1">{fragments.length} 个碎片</Text>
      </View>

      {/* Search */}
      <View className="px-6 mb-4">
        <TextInput
          placeholder="搜索碎片..."
          value={search}
          onChangeText={setSearch}
          className="bg-gray-50 rounded-xl px-4 py-3 text-base text-gray-900"
        />
      </View>

      {/* Type Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-6 mb-4">
        <Pressable
          onPress={() => setFilter('all')}
          className={`px-4 py-2 rounded-full mr-2 ${
            filter === 'all' ? 'bg-gray-900' : 'bg-gray-100'
          }`}
        >
          <Text className={`text-sm ${filter === 'all' ? 'text-white' : 'text-gray-600'}`}>
            全部
          </Text>
        </Pressable>
        {(Object.keys(RITUAL_TYPE_CONFIG) as RitualType[]).map((type) => (
          <Pressable
            key={type}
            onPress={() => setFilter(type)}
            className={`px-4 py-2 rounded-full mr-2 ${
              filter === type ? 'bg-gray-900' : 'bg-gray-100'
            }`}
          >
            <Text className={`text-sm ${filter === type ? 'text-white' : 'text-gray-600'}`}>
              {RITUAL_TYPE_CONFIG[type].icon} {RITUAL_TYPE_CONFIG[type].label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Categories */}
      {!search && filter === 'all' && (
        <View className="px-6 mb-4">
          <Text className="text-sm text-gray-500 mb-3">按主题</Text>
          <View className="flex-row flex-wrap">
            {Object.entries(categories).map(([name, count]) => (
              <View key={name} className="bg-gray-50 rounded-xl px-3 py-2 mr-2 mb-2">
                <Text className="text-sm text-gray-700">
                  {name} <Text className="text-gray-400">{count}</Text>
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Fragment List */}
      <ScrollView className="flex-1 px-6">
        {filtered.map((fragment) => (
          <View
            key={fragment.id}
            className="bg-gray-50 rounded-2xl p-4 mb-3"
          >
            <View className="flex-row items-center justify-between mb-2">
              <View
                className="px-2 py-0.5 rounded-full"
                style={{ backgroundColor: RITUAL_TYPE_CONFIG[fragment.type].lightColor }}
              >
                <Text
                  className="text-xs"
                  style={{ color: RITUAL_TYPE_CONFIG[fragment.type].color }}
                >
                  {RITUAL_TYPE_CONFIG[fragment.type].label}
                </Text>
              </View>
              <Text className="text-xs text-gray-400">
                {new Date(fragment.createdAt).toLocaleDateString('zh-CN')}
              </Text>
            </View>

            <Text className="text-base font-medium text-gray-900 mb-1">{fragment.title}</Text>
            <Text className="text-sm text-gray-600" numberOfLines={2}>
              {fragment.content}
            </Text>

            {fragment.userInput && (
              <Text className="text-sm text-gray-500 mt-2 italic" numberOfLines={1}>
                "{fragment.userInput}"
              </Text>
            )}
          </View>
        ))}

        {filtered.length === 0 && (
          <View className="items-center py-12">
            <Text className="text-gray-400">还没有碎片，去做一个仪式吧</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
```

### 统计页 (app/stats/index.tsx)

```tsx
// 统计页：成长数据可视化
// 设计：简洁图表，成就感

import { View, Text, ScrollView, Pressable } from 'react-native';
import { useStatsStore } from '../../store/useStatsStore';
import { useFragmentStore } from '../../store/useFragmentStore';
import { RitualType } from '../../types';
import { RITUAL_TYPE_CONFIG } from '../../constants/rituals';

export default function StatsScreen() {
  const { stats } = useStatsStore();
  const { fragments } = useFragmentStore();

  const weeklyStats = stats.dailyStats.slice(0, 7);
  const weeklyCount = weeklyStats.reduce((sum, d) => sum + d.fragmentCount, 0);
  const weeklyDuration = weeklyStats.reduce((sum, d) => sum + d.duration, 0);

  // 类型分布
  const typeDistribution = fragments.reduce((acc, f) => {
    acc[f.type] = (acc[f.type] || 0) + 1;
    return acc;
  }, {} as Record<RitualType, number>);

  const totalType = Object.values(typeDistribution).reduce((a, b) => a + b, 0);

  return (
    <ScrollView className="flex-1 bg-white">
      {/* Header */}
      <View className="px-6 pt-12 pb-6">
        <Text className="text-2xl font-medium text-gray-900">统计</Text>
      </View>

      {/* Weekly Summary */}
      <View className="px-6 mb-6">
        <View className="bg-gray-50 rounded-2xl p-5">
          <Text className="text-sm text-gray-500 mb-4">本周</Text>
          <View className="flex-row">
            <View className="flex-1">
              <Text className="text-3xl font-medium text-gray-900">{weeklyCount}</Text>
              <Text className="text-sm text-gray-500">个碎片</Text>
            </View>
            <View className="flex-1">
              <Text className="text-3xl font-medium text-gray-900">{weeklyDuration}</Text>
              <Text className="text-sm text-gray-500">分钟</Text>
            </View>
            <View className="flex-1">
              <Text className="text-3xl font-medium text-gray-900">
                {(weeklyDuration / 7).toFixed(1)}
              </Text>
              <Text className="text-sm text-gray-500">分钟/天</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Streak */}
      <View className="px-6 mb-6">
        <View className="bg-gray-50 rounded-2xl p-5">
          <Text className="text-sm text-gray-500 mb-2">连续积累</Text>
          <View className="flex-row items-end">
            <Text className="text-4xl font-medium text-gray-900">{stats.currentStreak}</Text>
            <Text className="text-sm text-gray-500 mb-1 ml-1">天</Text>
          </View>
          {stats.currentStreak > 0 && (
            <Text className="text-sm text-gray-400 mt-2">
              最长连续 {stats.longestStreak} 天
            </Text>
          )}
        </View>
      </View>

      {/* Type Distribution */}
      <View className="px-6 mb-6">
        <Text className="text-sm text-gray-500 mb-3">类型分布</Text>
        <View className="bg-gray-50 rounded-2xl p-5">
          {(Object.keys(RITUAL_TYPE_CONFIG) as RitualType[]).map((type) => {
            const count = typeDistribution[type] || 0;
            const percentage = totalType > 0 ? (count / totalType) * 100 : 0;
            return (
              <View key={type} className="mb-3 last:mb-0">
                <View className="flex-row items-center justify-between mb-1">
                  <Text className="text-sm text-gray-700">
                    {RITUAL_TYPE_CONFIG[type].icon} {RITUAL_TYPE_CONFIG[type].label}
                  </Text>
                  <Text className="text-sm text-gray-500">{count}</Text>
                </View>
                <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <View
                    className="h-full rounded-full"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: RITUAL_TYPE_CONFIG[type].color,
                    }}
                  />
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Total Stats */}
      <View className="px-6 pb-8">
        <View className="bg-gray-50 rounded-2xl p-5">
          <Text className="text-sm text-gray-500 mb-4">总计</Text>
          <View className="flex-row">
            <View className="flex-1">
              <Text className="text-2xl font-medium text-gray-900">{stats.totalFragments}</Text>
              <Text className="text-sm text-gray-500">总碎片</Text>
            </View>
            <View className="flex-1">
              <Text className="text-2xl font-medium text-gray-900">{stats.totalDuration}</Text>
              <Text className="text-sm text-gray-500">总分钟</Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
```

## 常量配置

```typescript
// src/constants/rituals.ts

import { RitualType } from '../types';

export const RITUAL_TYPE_CONFIG: Record<RitualType, {
  label: string;
  icon: string;
  color: string;
  lightColor: string;
}> = {
  knowledge: {
    label: '知识',
    icon: '📚',
    color: '#4A90D9',
    lightColor: '#E8F0FE',
  },
  creation: {
    label: '创造',
    icon: '✨',
    color: '#E8913A',
    lightColor: '#FFF3E8',
  },
  record: {
    label: '记录',
    icon: '📝',
    color: '#5DBE8C',
    lightColor: '#E8F8F0',
  },
  thinking: {
    label: '思考',
    icon: '🤔',
    color: '#9B6DD1',
    lightColor: '#F3E8FF',
  },
};

export const COLORS = {
  primary: '#1A1A1A',
  secondary: '#666666',
  tertiary: '#999999',
  background: '#FFFFFF',
  surface: '#F5F5F5',
  border: '#E5E5E5',
};
```

## 工具函数

```typescript
// src/utils/storage.ts

import AsyncStorage from '@react-native-async-storage/async-storage';

export const storage = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      return null;
    }
  },

  setItem: async (key: string, value: string): Promise<void> => {
    try {
      await AsyncStorage.setItem(key, value);
    } catch {
      // Silent fail
    }
  },

  removeItem: async (key: string): Promise<void> => {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      // Silent fail
    }
  },
};
```

```typescript
// src/utils/export.ts

import { Fragment } from '../types';

export function exportToMarkdown(fragments: Fragment[]): string {
  const date = new Date().toISOString().split('T')[0];
  let markdown = `# 我的SPARK知识库\n\n`;
  markdown += `导出时间：${date}\n\n`;
  markdown += `共 ${fragments.length} 个碎片\n\n`;
  markdown += `---\n\n`;

  fragments.forEach((f, index) => {
    markdown += `## ${index + 1}. ${f.title}\n\n`;
    markdown += `- 类型：${f.type}\n`;
    markdown += `- 时间：${new Date(f.createdAt).toLocaleString('zh-CN')}\n`;
    markdown += `- 场景：${f.scene || '碎片时间'}\n\n`;
    markdown += `${f.content}\n\n`;
    if (f.userInput) {
      markdown += `> ${f.userInput}\n\n`;
    }
    markdown += `---\n\n`;
  });

  return markdown;
}

export function exportToJSON(fragments: Fragment[]): string {
  return JSON.stringify(fragments, null, 2);
}
```

## 导航配置

```tsx
// src/app/_layout.tsx

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#FFFFFF' },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="ritual/[id]" />
        <Stack.Screen name="complete/[id]" />
        <Stack.Screen name="library/index" />
        <Stack.Screen name="stats/index" />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}
```

```tsx
// 底部导航（可选，如果需要Tab导航）
// src/app/(tabs)/_layout.tsx

import { Tabs } from 'expo-router';
import { Text } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E5E5E5',
        },
        tabBarActiveTintColor: '#1A1A1A',
        tabBarInactiveTintColor: '#999999',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '开始',
          tabBarIcon: ({ color }) => <Text style={{ color }}>◉</Text>,
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          title: '知识库',
          tabBarIcon: ({ color }) => <Text style={{ color }}>▤</Text>,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: '统计',
          tabBarIcon: ({ color }) => <Text style={{ color }}>◈</Text>,
        }}
      />
    </Tabs>
  );
}
```

## 依赖清单

```json
{
  "dependencies": {
    "expo": "~51.0.0",
    "expo-router": "~3.5.0",
    "react": "18.2.0",
    "react-native": "0.74.0",
    "react-native-reanimated": "~3.10.0",
    "react-native-gesture-handler": "~2.16.0",
    "@react-native-async-storage/async-storage": "1.23.1",
    "zustand": "^4.5.0",
    "nativewind": "^4.0.0",
    "tailwindcss": "^3.4.0",
    "lucide-react-native": "^0.400.0",
    "react-native-safe-area-context": "4.10.0",
    "react-native-screens": "3.31.0"
  },
  "devDependencies": {
    "@types/react": "~18.2.0",
    "typescript": "~5.3.0"
  }
}
```

## 构建配置

```javascript
// tailwind.config.js

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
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
{
  "expo": {
    "name": "SPARK",
    "slug": "spark",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#FFFFFF"
    },
    "assetBundlePatterns": ["**/*"],
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.yourcompany.spark"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#FFFFFF"
      },
      "package": "com.yourcompany.spark"
    },
    "web": {
      "favicon": "./assets/favicon.png"
    },
    "plugins": [
      "expo-router"
    ]
  }
}
```

## 开发顺序

1. **Day 1-2**: 项目搭建 + 类型定义 + 状态管理 + 存储封装
2. **Day 3-4**: Markdown解析器 + 仪式数据 + 首页UI
3. **Day 5-6**: 仪式执行页 + 完成页 + 动画
4. **Day 7-8**: 知识库页 + 统计页
5. **Day 9-10**: 数据导出 + 细节优化 + 测试

## 设计原则检查清单

- [ ] 每个页面只有一个核心动作
- [ ] 大字体，高对比，易阅读
- [ ] 动画简洁，不干扰内容
- [ ] 离线优先，无需联网
- [ ] 数据可导出，用户拥有所有权
- [ ] 零社交，无分享按钮
- [ ] 完成即走，无挽留设计
