import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/constants/theme';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 },
      ]}
    >
      <Text style={styles.title}>WhereItWent</Text>
      <Text style={styles.subtitle}>Phase 1 · setup &amp; voice test</Text>

      <Link href="/voice" asChild>
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        >
          <Text style={styles.buttonText}>Voice test</Text>
        </Pressable>
      </Link>

      <Text style={styles.hint}>
        Add the tile: swipe down twice → edit (pencil) → drag &quot;WhereItWent&quot;
        into the quick settings tiles.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 16,
  },
  title: {
    color: colors.text,
    fontSize: 40,
    fontWeight: '800',
    marginTop: 40,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 15,
  },
  button: {
    marginTop: 24,
    backgroundColor: colors.accent,
    borderRadius: 999,
    paddingHorizontal: 32,
    paddingVertical: 14,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: '700',
  },
  hint: {
    color: colors.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 'auto',
  },
});