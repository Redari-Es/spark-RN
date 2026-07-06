import { View, Text } from 'react-native';
import { DailyStats } from '../../types';

interface WeeklySummaryProps {
  dailyStats: DailyStats[];
}

export function WeeklySummary({ dailyStats }: WeeklySummaryProps) {
  const weeklyCount = dailyStats.reduce((sum, d) => sum + d.fragmentCount, 0);
  const weeklyDuration = dailyStats.reduce((sum, d) => sum + d.duration, 0);

  return (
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
  );
}
