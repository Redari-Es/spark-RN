import { View, Text, Pressable, TextInput, ScrollView } from 'react-native';
import { useEffect, useState, useRef } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useRitualStore } from '../../store/useRitualStore';
import { useFragmentStore } from '../../store/useFragmentStore';
import { useStatsStore } from '../../store/useStatsStore';
import { RitualType } from '../../types';
import { RITUAL_TYPE_CONFIG } from '../../constants/rituals';
import { formatTime } from '../../utils/time';

export default function RitualScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { currentRitual } = useRitualStore();
  const { addFragment } = useFragmentStore();
  const { recordRitual } = useStatsStore();

  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [userInput, setUserInput] = useState('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const ritual = currentRitual;

  useEffect(() => {
    if (ritual) {
      setTimeLeft(ritual.duration);
      setIsRunning(true);
    }
  }, [ritual]);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, timeLeft]);

  if (!ritual) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text className="text-gray-500">仪式不存在</Text>
      </View>
    );
  }

  const handleComplete = () => {
    if (timerRef.current) clearInterval(timerRef.current);

    const fragment = {
      ritualId: ritual.id,
      type: ritual.type,
      title: ritual.title,
      content: ritual.content,
      userInput: userInput || undefined,
      scene: '碎片时间',
      isFavorite: false,
    };

    addFragment(fragment);
    recordRitual(ritual.type, Math.floor((ritual.duration - timeLeft) / 60) + 1);

    router.push(`/complete/${ritual.id}`);
  };

  const handleSkip = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    router.back();
  };

  const isCreation = ritual.type === 'creation' || ritual.type === 'record';

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="px-6 pt-12 pb-4 flex-row items-center">
        <Pressable onPress={handleSkip} className="mr-4">
          <Text className="text-2xl text-gray-400">←</Text>
        </Pressable>
        <View
          className="px-3 py-1 rounded-full"
          style={{ backgroundColor: RITUAL_TYPE_CONFIG[ritual.type].lightColor }}
        >
          <Text className="text-sm" style={{ color: RITUAL_TYPE_CONFIG[ritual.type].color }}>
            {RITUAL_TYPE_CONFIG[ritual.type].icon} {RITUAL_TYPE_CONFIG[ritual.type].label}
          </Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-6">
        {/* Timer */}
        <View className="items-center py-8">
          <Text className="text-4xl font-light text-gray-300">{formatTime(timeLeft)}</Text>
        </View>

        {/* Content */}
        <View className="mb-8">
          <Text className="text-2xl font-medium text-gray-900 leading-relaxed">
            {ritual.title}
          </Text>
          {ritual.content && (
            <Text className="text-base text-gray-600 leading-relaxed mt-4">
              {ritual.content}
            </Text>
          )}
          {ritual.hint && (
            <Text className="text-sm text-gray-400 mt-4 italic">{ritual.hint}</Text>
          )}
        </View>

        {/* User Input (for creation/record types) */}
        {isCreation && (
          <View className="mb-8">
            <TextInput
              multiline
              placeholder="写下你的想法..."
              value={userInput}
              onChangeText={setUserInput}
              className="bg-gray-50 rounded-2xl p-4 text-base text-gray-900 min-h-[120]"
              textAlignVertical="top"
            />
          </View>
        )}
      </ScrollView>

      {/* Actions */}
      <View className="px-6 pb-8 pt-4">
        <Pressable
          onPress={handleComplete}
          className="bg-gray-900 rounded-2xl py-4 items-center"
        >
          <Text className="text-white text-lg font-medium">
            {isCreation ? '完成' : '记住了'}
          </Text>
        </Pressable>

        <Pressable onPress={handleSkip} className="mt-3 py-3 items-center">
          <Text className="text-gray-400">跳过</Text>
        </Pressable>
      </View>
    </View>
  );
}
