import { View, Text, ScrollView, Pressable } from 'react-native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { useRitualStore } from '../store/useRitualStore';
import { useFragmentStore } from '../store/useFragmentStore';
import { useStatsStore } from '../store/useStatsStore';
import { Ritual, RitualType } from '../types';
import { RITUAL_TYPE_CONFIG } from '../constants/rituals';

const DURATIONS = [30, 60, 120, 180];
const DURATION_LABELS = ['30秒', '1分钟', '2分钟', '3分钟'];

export default function HomeScreen() {
  const router = useRouter();
  const { rituals, lastRitualId, loadRituals, getRecommendedRitual } = useRitualStore();
  const { fragments, loadFragments } = useFragmentStore();
  const { stats, loadStats } = useStatsStore();

  const [selectedDuration, setSelectedDuration] = useState(60);
  const [selectedType, setSelectedType] = useState<RitualType | null>(null);

  useEffect(() => {
    loadRituals();
    loadFragments();
    loadStats();
  }, []);

  const recommendedRitual = useMemo(() => {
    return getRecommendedRitual(selectedType || undefined, selectedDuration);
  }, [selectedType, selectedDuration, getRecommendedRitual]);

  const lastRitual = rituals.find((r) => r.id === lastRitualId);
  const weeklyCount = stats.dailyStats
    .slice(0, 7)
    .reduce((sum, d) => sum + d.fragmentCount, 0);

  const handleStartRitual = (ritual: Ritual) => {
    useRitualStore.getState().setCurrentRitual(ritual);
    router.push(`/ritual/${ritual.id}`);
  };

  return (
    <ScrollView className="flex-1 bg-white">
      {/* Header */}
      <View className="px-6 pt-12 pb-6">
        <Text className="text-2xl font-medium text-gray-900">SPARK</Text>
        <Text className="text-sm text-gray-500 mt-1">碎片时间，知识火花</Text>
      </View>

      {/* Continue Last */}
      {lastRitual && (
        <View className="px-6 mb-6">
          <Pressable
            onPress={() => handleStartRitual(lastRitual)}
            className="bg-gray-50 rounded-2xl p-5 border border-gray-100"
          >
            <Text className="text-xs text-gray-400 mb-2">继续上次的仪式</Text>
            <Text className="text-lg font-medium text-gray-900">{lastRitual.title}</Text>
            <View className="flex-row items-center mt-2">
              <View
                className="px-2 py-0.5 rounded-full mr-2"
                style={{ backgroundColor: RITUAL_TYPE_CONFIG[lastRitual.type].lightColor }}
              >
                <Text className="text-xs" style={{ color: RITUAL_TYPE_CONFIG[lastRitual.type].color }}>
                  {RITUAL_TYPE_CONFIG[lastRitual.type].label}
                </Text>
              </View>
              <Text className="text-xs text-gray-400">{lastRitual.duration}秒</Text>
            </View>
          </Pressable>
        </View>
      )}

      {/* Duration Selection */}
      <View className="px-6 mb-6">
        <Text className="text-sm text-gray-500 mb-3">时间</Text>
        <View className="flex-row justify-between">
          {DURATIONS.map((duration, index) => (
            <Pressable
              key={duration}
              onPress={() => setSelectedDuration(duration)}
              className={`flex-1 mx-1 py-3 rounded-xl items-center ${
                selectedDuration === duration
                  ? 'bg-gray-900'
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
        <Text className="text-sm text-gray-500 mb-3">类型</Text>
        <View className="flex-row flex-wrap">
          {(Object.keys(RITUAL_TYPE_CONFIG) as RitualType[]).map((type) => (
            <Pressable
              key={type}
              onPress={() => setSelectedType(selectedType === type ? null : type)}
              className={`mr-3 mb-3 px-4 py-2 rounded-full border ${
                selectedType === type
                  ? 'border-gray-900 bg-gray-900'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <Text
                className={`text-sm ${
                  selectedType === type ? 'text-white' : 'text-gray-600'
                }`}
              >
                {RITUAL_TYPE_CONFIG[type].icon} {RITUAL_TYPE_CONFIG[type].label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Recommended Ritual */}
      <View className="px-6 mb-6">
        <Text className="text-sm text-gray-500 mb-3">推荐</Text>
        {recommendedRitual && (
          <Pressable
            onPress={() => handleStartRitual(recommendedRitual)}
            className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm"
          >
            <View className="flex-row items-center justify-between mb-2">
              <View
                className="px-2 py-0.5 rounded-full"
                style={{ backgroundColor: RITUAL_TYPE_CONFIG[recommendedRitual.type].lightColor }}
              >
                <Text className="text-xs" style={{ color: RITUAL_TYPE_CONFIG[recommendedRitual.type].color }}>
                  {RITUAL_TYPE_CONFIG[recommendedRitual.type].label}
                </Text>
              </View>
              <Text className="text-xs text-gray-400">{recommendedRitual.duration}秒</Text>
            </View>
            <Text className="text-lg font-medium text-gray-900">{recommendedRitual.title}</Text>
            {recommendedRitual.content && (
              <Text className="text-sm text-gray-500 mt-2" numberOfLines={2}>
                {recommendedRitual.content}
              </Text>
            )}
          </Pressable>
        )}
        {!recommendedRitual && (
          <View className="bg-gray-50 rounded-2xl p-5 items-center">
            <Text className="text-sm text-gray-400">暂无匹配的仪式</Text>
          </View>
        )}
      </View>

      {/* Weekly Stats */}
      <View className="px-6 pb-8">
        <Pressable
          onPress={() => router.push('/stats')}
          className="bg-gray-50 rounded-2xl p-4 flex-row items-center justify-between"
        >
          <View>
            <Text className="text-sm text-gray-500">本周已积累</Text>
            <Text className="text-2xl font-medium text-gray-900 mt-1">
              {weeklyCount} <Text className="text-sm text-gray-400">个碎片</Text>
            </Text>
          </View>
          <Text className="text-gray-400">→</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
