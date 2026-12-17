// Plain list row (spec: keep list rows plain for speed).
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Entry } from '@/lib/db';
import { formatSignedINR } from '@/lib/money';
import { useTheme } from '@/hooks/use-theme';

export function EntryRow({
  entry,
  onPress,
}: {
  entry: Entry;
  onPress?: () => void;
}) {
  const { colors } = useTheme();

  const meta = [
    entry.occurred_at,
    entry.note,
    entry.payment_method === 'cash' ? 'cash' : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.left}>
        <Text style={[styles.category, { color: colors.text }]}>
          {entry.category}
        </Text>
        <Text style={[styles.meta, { color: colors.textSecondary }]}>{meta}</Text>
      </View>
      <Text
        style={[
          styles.amount,
          { color: entry.type === 'income' ? colors.income : colors.text },
        ]}
      >
        {formatSignedINR(entry.amount, entry.type)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  pressed: {
    opacity: 0.6,
  },
  left: {
    flex: 1,
    paddingRight: 12,
  },
  category: {
    fontSize: 16,
    fontWeight: '600',
  },
  meta: {
    fontSize: 12,
    marginTop: 2,
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
  },
});