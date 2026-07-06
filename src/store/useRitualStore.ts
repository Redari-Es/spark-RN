import { create } from 'zustand';
import { Ritual, RitualType } from '../types';
import { parseRitualMarkdown } from '../data/parser';
import {
  knowledgeMarkdown,
  creationMarkdown,
  recordMarkdown,
  thinkingMarkdown,
} from '../data/rituals-data';

interface RitualState {
  rituals: Ritual[];
  currentRitual: Ritual | null;
  lastRitualId: string | null;
  isLoaded: boolean;
  loadRituals: () => void;
  setCurrentRitual: (ritual: Ritual | null) => void;
  getRitualsByType: (type: RitualType) => Ritual[];
  getRecommendedRitual: (type?: RitualType, duration?: number) => Ritual | null;
}

// 合并所有内置仪式数据
const allMarkdown = [
  knowledgeMarkdown,
  creationMarkdown,
  recordMarkdown,
  thinkingMarkdown,
].join('\n\n---\n\n');

export const useRitualStore = create<RitualState>((set, get) => ({
  rituals: [],
  currentRitual: null,
  lastRitualId: null,
  isLoaded: false,

  loadRituals: () => {
    const defaultRituals = parseRitualMarkdown(allMarkdown);
    set({ rituals: defaultRituals, isLoaded: true });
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

    filtered = filtered.filter((r) => r.id !== lastRitualId);

    if (filtered.length === 0) {
      const fallback = type
        ? rituals.filter((r) => r.type === type)
        : rituals;
      if (fallback.length === 0) return null;
      return fallback[Math.floor(Math.random() * fallback.length)];
    }
    return filtered[Math.floor(Math.random() * filtered.length)];
  },
}));
