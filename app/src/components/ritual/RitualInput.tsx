import { View, TextInput } from 'react-native';

interface RitualInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export function RitualInput({
  value,
  onChangeText,
  placeholder = '写下你的想法...',
}: RitualInputProps) {
  return (
    <View className="mb-8">
      <TextInput
        multiline
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        className="bg-gray-50 rounded-2xl p-4 text-base text-gray-900 min-h-[120]"
        textAlignVertical="top"
      />
    </View>
  );
}
