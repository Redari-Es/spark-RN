import { View, Text, ScrollView } from 'react-native';
import { useEffect } from 'react';
import { useStatsStore } from '../../src/store/useStatsStore';
import { useFragmentStore } from '../../src/store/useFragmentStore';
import { RitualType } from '../../src/types';
import { RITUAL_TYPE_CONFIG } from '../../src/constants/rituals';
import { MOCK_DAILY_STATS } from '../../src/data/mock-data';

export default function StatsScreen() {
  const { stats, loadStats } = useStatsStore();
  const { fragments, loadFragments } = useFragmentStore();

  useEffect(() => {
    loadStats();
    loadFragments();
  }, []);

  // 合并 mock 数据
  const displayStats = stats.dailyStats.length > 0 ? stats : {
    ...stats,
    dailyStats: MOCK_DAILY_STATS,
    totalFragments: 12,
    totalDuration: 22,
    currentStreak: 7,
    longestStreak: 14,
  };

  const displayFragments = fragments.length > 0 ? fragments : [];

  const weeklyStats = displayStats.dailyStats.slice(0, 7);
  const weeklyCount = weeklyStats.reduce((sum, d) => sum + d.fragmentCount, 0);
  const weeklyDuration = weeklyStats.reduce((sum, d) => sum + d.duration, 0);

  // 类型分布
  const typeDistribution = displayFragments.length > 0
    ? displayFragments.reduce((acc, f) => {
        acc[f.type] = (acc[f.type] || 0) + 1;
        return acc;
      }, {} as Record<RitualType, number>)
    : { knowledge: 4, creation: 2, record: 2, thinking: 2 } as Record<RitualType, number>;

  const totalType = Object.values(typeDistribution).reduce((a, b) => a + b, 0);

  // 最近10天数据用于趋势展示
  const recentStats = displayStats.dailyStats.slice(0, 10);
  const maxCount = Math.max(...recentStats.map((d) => d.fragmentCount), 1);

  return (
    <ScrollView className="flex-1 bg-white" showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View className="px-6 pt-12 pb-6 items-center">
        <Text className="text-2xl font-bold text-gray-900">统计</Text>
        <Text className="text-sm text-gray-400 mt-1">你的知识积累轨迹</Text>
      </View>

      {/* Weekly Summary */}
      <View className="px-6 mb-6">
        <View className="bg-gray-50 rounded-2xl p-5">
          <Text className="text-sm font-medium text-gray-700 mb-4">本周概览</Text>
          <View className="flex-row">
            <View className="flex-1 items-center">
              <Text className="text-3xl font-bold text-gray-900">{weeklyCount}</Text>
              <Text className="text-xs text-gray-400 mt-1">个碎片</Text>
            </View>
            <View className="w-px bg-gray-200" />
            <View className="flex-1 items-center">
              <Text className="text-3xl font-bold text-gray-900">{weeklyDuration}</Text>
              <Text className="text-xs text-gray-400 mt-1">分钟</Text>
            </View>
            <View className="w-px bg-gray-200" />
            <View className="flex-1 items-center">
              <Text className="text-3xl font-bold text-gray-900">
                {(weeklyDuration / 7).toFixed(1)}
              </Text>
              <Text className="text-xs text-gray-400 mt-1">分钟/天</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Streak */}
      <View className="px-6 mb-6">
        <View className="bg-gray-50 rounded-2xl p-5">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-1">连续积累</Text>
              <View className="flex-row items-end">
                <Text className="text-5xl font-bold text-gray-900">{displayStats.currentStreak}</Text>
                <Text className="text-base text-gray-500 mb-1.5 ml-1">天</Text>
              </View>
              {displayStats.currentStreak > 0 && (
                <Text className="text-sm text-gray-400 mt-1">
                  最长连续 {displayStats.longestStreak} 天 🔥
                </Text>
              )}
            </View>
            <View className="items-center justify-center w-16 h-16 bg-gray-900 rounded-2xl">
              <Text className="text-2xl">🔥</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Daily Trend */}
      <View className="px-6 mb-6">
        <Text className="text-sm font-medium text-gray-700 mb-3">近10天趋势</Text>
        <View className="bg-gray-50 rounded-2xl p-5">
          <View className="flex-row items-end justify-between h-32">
            {recentStats.map((day, index) => {
              const height = day.fragmentCount > 0
                ? Math.max((day.fragmentCount / maxCount) * 100, 15)
                : 4;
              return (
                <View key={day.date} className="flex-1 items-center">
                  <View
                    className="w-5 rounded-t-lg"
                    style={{
                      height: `${height}%`,
                      backgroundColor: day.fragmentCount > 0 ? '#1A1A1A' : '#E5E5E5',
                      opacity: 1 - index * 0.06,
                    }}
                  />
                  <Text className="text-[9px] text-gray-400 mt-1.5">
                    {new Date(day.date).getDate()}日
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* Type Distribution */}
      <View className="px-6 mb-6">
        <Text className="text-sm font-medium text-gray-700 mb-3">类型分布</Text>
        <View className="bg-gray-50 rounded-2xl p-5">
          {(Object.keys(RITUAL_TYPE_CONFIG) as RitualType[]).map((type) => {
            const count = typeDistribution[type] || 0;
            const percentage = totalType > 0 ? (count / totalType) * 100 : 0;
            return (
              <View key={type} className="mb-4 last:mb-0">
                <View className="flex-row items-center justify-between mb-2">
                  <View className="flex-row items-center">
                    <Text className="text-base mr-2">{RITUAL_TYPE_CONFIG[type].icon}</Text>
                    <Text className="text-sm font-medium text-gray-700">
                      {RITUAL_TYPE_CONFIG[type].label}
                    </Text>
                  </View>
                  <Text className="text-sm font-bold text-gray-900">{count}</Text>
                </View>
                <View className="h-2.5 bg-gray-200 rounded-full overflow-hidden">
                  <View
                    className="h-full rounded-full"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: RITUAL_TYPE_CONFIG[type].color,
                    }}
                  />
                </View>
                <Text className="text-xs text-gray-400 mt-1">{percentage.toFixed(0)}%</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Total Stats */}
      <View className="px-6 pb-8">
        <View className="bg-gray-900 rounded-2xl p-5">
          <Text className="text-sm font-medium text-gray-300 mb-4">总计</Text>
          <View className="flex-row">
            <View className="flex-1 items-center">
              <Text className="text-3xl font-bold text-white">{displayStats.totalFragments}</Text>
              <Text className="text-xs text-gray-400 mt-1">总碎片</Text>
            </View>
            <View className="w-px bg-gray-700" />
            <View className="flex-1 items-center">
              <Text className="text-3xl font-bold text-white">{displayStats.totalDuration}</Text>
              <Text className="text-xs text-gray-400 mt-1">总分钟</Text>
            </View>
            <View className="w-px bg-gray-700" />
            <View className="flex-1 items-center">
              <Text className="text-3xl font-bold text-white">{displayStats.dailyStats.length}</Text>
              <Text className="text-xs text-gray-400 mt-1">活跃天数</Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
