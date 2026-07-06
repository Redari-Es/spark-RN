import { View, Text, Pressable } from 'react-native';
import { RitualType } from '../../types';
import { RITUAL_TYPE_CONFIG } from '../../constants/rituals';

interface CategoryFilterProps {
  selected: RitualType | 'all';
  onSelect: (type: RitualType | 'all') => void;
}

export function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  return (
    <View className="flex-row flex-wrap px-6">
      <Pressable
        onPress={() => onSelect('all')}
        className={`px-4 py-2 rounded-full mr-2 mb-2 ${
          selected === 'all' ? 'bg-gray-900' : 'bg-gray-100'
        }`}
      >
        <Text className={`text-sm ${selected === 'all' ? 'text-white' : 'text-gray-600'}`}>
          全部
        </Text>
      </Pressable>
      {(Object.keys(RITUAL_TYPE_CONFIG) as RitualType[]).map((type) => (
        <Pressable
          key={type}
          onPress={() => onSelect(type)}
          className={`px-4 py-2 rounded-full mr-2 mb-2 ${
            selected === type ? 'bg-gray-900' : 'bg-gray-100'
          }`}
        >
          <Text className={`text-sm ${selected === type ? 'text-white' : 'text-gray-600'}`}>
            {RITUAL_TYPE_CONFIG[type].icon} {RITUAL_TYPE_CONFIG[type].label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
