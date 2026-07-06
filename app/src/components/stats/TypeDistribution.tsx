import { View, Text } from 'react-native';
import { RitualType } from '../../types';
import { RITUAL_TYPE_CONFIG } from '../../constants/rituals';

interface TypeDistributionProps {
  distribution: Record<RitualType, number>;
}

export function TypeDistribution({ distribution }: TypeDistributionProps) {
  const total = Object.values(distribution).reduce((a, b) => a + b, 0);

  return (
    <View className="bg-gray-50 rounded-2xl p-5">
      {(Object.keys(RITUAL_TYPE_CONFIG) as RitualType[]).map((type) => {
        const count = distribution[type] || 0;
        const percentage = total > 0 ? (count / total) * 100 : 0;
        return (
          <View key={type} className="mb-3 last:mb-0">
            <View className="flex-row items-center justify-between mb-1">
              <Text className="text-sm text-gray-700">
                {RITUAL_TYPE_CONFIG[type].icon} {RITUAL_TYPE_CONFIG[type].label}
              </Text>
              <Text className="text-sm text-gray-500">{count}</Text>
            </View>
            <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <View
                className="h-full rounded-full"
                style={{
                  width: `${percentage}%`,
                  backgroundColor: RITUAL_TYPE_CONFIG[type].color,
                }}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}
