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
