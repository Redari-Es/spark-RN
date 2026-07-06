import { View, Text, Pressable, ScrollView, TextInput } from 'react-native';
import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import Toast from 'react-native-toast-message';
import { useFragmentStore } from '../../src/store/useFragmentStore';
import { Fragment, RitualType } from '../../src/types';
import { RITUAL_TYPE_CONFIG } from '../../src/constants/rituals';
import { MOCK_FRAGMENTS } from '../../src/data/mock-data';

const TYPE_FILTER_STYLES: Record<RitualType | 'all', { activeBg: string; activeText: string; inactiveBg: string; inactiveText: string; border: string }> = {
  all: {
    activeBg: '#1A1A1A',
    activeText: '#FFFFFF',
    inactiveBg: '#F5F5F5',
    inactiveText: '#666666',
    border: '#E5E5E5',
  },
  knowledge: {
    activeBg: '#4A90D9',
    activeText: '#FFFFFF',
    inactiveBg: '#E8F0FE',
    inactiveText: '#4A90D9',
    border: '#B8D4F7',
  },
  creation: {
    activeBg: '#E8913A',
    activeText: '#FFFFFF',
    inactiveBg: '#FFF3E8',
    inactiveText: '#E8913A',
    border: '#FFD8B3',
  },
  record: {
    activeBg: '#5DBE8C',
    activeText: '#FFFFFF',
    inactiveBg: '#E8F8F0',
    inactiveText: '#5DBE8C',
    border: '#B3E8CE',
  },
  thinking: {
    activeBg: '#9B6DD1',
    activeText: '#FFFFFF',
    inactiveBg: '#F3E8FF',
    inactiveText: '#9B6DD1',
    border: '#D8C2F0',
  },
};

const CATEGORY_COLORS = [
  { bg: '#E8F0FE', text: '#4A90D9', border: '#B8D4F7' },
  { bg: '#FFF3E8', text: '#E8913A', border: '#FFD8B3' },
  { bg: '#E8F8F0', text: '#5DBE8C', border: '#B3E8CE' },
  { bg: '#F3E8FF', text: '#9B6DD1', border: '#D8C2F0' },
  { bg: '#FFF0F0', text: '#D14A4A', border: '#F7B8B8' },
  { bg: '#F0F8FF', text: '#4A7AD1', border: '#B8D0F7' },
  { bg: '#FFF8E8', text: '#C99B2C', border: '#F0D88C' },
];

