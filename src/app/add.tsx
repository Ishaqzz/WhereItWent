// Voice capture screen. Opened by the Quick Settings tile
// (tracker://add?mic=1) or from Home. Shows the live transcript; on the
// final result it parses and opens the Confirm sheet (spec sections 5.2, 6).
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ConfirmSheet,
  initialFromParsed,
  type ConfirmValue,
} from '@/components/confirm-sheet';
import { MicButton } from '@/components/mic-button';
import { useUid } from '@/hooks/use-entries';
import { useTheme } from '@/hooks/use-theme';
import { useVoiceRecognition } from '@/hooks/use-voice-recognition';
import { addEntry } from '@/lib/db';
import { parse } from '@/parser/parse';

export default function AddScreen() {
  const { mic } = useLocalSearchParams<{ mic?: string }>();
  const autoStart = mic === '1';
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const uid = useUid();
  const voice = useVoiceRecognition();
  const [sheetOpen, setSheetOpen] = useState(false);
  const openedRef = useRef(false);

  useEffect(() => {
    if (autoStart) {
      voice.start();
    }
    // Only on mount: the tile starts a fresh mic session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  // Recognition ended with a final transcript -> parse + Confirm sheet.
  useEffect(() => {
    if (!voice.listening && voice.finalTranscript && !openedRef.current) {
      openedRef.current = true;
      setSheetOpen(true);
    }
  }, [voice.listening, voice.finalTranscript]);

  const handleStart = () => {
    openedRef.current = false;
    voice.start();
  };

  const parsed = voice.finalTranscript
    ? parse(voice.finalTranscript, new Date())
    : null;

  const handleSave = async (value: ConfirmValue) => {
    if (!uid) return;
    await addEntry(uid, {
      ...value,
      raw_text: voice.finalTranscript,
      source: 'voice',
    });
    setSheetOpen(false);
    router.back();
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + 24, paddingHorizontal: 20 },
      ]}
    >
      <Text style={[styles.title, { color: colors.text }]}>Speak an entry</Text>
      <Text style={[styles.status, { color: colors.textSecondary }]}>
        {voice.listening
          ? 'Listening… speak now'
          : voice.finalTranscript
            ? 'Tap the mic to try again'
            : 'Tap the mic and speak'}
      </Text>

      <View
        style={[
          styles.transcriptBox,
          { backgroundColor: colors.surface },
        ]}
      >
        <Text style={[styles.transcript, { color: colors.text }]}>
          {voice.finalTranscript}
          {voice.interimTranscript ? ` ${voice.interimTranscript}` : ''}
        </Text>
        {!voice.finalTranscript && !voice.interimTranscript && (
          <Text style={[styles.placeholder, { color: colors.textSecondary }]}>
            e.g. &quot;spent 120 on lunch&quot; or &quot;amma 500
            kuduthanga&quot;
          </Text>
        )}
      </View>

      {voice.error ? (
        <Text style={[styles.error, { color: colors.danger }]}>{voice.error}</Text>
      ) : null}

      <View style={styles.micWrap}>
        <MicButton
          listening={voice.listening}
          onPress={voice.listening ? voice.stop : handleStart}
          size={112}
        />
      </View>

      <Pressable onPress={() => router.back()} style={styles.typeInstead}>
        <Text style={[styles.typeInsteadText, { color: colors.textSecondary }]}>
          Type instead
        </Text>
      </Pressable>

      <ConfirmSheet
        open={sheetOpen && parsed != null}
        initial={parsed ? initialFromParsed(parsed) : null}
        title="Confirm entry"
        onSave={handleSave}
        onClose={() => {
          setSheetOpen(false);
          router.back();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  status: {
    fontSize: 15,
  },
  transcriptBox: {
    minHeight: 120,
    borderRadius: 16,
    padding: 16,
  },
  transcript: {
    fontSize: 18,
    lineHeight: 26,
  },
  placeholder: {
    fontSize: 14,
  },
  error: {
    fontSize: 14,
  },
  micWrap: {
    alignItems: 'center',
    marginTop: 'auto',
    marginBottom: 24,
  },
  typeInstead: {
    alignSelf: 'center',
    paddingBottom: 16,
    padding: 8,
  },
  typeInsteadText: {
    fontSize: 15,
    fontWeight: '600',
  },
});