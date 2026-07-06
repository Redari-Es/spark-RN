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
