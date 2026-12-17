// Settings (spec section 5.4): theme, export CSV, add tile guide,
// version, check for update.
import Constants from 'expo-constants';
import * as Sharing from 'expo-sharing';
import * as Updates from 'expo-updates';
import { File, Paths } from 'expo-file-system';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useRouter } from 'expo-router';

import { useEntries } from '@/hooks/use-entries';
import { useTheme, type ThemeMode } from '@/hooks/use-theme';
import { localDate } from '@/parser/parse';

function csvField(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export default function SettingsScreen() {
  const { colors, mode, setMode } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { entries } = useEntries();
  const [message, setMessage] = useState<string | null>(null);

  const exportCsv = async () => {
    const header =
      'date,type,amount_paise,category,payment,note,source,raw_text';
    const rows = entries.map((e) =>
      [
        e.occurred_at,
        e.type,
        String(e.amount),
        e.category,
        e.payment_method,
        e.note ?? '',
        e.source,
        e.raw_text ?? '',
      ]
        .map(csvField)
        .join(','),
    );
    const csv = [header, ...rows].join('\n');
    const file = new File(Paths.cache, `whereitwent-${localDate(new Date())}.csv`);
    if (file.exists) {
      await file.delete();
    }
    await file.write(csv);
    await Sharing.shareAsync(file.uri);
  };

  const checkForUpdate = async () => {
    try {
      const result = await Updates.checkForUpdateAsync();
      setMessage(
        result.isAvailable
          ? 'An update is available. Restart the app to apply it.'
          : 'You are on the latest version.',
      );
    } catch {
      setMessage('Could not check for updates (offline?).');
    }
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
        <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Theme
        </Text>
        <View style={styles.rowChips}>
          {(['system', 'light', 'dark'] as ThemeMode[]).map((m) => (
            <Pressable
              key={m}
              onPress={() => setMode(m)}
              style={[
                styles.chip,
                {
                  backgroundColor: mode === m ? colors.accent : 'transparent',
                  borderColor:
                    mode === m ? colors.accent : colors.glassBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: mode === m ? colors.accentText : colors.text },
                ]}
              >
                {m[0].toUpperCase() + m.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Export
        </Text>
        <Pressable
          onPress={exportCsv}
          style={[styles.button, { backgroundColor: colors.accent }]}
        >
          <Text style={[styles.buttonText, { color: colors.accentText }]}>
            Export CSV ({entries.length} entries)
          </Text>
        </Pressable>

        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Quick Settings tile
        </Text>
        <Text style={[styles.guide, { color: colors.text }]}>
          Swipe down twice → tap the pencil (edit) → drag &quot;WhereItWent&quot;
          into the quick settings tiles. Android does not allow apps to add a
          tile for you, so this one tap is manual.
        </Text>

        <Text style={[styles.label, { color: colors.textSecondary }]}>
          About
        </Text>
        <Text style={[styles.guide, { color: colors.textSecondary }]}>
          Version {Constants.expoConfig?.version ?? '1.0.0'}
        </Text>
        <Pressable
          onPress={checkForUpdate}
          style={[styles.button, { backgroundColor: colors.surface }]}
        >
          <Text style={[styles.buttonText, { color: colors.text }]}>
            Check for update
          </Text>
        </Pressable>
        {message ? (
          <Text style={[styles.message, { color: colors.textSecondary }]}>
            {message}
          </Text>
        ) : null}
      </ScrollView>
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
  label: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 20,
    marginBottom: 8,
  },
  rowChips: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  button: {
    borderRadius: 999,
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  guide: {
    fontSize: 14,
    lineHeight: 21,
  },
  message: {
    fontSize: 13,
    marginTop: 10,
  },
});