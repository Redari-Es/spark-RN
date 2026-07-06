import { View, ScrollView, Text } from 'react-native';
import { Fragment } from '../../types';
import { FragmentCard } from './FragmentCard';

interface FragmentListProps {
  fragments: Fragment[];
  onFragmentPress?: (fragment: Fragment) => void;
  emptyText?: string;
}

export function FragmentList({
  fragments,
  onFragmentPress,
  emptyText = '还没有碎片',
}: FragmentListProps) {
  if (fragments.length === 0) {
    return (
      <View className="items-center py-12">
        <Text className="text-gray-400">{emptyText}</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 px-6">
      {fragments.map((fragment) => (
        <FragmentCard
          key={fragment.id}
          fragment={fragment}
          onPress={onFragmentPress}
        />
      ))}
    </ScrollView>
  );
}
