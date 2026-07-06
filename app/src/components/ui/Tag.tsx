import { View, Text } from 'react-native';
import { RitualType } from '../../types';
import { RITUAL_TYPE_CONFIG } from '../../constants/rituals';

interface TagProps {
  type: RitualType;
  size?: 'sm' | 'md';
}

export function Tag({ type, size = 'sm' }: TagProps) {
  const config = RITUAL_TYPE_CONFIG[type];

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
  };

  return (
    <View
      className={`rounded-full ${sizeStyles[size]}`}
      style={{ backgroundColor: config.lightColor }}
    >
      <Text style={{ color: config.color }}>
        {config.icon} {config.label}
      </Text>
    </View>
  );
}
