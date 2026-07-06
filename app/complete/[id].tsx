import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import Toast from 'react-native-toast-message';
import { useFragmentStore } from '../../src/store/useFragmentStore';
import { useStatsStore } from '../../src/store/useStatsStore';
import { RITUAL_TYPE_CONFIG } from '../../src/constants/rituals';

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
      <View className="flex-1 items-center justify-center bg-white px-6">
        <Text className="text-4xl mb-4">📭</Text>
        <Text className="text-gray-500 mb-6">没有碎片</Text>
        <Pressable
          onPress={() => router.push('/')}
          className="px-8 py-3 bg-gray-900 rounded-2xl"
        >
          <Text className="text-white font-medium">返回首页</Text>
        </Pressable>
      </View>
    );
  }

  const handleAnother = () => {
    Toast.show({
      type: 'success',
      text1: '加油！继续积累 ✨',
      position: 'bottom',
      visibilityTime: 1200,
    });
    router.push('/');
  };

  return (
    <View className="flex-1 bg-white items-center justify-center px-6 pt-16">
      {/* Celebration */}
      <View className="items-center mb-6">
        <View className="w-20 h-20 bg-gray-900 rounded-full items-center justify-center mb-4">
          <Text className="text-3xl">✓</Text>
        </View>
        <Text className="text-2xl font-bold text-gray-900">一个SPARK已留下</Text>
        <Text className="text-sm text-gray-400 mt-1">你的知识库又丰富了一点</Text>
      </View>

      {/* Fragment Card */}
      <View className="w-full bg-gray-50 rounded-2xl p-6 mb-6 border border-gray-100">
        <View className="flex-row items-center justify-between mb-4">
          <View
            className="px-3 py-1 rounded-full flex-row items-center"
            style={{ backgroundColor: RITUAL_TYPE_CONFIG[latestFragment.type].lightColor }}
          >
            <Text className="text-sm mr-1">{RITUAL_TYPE_CONFIG[latestFragment.type].icon}</Text>
            <Text
              className="text-xs font-medium"
              style={{ color: RITUAL_TYPE_CONFIG[latestFragment.type].color }}
            >
              {RITUAL_TYPE_CONFIG[latestFragment.type].label}
            </Text>
          </View>
          <Text className="text-xs text-gray-400">
            {new Date(latestFragment.createdAt).toLocaleTimeString('zh-CN', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>

        <Text className="text-lg font-bold text-gray-900 mb-3 text-center leading-snug">
          {latestFragment.title}
        </Text>
        <Text className="text-sm text-gray-600 leading-relaxed text-center">
          {latestFragment.content}
        </Text>

        {latestFragment.userInput && (
          <View className="mt-4 pt-4 border-t border-gray-200">
            <Text className="text-sm text-gray-500 italic text-center leading-relaxed">
              💭 "{latestFragment.userInput}"
            </Text>
          </View>
        )}
      </View>

      {/* Stats */}
      <View className="flex-row items-center mb-8">
        <View className="bg-gray-50 rounded-xl px-4 py-2 mr-2">
          <Text className="text-xs text-gray-500">
            本周第 <Text className="font-bold text-gray-900">{weeklyCount}</Text> 个碎片
          </Text>
        </View>
        <View className="bg-gray-50 rounded-xl px-4 py-2">
          <Text className="text-xs text-gray-500">
            已加入知识库 ⭐
          </Text>
        </View>
      </View>

      {/* Actions */}
      <View className="w-full">
        <Pressable
          onPress={handleAnother}
          className="bg-gray-900 rounded-2xl py-4 items-center active:opacity-80 shadow-sm"
        >
          <Text className="text-white text-lg font-semibold">🎲 再做一个</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/library')}
          className="mt-3 py-3 items-center"
        >
          <Text className="text-gray-600 font-medium">📚 去知识库看看</Text>
        </Pressable>
      </View>
    </View>
  );
}
