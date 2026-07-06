import { Pressable, Text, PressableProps } from 'react-native';

interface ButtonProps extends PressableProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: ButtonProps) {
  const variantStyles = {
    primary: 'bg-gray-900',
    secondary: 'bg-gray-100',
    ghost: 'bg-transparent',
  };

  const textStyles = {
    primary: 'text-white',
    secondary: 'text-gray-900',
    ghost: 'text-gray-600',
  };

  const sizeStyles = {
    sm: 'py-2 px-4 rounded-lg',
    md: 'py-4 px-6 rounded-2xl',
    lg: 'py-5 px-8 rounded-2xl',
  };

  const textSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  return (
    <Pressable
      className={`items-center ${variantStyles[variant]} ${sizeStyles[size]} ${className || ''}`}
      {...props}
    >
      <Text className={`font-medium ${textSizes[size]} ${textStyles[variant]}`}>
        {title}
      </Text>
    </Pressable>
  );
}
