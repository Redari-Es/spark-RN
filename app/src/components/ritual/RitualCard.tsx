import { View, Text, Pressable } from 'react-native';
import { Ritual } from '../../types';
import { RITUAL_TYPE_CONFIG } from '../../constants/rituals';

interface RitualCardProps {
  ritual: Ritual;
  onPress?: (ritual: Ritual) => void;
  compact?: boolean;
}

export function RitualCard({ ritual, onPress, compact = false }: RitualCardProps) {
  return (
    <Pressable
      onPress={() => onPress?.(ritual)}
      className={`bg-white rounded-2xl border border-gray-100 shadow-sm ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      <View className="flex-row items-center justify-between mb-2">
        <View
          className="px-2 py-0.5 rounded-full"
          style={{ backgroundColor: RITUAL_TYPE_CONFIG[ritual.type].lightColor }}
        >
          <Text
            className="text-xs"
            style={{ color: RITUAL_TYPE_CONFIG[ritual.type].color }}
          >
            {RITUAL_TYPE_CONFIG[ritual.type].label}
          </Text>
        </View>
        <Text className="text-xs text-gray-400">{ritual.duration}秒</Text>
      </View>

      <Text className={`font-medium text-gray-900 ${compact ? 'text-base' : 'text-lg'}`}>
        {ritual.title}
      </Text>

      {!compact && ritual.content && (
        <Text className="text-sm text-gray-500 mt-2" numberOfLines={2}>
          {ritual.content}
        </Text>
      )}
    </Pressable>
  );
}