export default function LibraryScreen() {
  const router = useRouter();
  const { fragments, loadFragments } = useFragmentStore();
  const [filter, setFilter] = useState<RitualType | 'all'>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadFragments();
  }, []);

  const allFragments: Fragment[] = fragments.length > 0 ? fragments : MOCK_FRAGMENTS;

  const filtered = allFragments.filter((f) => {
    if (filter !== 'all' && f.type !== filter) return false;
    if (search && !f.title.includes(search) && !f.content.includes(search)) return false;
    return true;
  });

  const categories = allFragments.reduce((acc, f) => {
    const cat = f.category || '其他';
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const handleFavorite = (fragment: Fragment) => {
    useFragmentStore.getState().toggleFavorite(fragment.id);
    Toast.show({
      type: 'success',
      text1: fragment.isFavorite ? '已取消收藏' : '已收藏 ⭐',
      position: 'bottom',
      visibilityTime: 1200,
    });
  };

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="px-6 pt-16 pb-4 items-center">
        <Text className="text-2xl font-bold text-gray-900">知识库</Text>
        <Text className="text-sm text-gray-400 mt-1">{allFragments.length} 个碎片 · {Object.keys(categories).length} 个主题</Text>
      </View>

      {/* Search */}
      <View className="px-6 mb-4">
        <View className="bg-gray-50 rounded-xl px-4 py-3 flex-row items-center border border-gray-100">
          <Text className="text-gray-400 mr-2 text-base">🔍</Text>
          <TextInput
            placeholder="搜索碎片..."
            placeholderTextColor="#999999"
            value={search}
            onChangeText={setSearch}
            className="flex-1 text-base text-gray-900"
          />
        </View>
      </View>

      {/* Type Filter - 换行排列 */}
      <View className="px-6 mb-4">
        <View className="flex-row flex-wrap">
          {(['all', ...Object.keys(RITUAL_TYPE_CONFIG)] as (RitualType | 'all')[]).map((type) => {
            const count = type === 'all'
              ? allFragments.length
              : allFragments.filter((f) => f.type === type).length;
            const isActive = filter === type;
            const style = TYPE_FILTER_STYLES[type];
            const label = type === 'all'
              ? '全部'
              : `${RITUAL_TYPE_CONFIG[type as RitualType].icon} ${RITUAL_TYPE_CONFIG[type as RitualType].label}`;
            return (
              <Pressable
                key={type}
                onPress={() => setFilter(type)}
                className="px-3.5 py-1.5 rounded-full mr-2 mb-2 border"
                style={{
                  backgroundColor: isActive ? style.activeBg : style.inactiveBg,
                  borderColor: isActive ? style.activeBg : style.border,
                }}
              >
                <Text
                  className="text-sm font-medium"
                  style={{ color: isActive ? style.activeText : style.inactiveText }}
                >
                  {label} {count}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Categories */}
      {!search && filter === 'all' && (
        <View className="px-6 mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-3">按主题</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {Object.entries(categories).map(([name, count], index) => {
              const color = CATEGORY_COLORS[index % CATEGORY_COLORS.length];
              return (
                <View
                  key={name}
                  className="rounded-xl px-4 py-2.5 mr-2.5 border"
                  style={{ backgroundColor: color.bg, borderColor: color.border }}
                >
                  <Text className="text-sm font-medium" style={{ color: color.text }}>
                    {name} <Text className="font-normal opacity-70">{count}</Text>
                  </Text>
                </View>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Fragment List */}
      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        {filtered.map((fragment, index) => (
          <View
            key={fragment.id}
            className="bg-white rounded-2xl p-5 mb-4 border border-gray-100 shadow-sm"
          >
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center">
                <View
                  className="px-3 py-1 rounded-full flex-row items-center mr-2"
                  style={{ backgroundColor: RITUAL_TYPE_CONFIG[fragment.type].lightColor }}
                >
                  <Text className="text-sm mr-1">{RITUAL_TYPE_CONFIG[fragment.type].icon}</Text>
                  <Text
                    className="text-xs font-medium"
                    style={{ color: RITUAL_TYPE_CONFIG[fragment.type].color }}
                  >
                    {RITUAL_TYPE_CONFIG[fragment.type].label}
                  </Text>
                </View>
                {fragment.category && (
                  <Text className="text-xs text-gray-400">{fragment.category}</Text>
                )}
              </View>
              <Pressable onPress={() => handleFavorite(fragment)}>
                <Text className="text-lg">{fragment.isFavorite ? '⭐' : '☆'}</Text>
              </Pressable>
            </View>

            <Text className="text-base font-semibold text-gray-900 mb-2 leading-snug">
              {fragment.title}
            </Text>
            <Text className="text-sm text-gray-600 leading-relaxed" numberOfLines={3}>
              {fragment.content}
            </Text>

            {fragment.userInput && (
              <View className="mt-3 pt-3 border-t border-gray-100">
                <Text className="text-sm text-gray-500 italic leading-relaxed">
                  💭 "{fragment.userInput}"
                </Text>
              </View>
            )}

            <View className="flex-row items-center justify-between mt-3">
              <Text className="text-xs text-gray-400">
                {new Date(fragment.createdAt).toLocaleDateString('zh-CN', {
                  month: 'short',
                  day: 'numeric',
                })}
              </Text>
              <View className="bg-gray-50 px-2 py-1 rounded-md">
                <Text className="text-[10px] text-gray-400">#{index + 1}</Text>
              </View>
            </View>
          </View>
        ))}

        {filtered.length === 0 && (
          <View className="items-center py-16">
            <Text className="text-4xl mb-3">📭</Text>
            <Text className="text-gray-400">还没有碎片，去做一个仪式吧</Text>
          </View>
        )}

        <View className="h-6" />
      </ScrollView>
    </View>
  );
}
