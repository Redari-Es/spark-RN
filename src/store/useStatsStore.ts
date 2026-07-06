import { create } from 'zustand';
import { DailyStats, UserStats, RitualType } from '../types';
import { storage } from '../utils/storage';

interface StatsState {
  stats: UserStats;
  isLoaded: boolean;
  loadStats: () => Promise<void>;
  recordRitual: (type: RitualType, duration: number) => Promise<void>;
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
  isLoaded: false,

  loadStats: async () => {
    const data = await storage.getItem(STORAGE_KEY);
    if (data) {
      set({ stats: JSON.parse(data), isLoaded: true });
    } else {
      set({ isLoaded: true });
    }
  },

  recordRitual: async (type, duration) => {
    const state = get();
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

    await storage.setItem(STORAGE_KEY, JSON.stringify(updated));
    set({ stats: updated });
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
    const { dailyStats } = get().stats;
    const distribution: Record<RitualType, number> = {
      knowledge: 0,
      creation: 0,
      record: 0,
      thinking: 0,
    };

    dailyStats.forEach((day) => {
      (Object.keys(day.byType) as RitualType[]).forEach((type) => {
        distribution[type] = (distribution[type] || 0) + (day.byType[type] || 0);
      });
    });

    return distribution;
  },
}));
