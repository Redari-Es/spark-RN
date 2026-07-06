import { View, Text, Pressable, ScrollView, TextInput } from 'react-native';
import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import Toast from 'react-native-toast-message';
import { useFragmentStore } from '../../src/store/useFragmentStore';
import { Fragment, RitualType } from '../../src/types';
import { RITUAL_TYPE_CONFIG } from '../../src/constants/rituals';
import { MOCK_FRAGMENTS } from '../../src/data/mock-data';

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
      <View className="px-6 pt-12 pb-4 items-center">
        <Text className="text-2xl font-bold text-gray-900">知识库</Text>
        <Text className="text-sm text-gray-400 mt-1">{allFragments.length} 个碎片 · {Object.keys(categories).length} 个主题</Text>
      </View>

      {/* Search */}
      <View className="px-6 mb-4">
        <View className="bg-gray-50 rounded-xl px-4 py-3 flex-row items-center">
          <Text className="text-gray-400 mr-2">🔍</Text>
          <TextInput
            placeholder="搜索碎片..."
            value={search}
            onChangeText={setSearch}
            className="flex-1 text-base text-gray-900"
          />
        </View>
      </View>

      {/* Type Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-6 mb-4">
        <Pressable
          onPress={() => setFilter('all')}
          className={`px-4 py-2 rounded-full mr-2 ${
            filter === 'all' ? 'bg-gray-900' : 'bg-gray-100'
          }`}
        >
          <Text className={`text-sm font-medium ${filter === 'all' ? 'text-white' : 'text-gray-600'}`}>
            全部 {allFragments.length}
          </Text>
        </Pressable>
        {(Object.keys(RITUAL_TYPE_CONFIG) as RitualType[]).map((type) => {
          const count = allFragments.filter((f) => f.type === type).length;
          return (
            <Pressable
              key={type}
              onPress={() => setFilter(type)}
              className={`px-4 py-2 rounded-full mr-2 ${
                filter === type ? 'bg-gray-900' : 'bg-gray-100'
              }`}
            >
              <Text className={`text-sm font-medium ${filter === type ? 'text-white' : 'text-gray-600'}`}>
                {RITUAL_TYPE_CONFIG[type].icon} {RITUAL_TYPE_CONFIG[type].label} {count}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Categories */}
      {!search && filter === 'all' && (
        <View className="px-6 mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-3">按主题</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {Object.entries(categories).map(([name, count]) => (
              <View key={name} className="bg-gray-50 rounded-xl px-4 py-2.5 mr-2 border border-gray-100">
                <Text className="text-sm text-gray-700 font-medium">
                  {name} <Text className="text-gray-400 font-normal">{count}</Text>
                </Text>
              </View>
            ))}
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
