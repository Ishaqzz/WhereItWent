// History (spec section 5.3): grouped by day, month filter, edit,
// delete with Undo.
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ConfirmSheet,
  initialFromEntry,
  type ConfirmValue,
} from '@/components/confirm-sheet';
import { EntryRow } from '@/components/entry-row';
import { useEntries, useUid } from '@/hooks/use-entries';
import { useTheme } from '@/hooks/use-theme';
import { addEntry, deleteEntry, updateEntry, type Entry } from '@/lib/db';
import { formatINR } from '@/lib/money';

export default function HistoryScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const uid = useUid();
  const { entries } = useEntries();

  const [month, setMonth] = useState<string>('all');
  const [editing, setEditing] = useState<Entry | null>(null);
  const [undoEntry, setUndoEntry] = useState<Entry | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (undoTimer.current) clearTimeout(undoTimer.current);
    };
  }, []);

  const months = useMemo(() => {
    const set = new Set(entries.map((e) => e.occurred_at.slice(0, 7)));
    return [...set].sort().reverse();
  }, [entries]);

  const groups = useMemo(() => {
    const filtered =
      month === 'all'
        ? entries
        : entries.filter((e) => e.occurred_at.startsWith(month));
    const map = new Map<string, Entry[]>();
    for (const entry of filtered) {
      const list = map.get(entry.occurred_at) ?? [];
      list.push(entry);
      map.set(entry.occurred_at, list);
    }
    return [...map.entries()];
  }, [entries, month]);

  const handleDelete = async (entry: Entry) => {
    if (!uid) return;
    await deleteEntry(uid, entry.id);
    setUndoEntry(entry);
    if (undoTimer.current) clearTimeout(undoTimer.current);
    undoTimer.current = setTimeout(() => setUndoEntry(null), 4000);
  };

  const handleUndo = async () => {
    if (!undoEntry || !uid) return;
    const { id: _id, created_at: _created, ...rest } = undoEntry;
    await addEntry(uid, rest);
    setUndoEntry(null);
    if (undoTimer.current) clearTimeout(undoTimer.current);
  };

  const handleSave = async (value: ConfirmValue) => {
    if (!editing || !uid) return;
    await updateEntry(uid, editing.id, value);
    setEditing(null);
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + 12, paddingHorizontal: 20 },
      ]}
    >
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={[styles.back, { color: colors.accent }]}>← Home</Text>
        </Pressable>
        <Text style={[styles.title, { color: colors.text }]}>History</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.monthsRow}
      >
        <MonthChip
          label="All"
          active={month === 'all'}
          onPress={() => setMonth('all')}
        />
        {months.map((m) => (
          <MonthChip
            key={m}
            label={m}
            active={month === m}
            onPress={() => setMonth(m)}
          />
        ))}
      </ScrollView>

      <ScrollView showsVerticalScrollIndicator={false}>
        {groups.length === 0 && (
          <Text style={[styles.empty, { color: colors.textSecondary }]}>
            No entries yet.
          </Text>
        )}
        {groups.map(([date, dayEntries]) => {
          const dayNet = dayEntries.reduce(
            (sum, e) =>
              sum + (e.type === 'income' ? e.amount : -e.amount),
            0,
          );
          return (
            <View key={date}>
              <View style={styles.dayHeader}>
                <Text style={[styles.dayText, { color: colors.textSecondary }]}>
                  {date}
                </Text>
                <Text
                  style={[
                    styles.dayTotal,
                    { color: dayNet >= 0 ? colors.income : colors.textSecondary },
                  ]}
                >
                  {formatINR(dayNet)}
                </Text>
              </View>
              {dayEntries.map((entry) => (
                <View key={entry.id} style={styles.rowWrap}>
                  <View style={styles.rowFlex}>
                    <EntryRow entry={entry} onPress={() => setEditing(entry)} />
                  </View>
                  <Pressable
                    onPress={() => handleDelete(entry)}
                    hitSlop={12}
                    style={styles.deleteBtn}
                  >
                    <Text style={{ color: colors.danger, fontSize: 16 }}>
                      🗑
                    </Text>
                  </Pressable>
                </View>
              ))}
            </View>
          );
        })}
      </ScrollView>

      {undoEntry && (
        <View
          style={[styles.undoBar, { backgroundColor: colors.surface }]}
        >
          <Text style={[styles.undoText, { color: colors.text }]}>
            Entry deleted
          </Text>
          <Pressable onPress={handleUndo} hitSlop={8}>
            <Text style={[styles.undoAction, { color: colors.accent }]}>
              Undo
            </Text>
          </Pressable>
        </View>
      )}

      <ConfirmSheet
        open={editing !== null}
        initial={editing ? initialFromEntry(editing) : null}
        title="Edit entry"
        onSave={handleSave}
        onClose={() => setEditing(null)}
      />
    </View>
  );
}

function MonthChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? colors.accent : 'transparent',
          borderColor: active ? colors.accent : colors.glassBorder,
        },
      ]}
    >
      <Text
        style={[
          styles.chipText,
          { color: active ? colors.accentText : colors.text },
        ]}
      >
        {label}
      </Text>
    </Pressable>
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
    marginBottom: 12,
  },
  back: {
    fontSize: 15,
    fontWeight: '600',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
  },
  headerSpacer: {
    width: 60,
  },
  monthsRow: {
    gap: 8,
    paddingBottom: 12,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 4,
  },
  dayText: {
    fontSize: 13,
    fontWeight: '600',
  },
  dayTotal: {
    fontSize: 13,
    fontWeight: '700',
  },
  rowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowFlex: {
    flex: 1,
  },
  deleteBtn: {
    paddingHorizontal: 8,
    paddingVertical: 12,
  },
  empty: {
    fontSize: 14,
    paddingVertical: 16,
  },
  undoBar: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 24,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  undoText: {
    fontSize: 14,
  },
  undoAction: {
    fontSize: 15,
    fontWeight: '700',
  },
});