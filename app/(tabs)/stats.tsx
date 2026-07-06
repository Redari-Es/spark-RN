import { View, Text, ScrollView } from 'react-native';
import { useEffect } from 'react';
import { useStatsStore } from '../../src/store/useStatsStore';
import { useFragmentStore } from '../../src/store/useFragmentStore';
import { RitualType } from '../../src/types';
import { RITUAL_TYPE_CONFIG } from '../../src/constants/rituals';
import { MOCK_DAILY_STATS } from '../../src/data/mock-data';

// 生成近30天日期数组，用于热力图
function getLastNDays(n: number): { date: string; label: string }[] {
  const days: { date: string; label: string }[] = [];
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({
      date: d.toISOString().split('T')[0],
      label: weekDays[d.getDay()],
    });
  }
  return days;
}

// 根据碎片数量计算热力图颜色深度
function getHeatColor(count: number, type?: RitualType): string {
  if (count === 0) return '#F0F0F0';
  if (count === 1) return type ? `${RITUAL_TYPE_CONFIG[type].color}22` : '#D4E6F1';
  if (count === 2) return type ? `${RITUAL_TYPE_CONFIG[type].color}44` : '#A9CCE3';
  if (count <= 4) return type ? `${RITUAL_TYPE_CONFIG[type].color}77` : '#7FB3D5';
  return type ? `${RITUAL_TYPE_CONFIG[type].color}AA` : '#5499C7';
}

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

  // 近7天数据用于趋势展示
  const recentStats = displayStats.dailyStats.slice(0, 7).reverse();
  const maxCount = Math.max(...recentStats.map((d) => d.fragmentCount), 1);

  // 近30天数据用于热力图
  const last30Days = getLastNDays(30);
  const statsMap = new Map(displayStats.dailyStats.map((d) => [d.date, d]));

  // 将30天分为4周
  const weeks: { date: string; label: string }[][] = [];
  for (let i = 0; i < last30Days.length; i += 7) {
    weeks.push(last30Days.slice(i, i + 7));
  }

  // 计算有数据的天数
  const activeDays = displayStats.dailyStats.filter((d) => d.fragmentCount > 0).length;

  return (
    <ScrollView className="flex-1 bg-white" showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View className="px-6 pt-16 pb-6 items-center">
        <Text className="text-2xl font-bold text-gray-900">统计</Text>
        <Text className="text-sm text-gray-400 mt-1">你的知识积累轨迹</Text>
      </View>

      {/* Weekly Summary */}
      <View className="px-6 mb-6">
        <View className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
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
        <View className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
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

      {/* Heatmap - 30天活跃度 */}
      <View className="px-6 mb-6">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-sm font-medium text-gray-700">近30天活跃度</Text>
          <Text className="text-xs text-gray-400">{activeDays} 天有记录</Text>
        </View>
        <View className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
          {/* 星期标签 */}
          <View className="flex-row mb-2">
            <View className="w-6" />
            {['一', '二', '三', '四', '五', '六', '日'].map((day) => (
              <View key={day} className="flex-1 items-center">
                <Text className="text-[10px] text-gray-400">{day}</Text>
              </View>
            ))}
          </View>
          {/* 热力图网格 */}
          {weeks.map((week, weekIndex) => (
            <View key={weekIndex} className="flex-row mb-1.5">
              <View className="w-6 justify-center">
                <Text className="text-[9px] text-gray-400">
                  {new Date(week[0].date).getMonth() + 1}月
                </Text>
              </View>
              {week.map((day) => {
                const dayStats = statsMap.get(day.date);
                const count = dayStats?.fragmentCount || 0;
                return (
                  <View key={day.date} className="flex-1 items-center">
                    <View
                      className="w-7 h-7 rounded-md"
                      style={{ backgroundColor: getHeatColor(count) }}
                    />
                  </View>
                );
              })}
            </View>
          ))}
          {/* 图例 */}
          <View className="flex-row items-center justify-end mt-3">
            <Text className="text-[10px] text-gray-400 mr-2">少</Text>
            {[0, 1, 2, 4, 6].map((c) => (
              <View
                key={c}
                className="w-4 h-4 rounded-sm mr-1"
                style={{ backgroundColor: getHeatColor(c) }}
              />
            ))}
            <Text className="text-[10px] text-gray-400 ml-1">多</Text>
          </View>
        </View>
      </View>

      {/* Daily Trend - 近7天柱状图 */}
      <View className="px-6 mb-6">
        <Text className="text-sm font-medium text-gray-700 mb-3">近7天趋势</Text>
        <View className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
          <View className="flex-row items-end justify-between h-36">
            {recentStats.map((day) => {
              const height = day.fragmentCount > 0
                ? Math.max((day.fragmentCount / maxCount) * 100, 12)
                : 4;
              return (
                <View key={day.date} className="flex-1 items-center">
                  <View className="items-center mb-1">
                    {day.fragmentCount > 0 && (
                      <Text className="text-[10px] font-bold text-gray-700">
                        {day.fragmentCount}
                      </Text>
                    )}
                  </View>
                  <View
                    className="w-6 rounded-t-lg"
                    style={{
                      height: `${height}%`,
                      backgroundColor: day.fragmentCount > 0 ? '#1A1A1A' : '#E5E5E5',
                      minHeight: day.fragmentCount > 0 ? 24 : 4,
                    }}
                  />
                  <Text className="text-[9px] text-gray-400 mt-1.5">
                    {new Date(day.date).getMonth() + 1}/{new Date(day.date).getDate()}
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
        <View className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
          {(Object.keys(RITUAL_TYPE_CONFIG) as RitualType[]).map((type) => {
            const count = typeDistribution[type] || 0;
            const percentage = totalType > 0 ? (count / totalType) * 100 : 0;
            const config = RITUAL_TYPE_CONFIG[type];
            return (
              <View key={type} className="mb-4 last:mb-0">
                <View className="flex-row items-center justify-between mb-2">
                  <View className="flex-row items-center">
                    <View
                      className="w-8 h-8 rounded-lg items-center justify-center mr-2.5"
                      style={{ backgroundColor: config.lightColor }}
                    >
                      <Text className="text-base">{config.icon}</Text>
                    </View>
                    <View>
                      <Text className="text-sm font-medium text-gray-700">
                        {config.label}
                      </Text>
                      <Text className="text-[10px] text-gray-400">
                        {percentage.toFixed(0)}%
                      </Text>
                    </View>
                  </View>
                  <Text className="text-lg font-bold text-gray-900">{count}</Text>
                </View>
                <View className="h-2.5 bg-gray-200 rounded-full overflow-hidden">
                  <View
                    className="h-full rounded-full"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: config.color,
                    }}
                  />
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Total Stats - 统一浅色背景 */}
      <View className="px-6 pb-8">
        <View className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
          <Text className="text-sm font-medium text-gray-700 mb-4">总计</Text>
          <View className="flex-row">
            <View className="flex-1 items-center">
              <Text className="text-3xl font-bold text-gray-900">{displayStats.totalFragments}</Text>
              <Text className="text-xs text-gray-400 mt-1">总碎片</Text>
            </View>
            <View className="w-px bg-gray-200" />
            <View className="flex-1 items-center">
              <Text className="text-3xl font-bold text-gray-900">{displayStats.totalDuration}</Text>
              <Text className="text-xs text-gray-400 mt-1">总分钟</Text>
            </View>
            <View className="w-px bg-gray-200" />
            <View className="flex-1 items-center">
              <Text className="text-3xl font-bold text-gray-900">{displayStats.dailyStats.length}</Text>
              <Text className="text-xs text-gray-400 mt-1">活跃天数</Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
