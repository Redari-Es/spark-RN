import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useFragmentStore } from '../../store/useFragmentStore';
import { useStatsStore } from '../../store/useStatsStore';
import { useEffect } from 'react';

export default function CompleteScreen() {
  const router = useRouter();
  const { fragments } = useFragmentStore();
  const { stats } = useStatsStore();

  const latestFragment = fragments[0];
  const weeklyCount = stats.dailyStats
    .slice(0, 7)
    .reduce((sum, d) => sum + d.fragmentCount, 0);

  if (!latestFragment) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text className="text-gray-500">没有碎片</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white items-center justify-center px-6">
      {/* Celebration */}
      <View className="items-center mb-8">
        <Text className="text-6xl mb-4">✓</Text>
        <Text className="text-xl font-medium text-gray-900">一个SPARK已留下</Text>
      </View>

      {/* Fragment Card */}
      <View className="w-full bg-gray-50 rounded-2xl p-5 mb-8">
        <View className="flex-row items-center mb-3">
          <Text className="text-xs text-gray-400">
            {new Date(latestFragment.createdAt).toLocaleTimeString('zh-CN', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
          <Text className="text-xs text-gray-300 mx-2">·</Text>
          <Text className="text-xs text-gray-400">碎片时间</Text>
        </View>

        <Text className="text-lg font-medium text-gray-900 mb-2">{latestFragment.title}</Text>
        <Text className="text-sm text-gray-600 leading-relaxed">{latestFragment.content}</Text>

        {latestFragment.userInput && (
          <View className="mt-3 pt-3 border-t border-gray-200">
            <Text className="text-sm text-gray-500 italic">"{latestFragment.userInput}"</Text>
          </View>
        )}
      </View>

      {/* Stats */}
      <Text className="text-sm text-gray-500 mb-8">
        已加入你的知识库 · 本周第 {weeklyCount} 个碎片
      </Text>

      {/* Actions */}
      <View className="w-full">
        <Pressable
          onPress={() => router.push('/')}
          className="bg-gray-900 rounded-2xl py-4 items-center"
        >
          <Text className="text-white text-lg font-medium">再做一个</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/library')}
          className="mt-3 py-3 items-center"
        >
          <Text className="text-gray-600">去知识库</Text>
        </Pressable>
      </View>
    </View>
  );
}
