import React from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type ScreenContainerProps = {
  children: React.ReactNode;
  scroll?: boolean;
  maxWidth?: 'sm' | 'md' | 'lg';
  className?: string;
};

const MAX_WIDTH_CLASS = {
  sm: 'max-w-md',
  md: 'max-w-2xl',
  lg: 'max-w-5xl',
} as const;

export default function ScreenContainer({
  children,
  scroll = false,
  maxWidth = 'md',
  className = '',
}: ScreenContainerProps) {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 24 : Math.max(insets.top, 16);
  const bottomPad = Platform.OS === 'web' ? 32 : Math.max(insets.bottom, 16);

  const inner = (
    <View
      className={`mx-auto w-full flex-1 px-5 ${MAX_WIDTH_CLASS[maxWidth]} ${className}`}
      style={{ paddingTop: topPad, paddingBottom: bottomPad }}
    >
      {children}
    </View>
  );

  if (scroll) {
    return (
      <ScrollView
        className="flex-1 bg-slate-50"
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        {inner}
      </ScrollView>
    );
  }

  return <View className="flex-1 bg-slate-50">{inner}</View>;
}
