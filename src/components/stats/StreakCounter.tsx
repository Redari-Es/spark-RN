import { View, Text } from 'react-native';

interface StreakCounterProps {
  currentStreak: number;
  longestStreak: number;
}

export function StreakCounter({ currentStreak, longestStreak }: StreakCounterProps) {
  return (
    <View className="bg-gray-50 rounded-2xl p-5">
      <Text className="text-sm text-gray-500 mb-2">连续积累</Text>
      <View className="flex-row items-end">
        <Text className="text-4xl font-medium text-gray-900">{currentStreak}</Text>
        <Text className="text-sm text-gray-500 mb-1 ml-1">天</Text>
      </View>
      {currentStreak > 0 && (
        <Text className="text-sm text-gray-400 mt-2">
          最长连续 {longestStreak} 天
        </Text>
      )}
    </View>
  );
}
