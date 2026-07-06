import { View, Text, ScrollView, Pressable } from 'react-native';
import { useStatsStore } from '../../store/useStatsStore';
import { useFragmentStore } from '../../store/useFragmentStore';
import { RitualType } from '../../types';
import { RITUAL_TYPE_CONFIG } from '../../constants/rituals';

export default function StatsScreen() {
  const { stats } = useStatsStore();
  const { fragments } = useFragmentStore();

  const weeklyStats = stats.dailyStats.slice(0, 7);
  const weeklyCount = weeklyStats.reduce((sum, d) => sum + d.fragmentCount, 0);
  const weeklyDuration = weeklyStats.reduce((sum, d) => sum + d.duration, 0);

  // 类型分布
  const typeDistribution = fragments.reduce((acc, f) => {
    acc[f.type] = (acc[f.type] || 0) + 1;
    return acc;
  }, {} as Record<RitualType, number>);

  const totalType = Object.values(typeDistribution).reduce((a, b) => a + b, 0);

  return (
    <ScrollView className="flex-1 bg-white">
      {/* Header */}
      <View className="px-6 pt-12 pb-6">
        <Text className="text-2xl font-medium text-gray-900">统计</Text>
      </View>

      {/* Weekly Summary */}
      <View className="px-6 mb-6">
        <View className="bg-gray-50 rounded-2xl p-5">
          <Text className="text-sm text-gray-500 mb-4">本周</Text>
          <View className="flex-row">
            <View className="flex-1">
              <Text className="text-3xl font-medium text-gray-900">{weeklyCount}</Text>
              <Text className="text-sm text-gray-500">个碎片</Text>
            </View>
            <View className="flex-1">
              <Text className="text-3xl font-medium text-gray-900">{weeklyDuration}</Text>
              <Text className="text-sm text-gray-500">分钟</Text>
            </View>
            <View className="flex-1">
              <Text className="text-3xl font-medium text-gray-900">
                {(weeklyDuration / 7).toFixed(1)}
              </Text>
              <Text className="text-sm text-gray-500">分钟/天</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Streak */}
      <View className="px-6 mb-6">
        <View className="bg-gray-50 rounded-2xl p-5">
          <Text className="text-sm text-gray-500 mb-2">连续积累</Text>
          <View className="flex-row items-end">
            <Text className="text-4xl font-medium text-gray-900">{stats.currentStreak}</Text>
            <Text className="text-sm text-gray-500 mb-1 ml-1">天</Text>
          </View>
          {stats.currentStreak > 0 && (
            <Text className="text-sm text-gray-400 mt-2">
              最长连续 {stats.longestStreak} 天
            </Text>
          )}
        </View>
      </View>

      {/* Type Distribution */}
      <View className="px-6 mb-6">
        <Text className="text-sm text-gray-500 mb-3">类型分布</Text>
        <View className="bg-gray-50 rounded-2xl p-5">
          {(Object.keys(RITUAL_TYPE_CONFIG) as RitualType[]).map((type) => {
            const count = typeDistribution[type] || 0;
            const percentage = totalType > 0 ? (count / totalType) * 100 : 0;
            return (
              <View key={type} className="mb-3 last:mb-0">
                <View className="flex-row items-center justify-between mb-1">
                  <Text className="text-sm text-gray-700">
                    {RITUAL_TYPE_CONFIG[type].icon} {RITUAL_TYPE_CONFIG[type].label}
                  </Text>
                  <Text className="text-sm text-gray-500">{count}</Text>
                </View>
                <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <View
                    className="h-full rounded-full"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: RITUAL_TYPE_CONFIG[type].color,
                    }}
                  />
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Total Stats */}
      <View className="px-6 pb-8">
        <View className="bg-gray-50 rounded-2xl p-5">
          <Text className="text-sm text-gray-500 mb-4">总计</Text>
          <View className="flex-row">
            <View className="flex-1">
              <Text className="text-2xl font-medium text-gray-900">{stats.totalFragments}</Text>
              <Text className="text-sm text-gray-500">总碎片</Text>
            </View>
            <View className="flex-1">
              <Text className="text-2xl font-medium text-gray-900">{stats.totalDuration}</Text>
              <Text className="text-sm text-gray-500">总分钟</Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
