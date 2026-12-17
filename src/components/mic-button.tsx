// Pulsing mic button (spec: pulsing mic, spring animations, light haptic).
import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, {
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

import { useTheme } from '@/hooks/use-theme';

interface MicButtonProps {
  listening: boolean;
  onPress: () => void;
  size?: number;
}

export function MicButton({ listening, onPress, size = 96 }: MicButtonProps) {
  const { colors } = useTheme();
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (listening) {
      pulse.value = withRepeat(
        withSequence(
          withSpring(1.12, { damping: 8, stiffness: 120 }),
          withSpring(1, { damping: 8, stiffness: 120 }),
        ),
        -1,
      );
    } else {
      pulse.value = withSpring(1, { damping: 12 });
    }
  }, [listening, pulse]);

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onPress();
  };

  return (
    <Animated.View style={{ transform: [{ scale: pulse }] }}>
      <Pressable
        accessibilityRole="button"
        onPress={handlePress}
        style={({ pressed }) => [
          styles.circle,
          pressed && styles.pressed,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: listening ? colors.danger : colors.accent,
          },
        ]}
      >
        <Text style={[styles.glyph, { fontSize: size * 0.36 }]}>
          {listening ? '■' : '🎤'}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  glyph: {
    fontWeight: '700',
  },
});