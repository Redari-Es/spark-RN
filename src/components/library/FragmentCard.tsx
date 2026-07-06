import { View, Text, Pressable } from 'react-native';
import { Fragment } from '../../types';
import { RITUAL_TYPE_CONFIG } from '../../constants/rituals';

interface FragmentCardProps {
  fragment: Fragment;
  onPress?: (fragment: Fragment) => void;
}

export function FragmentCard({ fragment, onPress }: FragmentCardProps) {
  return (
    <Pressable
      onPress={() => onPress?.(fragment)}
      className="bg-gray-50 rounded-2xl p-4 mb-3"
    >
      <View className="flex-row items-center justify-between mb-2">
        <View
          className="px-2 py-0.5 rounded-full"
          style={{ backgroundColor: RITUAL_TYPE_CONFIG[fragment.type].lightColor }}
        >
          <Text
            className="text-xs"
            style={{ color: RITUAL_TYPE_CONFIG[fragment.type].color }}
          >
            {RITUAL_TYPE_CONFIG[fragment.type].label}
          </Text>
        </View>
        <Text className="text-xs text-gray-400">
          {new Date(fragment.createdAt).toLocaleDateString('zh-CN')}
        </Text>
      </View>

      <Text className="text-base font-medium text-gray-900 mb-1">{fragment.title}</Text>
      <Text className="text-sm text-gray-600" numberOfLines={2}>
        {fragment.content}
      </Text>

      {fragment.userInput && (
        <Text className="text-sm text-gray-500 mt-2 italic" numberOfLines={1}>
          "{fragment.userInput}"
        </Text>
      )}
    </Pressable>
  );
}
