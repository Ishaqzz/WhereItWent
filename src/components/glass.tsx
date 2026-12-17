// iOS-style liquid glass surface (spec section 8): blur + translucent tint +
// 1px light border + soft shadow. Glass is used only on the balance card,
// the confirm sheet and the mic bar; list rows stay plain for speed.
import { BlurView } from 'expo-blur';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { useBlurTarget } from './background';

interface GlassSurfaceProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  corner?: number;
}

export function GlassSurface({
  children,
  style,
  corner = radius.card,
}: GlassSurfaceProps) {
  const { colors } = useTheme();
  const blurTarget = useBlurTarget();

  return (
    <View
      style={[
        styles.base,
        {
          borderRadius: corner,
          borderColor: colors.glassBorder,
          shadowColor: colors.background,
        },
        style,
      ]}
    >
      <BlurView
        blurTarget={blurTarget ?? undefined}
        blurMethod="dimezisBlurViewSdk31Plus"
        tint={colors.glassTint}
        intensity={60}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
    borderWidth: 1,
    shadowOpacity: 0.35,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
});