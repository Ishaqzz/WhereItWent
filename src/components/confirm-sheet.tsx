// Confirm sheet (spec section 5.2): edit amount, type, category, payment,
// note and date. Nothing saves without pressing Save.
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { radius } from '@/constants/theme';
import type { Entry, PaymentMethod } from '@/lib/db';
import { formatINR } from '@/lib/money';
import { useTheme } from '@/hooks/use-theme';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/parser/keywords';
import { localDate, type EntryType, type ParsedEntry } from '@/parser/parse';

import { GlassSurface } from './glass';

export interface ConfirmInitial {
  type: EntryType;
  amountPaise: number | null;
  category: string;
  paymentMethod: PaymentMethod;
  note: string | null;
  occurredAt: string;
}

export interface ConfirmValue {
  type: EntryType;
  amount: number; // paise
  category: string;
  payment_method: PaymentMethod;
  note: string | null;
  occurred_at: string;
}

export function initialFromParsed(parsed: ParsedEntry): ConfirmInitial {
  return {
    type: parsed.type,
    amountPaise: parsed.amount,
    category: parsed.category,
    paymentMethod: parsed.paymentMethod,
    note: parsed.note,
    occurredAt: parsed.occurredAt,
  };
}

export function initialFromEntry(entry: Entry): ConfirmInitial {
  return {
    type: entry.type,
    amountPaise: entry.amount,
    category: entry.category,
    paymentMethod: entry.payment_method,
    note: entry.note,
    occurredAt: entry.occurred_at,
  };
}

type DateMode = 'today' | 'yesterday' | 'custom';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

interface ConfirmSheetProps {
  open: boolean;
  initial: ConfirmInitial | null;
  title?: string;
  onSave: (value: ConfirmValue) => void;
  onClose: () => void;
}

export function ConfirmSheet({
  open,
  initial,
  title = 'Add entry',
  onSave,
  onClose,
}: ConfirmSheetProps) {
  if (!open || !initial) {
    return null;
  }
  return (
    <ConfirmSheetBody
      key={JSON.stringify(initial)}
      initial={initial}
      title={title}
      onSave={onSave}
      onClose={onClose}
    />
  );
}

interface ConfirmSheetBodyProps {
  initial: ConfirmInitial;
  title: string;
  onSave: (value: ConfirmValue) => void;
  onClose: () => void;
}

