/// <reference types="nativewind/types" />

import type { ViewProps, TextProps, ImageProps, ScrollViewProps, TextInputProps, PressableProps } from 'react-native';

declare global {
  namespace ReactNative {
    interface ViewProps {
      className?: string;
    }
    interface TextProps {
      className?: string;
    }
    interface ImageProps {
      className?: string;
    }
    interface ScrollViewProps {
      className?: string;
    }
    interface TextInputProps {
      className?: string;
    }
    interface PressableProps {
      className?: string;
    }
  }
}

declare module 'react-native' {
  interface ViewProps {
    className?: string;
  }
  interface TextProps {
    className?: string;
  }
  interface ImageProps {
    className?: string;
  }
  interface ScrollViewProps {
    className?: string;
  }
  interface TextInputProps {
    className?: string;
  }
  interface PressableProps {
    className?: string;
  }
}
