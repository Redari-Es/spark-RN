import { View, Text, ViewProps } from 'react-native';

interface CardProps extends ViewProps {
  title?: string;
  subtitle?: string;
  footer?: string;
}

export function Card({ children, title, subtitle, footer, className, ...props }: CardProps) {
  return (
    <View
      className={`bg-gray-50 rounded-2xl p-5 border border-gray-100 ${className || ''}`}
      {...props}
    >
      {(title || subtitle) && (
        <View className="mb-3">
          {title && <Text className="text-lg font-medium text-gray-900">{title}</Text>}
          {subtitle && <Text className="text-sm text-gray-500 mt-1">{subtitle}</Text>}
        </View>
      )}
      {children}
      {footer && (
        <Text className="text-xs text-gray-400 mt-3">{footer}</Text>
      )}
    </View>
  );
}
