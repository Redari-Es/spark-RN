import { View, Text, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import Toast from 'react-native-toast-message';
import { useRitualStore } from '../../src/store/useRitualStore';
import { useFragmentStore } from '../../src/store/useFragmentStore';
import { useStatsStore } from '../../src/store/useStatsStore';
import { Ritual, RitualType } from '../../src/types';
import { RITUAL_TYPE_CONFIG } from '../../src/constants/rituals';

const DURATIONS = [30, 60, 120, 180];
const DURATION_LABELS = ['30秒', '1分钟', '2分钟', '3分钟'];

export default function HomeScreen() {
  const router = useRouter();
  const { rituals, lastRitualId, isLoaded, loadRituals, getRecommendedRitual } = useRitualStore();
  const { loadFragments } = useFragmentStore();
  const { stats, loadStats } = useStatsStore();

  const [selectedDuration, setSelectedDuration] = useState(60);
  const [selectedType, setSelectedType] = useState<RitualType | null>(null);

  useEffect(() => {
    loadRituals();
    loadFragments();
    loadStats();
  }, []);

  const recommendedRitual = useMemo(() => {
    if (!isLoaded || rituals.length === 0) return null;
    return getRecommendedRitual(selectedType || undefined, selectedDuration);
  }, [isLoaded, rituals.length, selectedType, selectedDuration, getRecommendedRitual]);

  const lastRitual = rituals.find((r) => r.id === lastRitualId);
  const weeklyCount = stats.dailyStats
    .slice(0, 7)
    .reduce((sum, d) => sum + d.fragmentCount, 0);

  const handleStartRitual = (ritual: Ritual) => {
    useRitualStore.getState().setCurrentRitual(ritual);
    Toast.show({
      type: 'success',
      text1: '✨ 仪式开始',
      text2: ritual.title,
      position: 'top',
      visibilityTime: 1500,
    });
    router.push(`/ritual/${ritual.id}`);
  };

  const handleRandomRitual = () => {
    const ritual = getRecommendedRitual(selectedType || undefined, selectedDuration);
    if (ritual) {
      handleStartRitual(ritual);
    } else {
      Toast.show({
        type: 'error',
        text1: '暂无仪式',
        text2: '试试其他筛选条件',
        position: 'top',
      });
    }
  };

  if (!isLoaded) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#1A1A1A" />
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-white" showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View className="px-6 pt-14 pb-8 items-center">
        <Text className="text-4xl font-bold text-gray-900 tracking-tight text-center">SPARK</Text>
        <View className="h-1 w-8 bg-gray-900 rounded-full mt-3 mb-2" />
        <Text className="text-sm text-gray-400 text-center">碎片时间，知识火花</Text>
      </View>

      {/* Continue Last */}
      {lastRitual && (
        <View className="px-6 mb-6">
          <Pressable
            onPress={() => handleStartRitual(lastRitual)}
            className="bg-gray-50 rounded-2xl p-5 border border-gray-100 active:opacity-70"
          >
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-xs text-gray-400">继续上次的仪式</Text>
              <View
                className="px-2 py-0.5 rounded-full"
                style={{ backgroundColor: RITUAL_TYPE_CONFIG[lastRitual.type].lightColor }}
              >
                <Text className="text-xs" style={{ color: RITUAL_TYPE_CONFIG[lastRitual.type].color }}>
                  {RITUAL_TYPE_CONFIG[lastRitual.type].label}
                </Text>
              </View>
            </View>
            <Text className="text-lg font-semibold text-gray-900">{lastRitual.title}</Text>
            <View className="flex-row items-center mt-2">
              <Text className="text-xs text-gray-400">{lastRitual.duration}秒 · {lastRitual.category || '未分类'}</Text>
            </View>
          </Pressable>
        </View>
      )}

      {/* Duration Selection */}
      <View className="px-6 mb-6">
        <Text className="text-sm font-medium text-gray-700 mb-3">选择时间</Text>
        <View className="flex-row justify-between">
          {DURATIONS.map((duration, index) => (
            <Pressable
              key={duration}
              onPress={() => setSelectedDuration(duration)}
              className={`flex-1 mx-1 py-3 rounded-xl items-center ${
                selectedDuration === duration
                  ? 'bg-gray-900 shadow-sm'
                  : 'bg-gray-50'
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  selectedDuration === duration ? 'text-white' : 'text-gray-600'
                }`}
              >
                {DURATION_LABELS[index]}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Type Selection */}
      <View className="px-6 mb-6">
        <Text className="text-sm font-medium text-gray-700 mb-3">选择类型</Text>
        <View className="flex-row flex-wrap">
          {(Object.keys(RITUAL_TYPE_CONFIG) as RitualType[]).map((type) => (
            <Pressable
              key={type}
              onPress={() => setSelectedType(selectedType === type ? null : type)}
              className={`mr-3 mb-3 px-4 py-2.5 rounded-full border ${
                selectedType === type
                  ? 'border-gray-900 bg-gray-900'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  selectedType === type ? 'text-white' : 'text-gray-600'
                }`}
              >
                {RITUAL_TYPE_CONFIG[type].icon} {RITUAL_TYPE_CONFIG[type].label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Recommended Ritual Card */}
      <View className="px-6 mb-6">
        <Text className="text-sm font-medium text-gray-700 mb-3">今日推荐</Text>
        {recommendedRitual && (
          <Pressable
            onPress={() => handleStartRitual(recommendedRitual)}
            className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm active:opacity-70"
          >
            <View className="flex-row items-center justify-between mb-3">
              <View
                className="px-3 py-1 rounded-full flex-row items-center"
                style={{ backgroundColor: RITUAL_TYPE_CONFIG[recommendedRitual.type].lightColor }}
              >
                <Text className="text-sm mr-1">{RITUAL_TYPE_CONFIG[recommendedRitual.type].icon}</Text>
                <Text className="text-xs font-medium" style={{ color: RITUAL_TYPE_CONFIG[recommendedRitual.type].color }}>
                  {RITUAL_TYPE_CONFIG[recommendedRitual.type].label}
                </Text>
              </View>
              <View className="bg-gray-100 px-2.5 py-1 rounded-full">
                <Text className="text-xs text-gray-500 font-medium">{recommendedRitual.duration}秒</Text>
              </View>
            </View>
            <Text className="text-xl font-semibold text-gray-900 leading-snug">{recommendedRitual.title}</Text>
            {recommendedRitual.content && (
              <Text className="text-sm text-gray-500 mt-2 leading-relaxed" numberOfLines={3}>
                {recommendedRitual.content}
              </Text>
            )}
          </Pressable>
        )}
        {!recommendedRitual && (
          <View className="bg-gray-50 rounded-2xl p-8 items-center">
            <Text className="text-2xl mb-2">🎯</Text>
            <Text className="text-sm text-gray-400">暂无匹配的仪式</Text>
          </View>
        )}
      </View>

      {/* Quick Start Button */}
      <View className="px-6 mb-8">
        <Pressable
          onPress={handleRandomRitual}
          className="bg-gray-900 rounded-2xl py-4 items-center active:opacity-80 shadow-sm"
        >
          <Text className="text-white text-lg font-semibold">🎲 随机开始一个仪式</Text>
        </Pressable>
      </View>

      {/* Weekly Stats Summary */}
      <View className="px-6 pb-8">
        <View className="bg-gray-50 rounded-2xl p-5 flex-row items-center justify-between">
          <View className="items-center flex-1">
            <Text className="text-2xl font-bold text-gray-900">{weeklyCount}</Text>
            <Text className="text-xs text-gray-400 mt-1">本周碎片</Text>
          </View>
          <View className="w-px h-10 bg-gray-200" />
          <View className="items-center flex-1">
            <Text className="text-2xl font-bold text-gray-900">{stats.totalFragments}</Text>
            <Text className="text-xs text-gray-400 mt-1">总积累</Text>
          </View>
          <View className="w-px h-10 bg-gray-200" />
          <View className="items-center flex-1">
            <Text className="text-2xl font-bold text-gray-900">{stats.currentStreak}</Text>
            <Text className="text-xs text-gray-400 mt-1">连续天数</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
