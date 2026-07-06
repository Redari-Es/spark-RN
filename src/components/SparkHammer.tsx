import { View, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { useEffect } from 'react';

// 火花粒子配置：角度（度）、距离、颜色、大小、延迟
const SPARKS = [
  { angle: -60, distance: 30, color: '#FF6B35', size: 4, delay: 0 },
  { angle: -30, distance: 45, color: '#FFA500', size: 5, delay: 20 },
  { angle: 0, distance: 50, color: '#FFD700', size: 6, delay: 40 },
  { angle: 30, distance: 40, color: '#FF8C00', size: 4, delay: 60 },
  { angle: 60, distance: 35, color: '#FF4500', size: 5, delay: 30 },
  { angle: -45, distance: 25, color: '#FFB347', size: 3, delay: 50 },
  { angle: 45, distance: 30, color: '#FF6347', size: 4, delay: 70 },
  { angle: -80, distance: 20, color: '#FFD700', size: 3, delay: 10 },
  { angle: 80, distance: 22, color: '#FFA07A', size: 3, delay: 80 },
  { angle: -15, distance: 38, color: '#FFFF00', size: 4, delay: 35 },
  { angle: 15, distance: 42, color: '#FF8C00', size: 5, delay: 55 },
  { angle: -70, distance: 28, color: '#FFD700', size: 3, delay: 25 },
];

function SparkParticle({
  angle,
  distance,
  color,
  size,
  delay,
}: {
  angle: number;
  distance: number;
  color: string;
  size: number;
  delay: number;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withRepeat(
      withDelay(
        delay,
        withSequence(
          withTiming(1, { duration: 400, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 0 })
        )
      ),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    const p = progress.value;
    const rad = (angle * Math.PI) / 180;
    const x = Math.cos(rad) * distance * p;
    const y = Math.sin(rad) * distance * p - 10 * p; // 稍微向上偏移模拟重力
    const scale = 1 - p * 0.6;
    const opacity = 1 - p * p; // 二次方淡出更自然

    return {
      transform: [
        { translateX: x },
        { translateY: y },
        { scale },
      ],
      opacity,
    };
  });

  return (
    <Animated.View
      className="absolute rounded-full"
      style={[
        {
          width: size,
          height: size,
          backgroundColor: color,
          left: 40,
          top: 20,
        },
        animatedStyle,
      ]}
    />
  );
}

export function SparkHammer() {
  const hammerRotation = useSharedValue(0);
  const hammerTranslateY = useSharedValue(0);
  const impactScale = useSharedValue(0);

  useEffect(() => {
    // 锤子敲打循环：抬起 → 落下 → 抬起
    hammerRotation.value = withRepeat(
      withSequence(
        withTiming(-35, { duration: 350, easing: Easing.inOut(Easing.cubic) }), // 抬起
        withTiming(15, { duration: 120, easing: Easing.in(Easing.quad) }),     // 快速落下
        withTiming(0, { duration: 200, easing: Easing.out(Easing.quad) })      // 回弹
      ),
      -1,
      false
    );

    hammerTranslateY.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 350, easing: Easing.inOut(Easing.cubic) }),
        withTiming(4, { duration: 120, easing: Easing.in(Easing.quad) }),
        withTiming(0, { duration: 200, easing: Easing.out(Easing.quad) })
      ),
      -1,
      false
    );

    // 撞击闪光：在锤子落下时闪烁
    impactScale.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 350 }),
        withTiming(1.5, { duration: 80 }),
        withTiming(0, { duration: 80 }),
        withTiming(0, { duration: 160 })
      ),
      -1,
      false
    );
  }, []);

  const hammerStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${hammerRotation.value}deg` },
      { translateY: hammerTranslateY.value },
    ],
  }));

  const impactStyle = useAnimatedStyle(() => ({
    transform: [{ scale: impactScale.value }],
    opacity: impactScale.value,
  }));

  return (
    <View className="items-center justify-center" style={{ width: 120, height: 100 }}>
      {/* 火花粒子层 */}
      <View className="absolute inset-0">
        {SPARKS.map((spark, i) => (
          <SparkParticle key={i} {...spark} />
        ))}
      </View>

      {/* 撞击闪光 */}
      <Animated.View
        className="absolute rounded-full"
        style={[
          {
            width: 20,
            height: 20,
            backgroundColor: '#FFD700',
            left: 35,
            top: 35,
          },
          impactStyle,
        ]}
      />

      {/* 锤子 */}
      <Animated.View style={[{ transformOrigin: '70% 80%' }, hammerStyle]}>
        <Text className="text-5xl">🔨</Text>
      </Animated.View>

      {/* 砧板/敲击点 */}
      <View className="absolute bottom-4 left-8">
        <View className="w-10 h-2 bg-gray-300 rounded-full" />
      </View>
    </View>
  );
}
