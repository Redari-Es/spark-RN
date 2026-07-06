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
    // 加载内置仪式数据 — 实际项目中将各md文件内容拼接
    const defaultMarkdown = '';
    const defaultRituals = parseRitualMarkdown(defaultMarkdown);
    set({ rituals: defaultRituals });
  },

  loadRitualFromMarkdown: (markdown: string) => {
    const newRituals = parseRitualMarkdown(markdown);
    set((state) => ({
      rituals: [...state.rituals, ...newRituals],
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