function ConfirmSheetBody({
  initial,
  title,
  onSave,
  onClose,
}: ConfirmSheetBodyProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const progress = useSharedValue(0);

  const [type, setType] = useState<EntryType>(initial.type);
  const [amountText, setAmountText] = useState(
    initial.amountPaise != null ? String(initial.amountPaise / 100) : '',
  );
  const [category, setCategory] = useState(initial.category);
  const [payment, setPayment] = useState<PaymentMethod>(initial.paymentMethod);
  const [note, setNote] = useState(initial.note ?? '');
  const [dateMode, setDateMode] = useState<DateMode>(() => {
    const today = localDate(new Date());
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (initial.occurredAt === today) return 'today';
    if (initial.occurredAt === localDate(yesterday)) return 'yesterday';
    return 'custom';
  });
  const [customDate, setCustomDate] = useState(
    () => (DATE_RE.test(initial.occurredAt) ? initial.occurredAt : ''),
  );

  useEffect(() => {
    progress.value = withSpring(1, {
      damping: 26,
      stiffness: 220,
      overshootClamping: true,
    });
  }, [progress]);

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: `${(1 - progress.value) * 100}%` }],
  }));

  const amountPaise = (() => {
    const rupees = Number(amountText.replace(',', ''));
    if (!Number.isFinite(rupees) || rupees <= 0) return null;
    return Math.round(rupees * 100);
  })();

  const occurredAt = (() => {
    if (dateMode === 'today') return localDate(new Date());
    if (dateMode === 'yesterday') {
      const d = new Date();
      d.setDate(d.getDate() - 1);
      return localDate(d);
    }
    return DATE_RE.test(customDate) ? customDate : null;
  })();

  const categories =
    type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const canSave = amountPaise != null && occurredAt != null;

  const switchType = (next: EntryType) => {
    setType(next);
    const list = next === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!(list as readonly string[]).includes(category)) {
      setCategory('Other');
    }
  };

  const handleSave = () => {
    if (!canSave || amountPaise == null || occurredAt == null) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onSave({
      type,
      amount: amountPaise,
      category,
      payment_method: payment,
      note: note.trim() ? note.trim() : null,
      occurred_at: occurredAt,
    });
  };

  return (
    <Modal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <KeyboardAvoidingView behavior="padding">
          <Animated.View style={sheetStyle}>
            <GlassSurface
              corner={radius.sheet}
              style={[
                styles.sheet,
                { paddingBottom: insets.bottom + 16 },
              ]}
            >
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <Text style={[styles.title, { color: colors.text }]}>
                  {title}
                </Text>

                <View style={styles.rowChips}>
                  <Chip
                    label="Expense"
                    active={type === 'expense'}
                    onPress={() => switchType('expense')}
                  />
                  <Chip
                    label="Income"
                    active={type === 'income'}
                    onPress={() => switchType('income')}
                  />
                </View>

                <Text style={[styles.label, { color: colors.textSecondary }]}>
                  Amount (₹)
                </Text>
                <TextInput
                  value={amountText}
                  onChangeText={setAmountText}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor={colors.textSecondary}
                  style={[
                    styles.input,
                    {
                      color: colors.text,
                      borderColor: colors.glassBorder,
                    },
                  ]}
                />
                <Text style={[styles.preview, { color: colors.accent }]}>
                  {amountPaise != null
                    ? formatINR(amountPaise)
                    : 'Enter an amount — it never guesses'}
                </Text>

                <Text style={[styles.label, { color: colors.textSecondary }]}>
                  Category
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipsRow}
                >
                  {categories.map((c) => (
                    <Chip
                      key={c}
                      label={c}
                      active={category === c}
                      onPress={() => setCategory(c)}
                    />
                  ))}
                </ScrollView>

                <Text style={[styles.label, { color: colors.textSecondary }]}>
                  Payment
                </Text>
                <View style={styles.rowChips}>
                  <Chip
                    label="UPI"
                    active={payment === 'upi'}
                    onPress={() => setPayment('upi')}
                  />
                  <Chip
                    label="Cash"
                    active={payment === 'cash'}
                    onPress={() => setPayment('cash')}
                  />
                </View>

                <Text style={[styles.label, { color: colors.textSecondary }]}>
                  Note
                </Text>
                <TextInput
                  value={note}
                  onChangeText={setNote}
                  placeholder="optional"
                  placeholderTextColor={colors.textSecondary}
                  style={[
                    styles.input,
                    { color: colors.text, borderColor: colors.glassBorder },
                  ]}
                />

                <Text style={[styles.label, { color: colors.textSecondary }]}>
                  Date
                </Text>
                <View style={styles.rowChips}>
                  <Chip
                    label="Today"
                    active={dateMode === 'today'}
                    onPress={() => setDateMode('today')}
                  />
                  <Chip
                    label="Yesterday"
                    active={dateMode === 'yesterday'}
                    onPress={() => setDateMode('yesterday')}
                  />
                  <Chip
                    label="Custom"
                    active={dateMode === 'custom'}
                    onPress={() => setDateMode('custom')}
                  />
                </View>
                {dateMode === 'custom' && (
                  <TextInput
                    value={customDate}
                    onChangeText={setCustomDate}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={colors.textSecondary}
                    autoCapitalize="none"
                    style={[
                      styles.input,
                      { color: colors.text, borderColor: colors.glassBorder },
                    ]}
                  />
                )}

                <View style={styles.actions}>
                  <Pressable onPress={onClose} style={styles.cancel}>
                    <Text style={[styles.cancelText, { color: colors.textSecondary }]}>
                      Cancel
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={handleSave}
                    disabled={!canSave}
                    style={[
                      styles.save,
                      { backgroundColor: colors.accent },
                      !canSave && styles.saveDisabled,
                    ]}
                  >
                    <Text style={[styles.saveText, { color: colors.accentText }]}>
                      Save
                    </Text>
                  </Pressable>
                </View>
              </ScrollView>
            </GlassSurface>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

function Chip({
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
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '88%',
    paddingHorizontal: 20,
    paddingTop: 20,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    marginTop: 14,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 18,
  },
  preview: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: '600',
  },
  rowChips: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  chipsRow: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 16,
    marginTop: 24,
  },
  cancel: {
    padding: 8,
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
  },
  save: {
    borderRadius: radius.pill,
    paddingHorizontal: 32,
    paddingVertical: 12,
  },
  saveDisabled: {
    opacity: 0.4,
  },
  saveText: {
    fontSize: 16,
    fontWeight: '700',
  },
});