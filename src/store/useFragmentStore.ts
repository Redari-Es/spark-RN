import { create } from 'zustand';
import { Fragment, RitualType } from '../types';
import { storage } from '../utils/storage';

interface FragmentState {
  fragments: Fragment[];
  isLoaded: boolean;
  loadFragments: () => Promise<void>;
  addFragment: (fragment: Omit<Fragment, 'id' | 'createdAt'>) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  deleteFragment: (id: string) => Promise<void>;
  getFragmentsByType: (type: RitualType) => Fragment[];
  getFragmentsByCategory: (category: string) => Fragment[];
  exportFragments: () => string;
}

const STORAGE_KEY = '@spark_fragments';

export const useFragmentStore = create<FragmentState>((set, get) => ({
  fragments: [],
  isLoaded: false,

  loadFragments: async () => {
    const data = await storage.getItem(STORAGE_KEY);
    if (data) {
      set({ fragments: JSON.parse(data), isLoaded: true });
    } else {
      set({ isLoaded: true });
    }
  },

  addFragment: async (fragment) => {
    const newFragment: Fragment = {
      ...fragment,
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };

    const updated = [newFragment, ...get().fragments];
    await storage.setItem(STORAGE_KEY, JSON.stringify(updated));
    set({ fragments: updated });
  },

  toggleFavorite: async (id) => {
    const updated = get().fragments.map((f) =>
      f.id === id ? { ...f, isFavorite: !f.isFavorite } : f
    );
    await storage.setItem(STORAGE_KEY, JSON.stringify(updated));
    set({ fragments: updated });
  },

  deleteFragment: async (id) => {
    const updated = get().fragments.filter((f) => f.id !== id);
    await storage.setItem(STORAGE_KEY, JSON.stringify(updated));
    set({ fragments: updated });
  },

  getFragmentsByType: (type) => {
    return get().fragments.filter((f) => f.type === type);
  },

  getFragmentsByCategory: (category) => {
    return get().fragments.filter((f) =>
      (f.category || '').includes(category)
    );
  },

  exportFragments: () => {
    return JSON.stringify(get().fragments, null, 2);
  },
}));
