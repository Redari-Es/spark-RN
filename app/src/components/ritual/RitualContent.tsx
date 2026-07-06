import { View, Text } from 'react-native';
import { Ritual } from '../../types';

interface RitualContentProps {
  ritual: Ritual;
}

export function RitualContent({ ritual }: RitualContentProps) {
  return (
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
      {ritual.source && (
        <Text className="text-xs text-gray-400 mt-4">
          来源：{ritual.source}
        </Text>
      )}
    </View>
  );
}
