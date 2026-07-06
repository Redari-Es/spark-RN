import {
  View,
  Text,
  Pressable,
  TextInput,
  ScrollView,
  Animated,
  Easing as RNEasing,
} from 'react-native';
import { useEffect, useState, useRef } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import Toast from 'react-native-toast-message';
import { useRitualStore } from '../../src/store/useRitualStore';
import { useFragmentStore } from '../../src/store/useFragmentStore';
import { useStatsStore } from '../../src/store/useStatsStore';
import { RITUAL_TYPE_CONFIG } from '../../src/constants/rituals';
import { formatTime } from '../../src/utils/time';

// ========== 锤子 + 火花动画（RN 原生 Animated，绕过 Reanimated worklet）==========
function SparkHammer({ isRunning }: { isRunning: boolean }) {
  const hammerRotation = useRef(new Animated.Value(0)).current;
  const flashOpacity = useRef(new Animated.Value(0)).current;
  const flashScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!isRunning) {
      hammerRotation.setValue(0);
      flashOpacity.setValue(0);
      flashScale.setValue(0);
      return;
    }

    // 锤子循环：抬起 → 砸下 → 回正 → 等待
    const hammerAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(hammerRotation, {
          toValue: -40,
          duration: 200,
          easing: RNEasing.out(RNEasing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(hammerRotation, {
          toValue: 25,
          duration: 100,
          easing: RNEasing.in(RNEasing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(hammerRotation, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.delay(1500),
      ])
    );

    // 闪光循环：砸下瞬间闪现
    const flashAnim = Animated.loop(
      Animated.sequence([
        Animated.delay(300),
        Animated.parallel([
          Animated.timing(flashOpacity, { toValue: 1, duration: 50, useNativeDriver: true }),
          Animated.timing(flashScale, { toValue: 1.5, duration: 50, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(flashOpacity, { toValue: 0, duration: 500, useNativeDriver: true }),
          Animated.timing(flashScale, { toValue: 0, duration: 500, useNativeDriver: true }),
        ]),
        Animated.delay(1150),
      ])
    );

    hammerAnim.start();
    flashAnim.start();

    return () => {
      hammerAnim.stop();
      flashAnim.stop();
    };
  }, [isRunning]);

  const rotateInterpolate = hammerRotation.interpolate({
    inputRange: [-40, 0, 25],
    outputRange: ['-40deg', '0deg', '25deg'],
  });

  return (
    <View className="items-center justify-center" style={{ width: 60, height: 80 }}>
      {/* 闪光核心 */}
      <Animated.View
        className="absolute rounded-full"
        style={{
          width: 16,
          height: 16,
          backgroundColor: '#FFD700',
          top: 32,
          left: 22,
          opacity: flashOpacity,
          transform: [{ scale: flashScale }],
        }}
      />

      {/* 火花粒子 — 静态布局 + 闪烁 */}
      <SparkParticles flashOpacity={flashOpacity} />

      {/* 锤子 */}
      <Animated.View
        style={{
          transform: [{ rotate: rotateInterpolate }],
          transformOrigin: 'bottom center',
        }}
      >
        <Text className="text-4xl">🔨</Text>
      </Animated.View>
    </View>
  );
}

// 火花粒子 — 受重力向下掉落
function SparkParticles({ flashOpacity }: { flashOpacity: Animated.Value }) {
  const sparks = useRef(
    Array.from({ length: 12 }, (_, i) => ({
      id: i,
      x: (Math.random() - 0.5) * 40,
      y: Math.random() * 20,
      delay: Math.random() * 200,
      size: 3 + Math.random() * 3,
      color: ['#FFD700', '#FFA500', '#FF6347', '#FFFF00'][i % 4],
    }))
  ).current;

  return (
    <View className="absolute" style={{ top: 36, left: 28, width: 1, height: 1 }}>
      {sparks.map((s) => (
        <SparkParticle key={s.id} spark={s} flashOpacity={flashOpacity} />
      ))}
    </View>
  );
}

function SparkParticle({
  spark,
  flashOpacity,
}: {
  spark: { id: number; x: number; y: number; delay: number; size: number; color: string };
  flashOpacity: Animated.Value;
}) {
  const translateY = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay(300 + spark.delay),
        Animated.parallel([
          Animated.timing(opacity, { toValue: 1, duration: 50, useNativeDriver: true }),
          Animated.timing(translateX, { toValue: spark.x, duration: 600, useNativeDriver: true }),
          Animated.timing(translateY, {
            toValue: 60 + spark.y, // 向下掉落
            duration: 600,
            easing: RNEasing.in(RNEasing.quad), // 重力加速
            useNativeDriver: true,
          }),
          Animated.timing(scale, { toValue: 0, duration: 600, useNativeDriver: true }),
        ]),
        Animated.timing(opacity, { toValue: 0, duration: 0, useNativeDriver: true }),
        Animated.parallel([
          Animated.timing(translateX, { toValue: 0, duration: 0, useNativeDriver: true }),
          Animated.timing(translateY, { toValue: 0, duration: 0, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1, duration: 0, useNativeDriver: true }),
        ]),
        Animated.delay(1400 - spark.delay),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  return (
    <Animated.View
      className="absolute rounded-full"
      style={{
        width: spark.size,
        height: spark.size,
        backgroundColor: spark.color,
        opacity,
        transform: [
          { translateX },
          { translateY },
          { scale },
        ],
      }}
    />
  );
}

// ========== 主页面 ==========
export default function RitualScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { currentRitual, rituals, setCurrentRitual } = useRitualStore();
  const { addFragment } = useFragmentStore();
  const { recordRitual } = useStatsStore();

  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [userInput, setUserInput] = useState('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const ritual = currentRitual || rituals.find((r) => r.id === id);

  useEffect(() => {
    if (ritual && !currentRitual) {
      setCurrentRitual(ritual);
    }
  }, [ritual, currentRitual, setCurrentRitual]);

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
      <View className="flex-1 items-center justify-center bg-white px-6">
        <Text className="text-4xl mb-4">🔍</Text>
        <Text className="text-gray-500 mb-6">仪式不存在</Text>
        <Pressable
          onPress={() => router.push('/')}
          className="px-8 py-3 bg-gray-900 rounded-2xl"
        >
          <Text className="text-white font-medium">返回首页</Text>
        </Pressable>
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
      category: ritual.category,
      scene: '碎片时间',
      isFavorite: false,
    };

    addFragment(fragment);
    recordRitual(ritual.type, Math.floor((ritual.duration - timeLeft) / 60) + 1);

    Toast.show({
      type: 'success',
      text1: '✨ 一个SPARK已留下',
      text2: ritual.title,
      position: 'top',
      visibilityTime: 2000,
    });

    router.push(`/complete/${ritual.id}`);
  };

  const handleSkip = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    Toast.show({
      type: 'info',
      text1: '⏭️ 已跳过这个仪式',
      position: 'top',
      visibilityTime: 1500,
      topOffset: 60,
    });
    router.back();
  };

  const isCreation = ritual.type === 'creation' || ritual.type === 'record';
  const progress = ritual.duration > 0 ? (ritual.duration - timeLeft) / ritual.duration : 0;

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="px-6 pt-12 pb-2 flex-row items-center justify-between">
        <Pressable onPress={handleSkip} className="p-2 -ml-2">
          <Text className="text-2xl text-gray-400">←</Text>
        </Pressable>
        <View
          className="px-4 py-1.5 rounded-full flex-row items-center"
          style={{ backgroundColor: RITUAL_TYPE_CONFIG[ritual.type].lightColor }}
        >
          <Text className="text-base mr-1">{RITUAL_TYPE_CONFIG[ritual.type].icon}</Text>
          <Text className="text-sm font-medium" style={{ color: RITUAL_TYPE_CONFIG[ritual.type].color }}>
            {RITUAL_TYPE_CONFIG[ritual.type].label}
          </Text>
        </View>
        <View className="w-10" />
      </View>

      {/* Progress bar */}
      <View className="px-6 mb-2">
        <View className="h-1 bg-gray-100 rounded-full overflow-hidden">
          <View
            className="h-full rounded-full"
            style={{
              width: `${progress * 100}%`,
              backgroundColor: RITUAL_TYPE_CONFIG[ritual.type].color,
            }}
          />
        </View>
      </View>

      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        {/* Timer + Hammer — 并列显示 */}
        <View className="flex-row items-center justify-center py-6">
          <SparkHammer isRunning={isRunning} />
          <View className="ml-6">
            <Text
              className={`text-5xl font-light tracking-wider ${
                timeLeft <= 10 ? 'text-red-400' : 'text-gray-300'
              }`}
            >
              {formatTime(timeLeft)}
            </Text>
            <Text className="text-xs text-gray-400 mt-1 text-center">
              {isRunning ? '🔥 敲打中...' : '⏸️ 已暂停'}
            </Text>
          </View>
        </View>

        {/* Content Card */}
        <View className="bg-gray-50 rounded-2xl p-6 mb-8">
          <Text className="text-2xl font-bold text-gray-900 leading-relaxed text-center">
            {ritual.title}
          </Text>
          {ritual.content && (
            <Text className="text-base text-gray-600 leading-relaxed mt-5 text-center">
              {ritual.content}
            </Text>
          )}
          {ritual.hint && (
            <View className="mt-5 bg-white rounded-xl p-4">
              <Text className="text-sm text-gray-400 italic text-center">💡 {ritual.hint}</Text>
            </View>
          )}
          {ritual.source && (
            <Text className="text-xs text-gray-400 mt-4 text-center">
              📖 来源：{ritual.source}
            </Text>
          )}
        </View>

        {/* User Input */}
        {isCreation && (
          <View className="mb-8">
            <Text className="text-sm font-medium text-gray-700 mb-2">写下你的想法</Text>
            <TextInput
              multiline
              placeholder="在这里记录你的创作..."
              value={userInput}
              onChangeText={setUserInput}
              className="bg-gray-50 rounded-2xl p-4 text-base text-gray-900 min-h-[140]"
              textAlignVertical="top"
            />
          </View>
        )}
      </ScrollView>

      {/* Actions */}
      <View className="px-6 pb-8 pt-4">
        <Pressable
          onPress={handleComplete}
          className="rounded-2xl py-4 items-center active:opacity-80 shadow-sm"
          style={{ backgroundColor: '#1A1A1A' }}
        >
          <Text className="text-white text-lg font-semibold">
            {isCreation ? '✨ 完成创作' : '✓ 记住了'}
          </Text>
        </Pressable>

        <Pressable onPress={handleSkip} className="mt-3 py-3 items-center">
          <Text className="text-gray-400">跳过这个仪式</Text>
        </Pressable>
      </View>
    </View>
  );
}
