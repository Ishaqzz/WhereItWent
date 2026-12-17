// Home (spec section 5.1): balance card, today's spend, recent entries,
// floating mic button, text box.
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ConfirmSheet,
  initialFromParsed,
  type ConfirmInitial,
  type ConfirmValue,
} from '@/components/confirm-sheet';
import { EntryRow } from '@/components/entry-row';
import { GlassSurface } from '@/components/glass';
import { MicButton } from '@/components/mic-button';
import { useEntries, useUid } from '@/hooks/use-entries';
import { useTheme } from '@/hooks/use-theme';
import { addEntry } from '@/lib/db';
import { formatINR } from '@/lib/money';
import { localDate, parse } from '@/parser/parse';

interface SheetState {
  initial: ConfirmInitial;
  rawText: string;
  source: 'text' | 'voice';
}

export default function HomeScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const uid = useUid();
  const { entries } = useEntries();

  const [text, setText] = useState('');
  const [sheet, setSheet] = useState<SheetState | null>(null);

  const { net, todaySpend } = useMemo(() => {
    const today = localDate(new Date());
    let income = 0;
    let expense = 0;
    let spendToday = 0;
    for (const entry of entries) {
      if (entry.type === 'income') income += entry.amount;
      else {
        expense += entry.amount;
        if (entry.occurred_at === today) spendToday += entry.amount;
      }
    }
    return { net: income - expense, todaySpend: spendToday };
  }, [entries]);

  const recent = entries.slice(0, 5);

  const submitText = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setSheet({
      initial: initialFromParsed(parse(trimmed, new Date())),
      rawText: trimmed,
      source: 'text',
    });
  };

  const handleSave = async (value: ConfirmValue) => {
    if (!sheet || !uid) return;
    await addEntry(uid, {
      ...value,
      raw_text: sheet.rawText,
      source: sheet.source,
    });
    setSheet(null);
    setText('');
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + 12, paddingHorizontal: 20 },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.brand, { color: colors.text }]}>WhereItWent</Text>
        <View style={styles.headerActions}>
          <Pressable onPress={() => router.push('/history')}>
            <Text style={[styles.headerLink, { color: colors.accent }]}>
              History
            </Text>
          </Pressable>
          <Pressable onPress={() => router.push('/settings')}>
            <Text style={[styles.headerLink, { color: colors.accent }]}>
              Settings
            </Text>
          </Pressable>
        </View>
      </View>

      <GlassSurface style={styles.balanceCard}>
        <Text style={[styles.balanceLabel, { color: colors.textSecondary }]}>
          Balance
        </Text>
        <Text style={[styles.balanceValue, { color: colors.text }]}>
          {formatINR(net)}
        </Text>
        <Text style={[styles.todayText, { color: colors.textSecondary }]}>
          Today · {formatINR(todaySpend)}
        </Text>
      </GlassSurface>

      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
        Recent
      </Text>
      <ScrollView style={styles.recent} showsVerticalScrollIndicator={false}>
        {recent.length === 0 && (
          <Text style={[styles.empty, { color: colors.textSecondary }]}>
            Nothing yet. Speak or type your first entry.
          </Text>
        )}
        {recent.map((entry) => (
          <EntryRow key={entry.id} entry={entry} />
        ))}
      </ScrollView>

      <View style={[styles.inputRow, { paddingBottom: insets.bottom + 12 }]}>
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={submitText}
          placeholder="spent 120 on lunch"
          placeholderTextColor={colors.textSecondary}
          returnKeyType="done"
          style={[
            styles.input,
            { color: colors.text, borderColor: colors.glassBorder },
          ]}
        />
        <Pressable
          onPress={submitText}
          style={[styles.addBtn, { backgroundColor: colors.accent }]}
        >
          <Text style={[styles.addBtnText, { color: colors.accentText }]}>
            Add
          </Text>
        </Pressable>
      </View>

      <View style={[styles.micWrap, { bottom: insets.bottom + 84 }]}>
        <MicButton
          listening={false}
          onPress={() => router.push({ pathname: '/add', params: { mic: '1' } })}
        />
      </View>

      <ConfirmSheet
        open={sheet !== null}
        initial={sheet?.initial ?? null}
        onSave={handleSave}
        onClose={() => setSheet(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  brand: {
    fontSize: 20,
    fontWeight: '800',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 16,
  },
  headerLink: {
    fontSize: 15,
    fontWeight: '600',
  },
  balanceCard: {
    padding: 24,
  },
  balanceLabel: {
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  balanceValue: {
    fontSize: 44,
    fontWeight: '800',
    marginTop: 6,
  },
  todayText: {
    fontSize: 14,
    marginTop: 8,
  },
  sectionLabel: {
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 20,
    marginBottom: 4,
  },
  recent: {
    flex: 1,
  },
  empty: {
    fontSize: 14,
    paddingVertical: 16,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 12,
    fontSize: 16,
  },
  addBtn: {
    borderRadius: 999,
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  addBtnText: {
    fontSize: 16,
    fontWeight: '700',
  },
  micWrap: {
    position: 'absolute',
    right: 20,
  },
});