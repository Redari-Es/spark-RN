import { View, Text } from 'react-native';
import { formatTime } from '../../utils/time';

interface TimerProps {
  seconds: number;
  size?: 'sm' | 'md' | 'lg';
}

export function Timer({ seconds, size = 'md' }: TimerProps) {
  const sizeStyles = {
    sm: 'text-2xl',
    md: 'text-4xl',
    lg: 'text-6xl',
  };

  const isLow = seconds <= 10;

  return (
    <View className="items-center">
      <Text
        className={`font-light ${sizeStyles[size]} ${isLow ? 'text-red-400' : 'text-gray-300'}`}
      >
        {formatTime(seconds)}
      </Text>
    </View>
  );
}
