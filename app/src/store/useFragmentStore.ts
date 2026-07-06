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
