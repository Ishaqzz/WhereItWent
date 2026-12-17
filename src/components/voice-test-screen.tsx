import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/constants/theme';
import { useVoiceRecognition } from '@/hooks/use-voice-recognition';

interface VoiceTestScreenProps {
  /** Start listening as soon as the screen opens (used by the Quick Settings tile). */
  autoStart?: boolean;
}

export function VoiceTestScreen({ autoStart = false }: VoiceTestScreenProps) {
  const insets = useSafeAreaInsets();
  const {
    listening,
    interimTranscript,
    finalTranscript,
    error,
    start,
    stop,
  } = useVoiceRecognition();

  useEffect(() => {
    if (autoStart) {
      start();
    }
  }, [autoStart, start]);

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
      ]}
    >
      <Text style={styles.title}>Voice test</Text>
      <Text style={styles.status}>
        {listening ? 'Listening… speak now' : 'Tap the mic and speak'}
      </Text>

      <View style={styles.transcriptBox}>
        {!!finalTranscript || !!interimTranscript ? (
          <Text style={styles.transcript}>
            {finalTranscript}
            {interimTranscript ? ` ${interimTranscript}` : ''}
          </Text>
        ) : (
          <Text style={styles.placeholder}>Your words will appear here</Text>
        )}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable
        style={({ pressed }) => [
          styles.mic,
          pressed && styles.micPressed,
          listening && styles.micActive,
        ]}
        onPress={() => (listening ? stop() : start())}
      >
        <Text style={styles.micText}>{listening ? 'Stop' : 'Mic'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 20,
    gap: 16,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '700',
  },
  status: {
    color: colors.textSecondary,
    fontSize: 15,
  },
  transcriptBox: {
    minHeight: 120,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
  },
  transcript: {
    color: colors.text,
    fontSize: 18,
    lineHeight: 26,
  },
  placeholder: {
    color: colors.textSecondary,
    fontSize: 15,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  mic: {
    alignSelf: 'center',
    marginTop: 'auto',
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micPressed: {
    opacity: 0.8,
  },
  micActive: {
    backgroundColor: colors.danger,
  },
  micText: {
    color: colors.background,
    fontSize: 18,
    fontWeight: '700',
  },
});