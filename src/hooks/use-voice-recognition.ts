import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';
import { useCallback, useState } from 'react';

export interface UseVoiceRecognitionResult {
  listening: boolean;
  interimTranscript: string;
  finalTranscript: string;
  error: string | null;
  start: () => Promise<boolean>;
  stop: () => void;
  abort: () => void;
}

/**
 * Wraps expo-speech-recognition for the Tracker voice flow:
 * check that a recognition service exists, then ask for mic permission,
 * then listen with `en-IN` and interim results.
 */
export function useVoiceRecognition(): UseVoiceRecognitionResult {
  const [listening, setListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  useSpeechRecognitionEvent('start', () => {
    setListening(true);
  });

  useSpeechRecognitionEvent('end', () => {
    setListening(false);
    setInterimTranscript('');
  });

  useSpeechRecognitionEvent('result', (event) => {
    const text = event.results[0]?.transcript ?? '';
    if (!text) {
      return;
    }
    if (event.isFinal) {
      setFinalTranscript((prev) => (prev ? `${prev} ${text}` : text));
      setInterimTranscript('');
    } else {
      setInterimTranscript(text);
    }
  });

  useSpeechRecognitionEvent('nomatch', () => {
    setError("Didn't catch that. Try again.");
  });

  useSpeechRecognitionEvent('error', (event) => {
    setError(describeError(event.error, event.message));
  });

  const start = useCallback(async () => {
    setError(null);

    // Spec: check that a recognition service exists, then ask for mic permission.
    if (!ExpoSpeechRecognitionModule.isRecognitionAvailable()) {
      setError('No speech recognition service found on this device.');
      return false;
    }

    const permission =
      await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!permission.granted) {
      setError('Microphone permission is needed to speak.');
      return false;
    }

    setFinalTranscript('');
    setInterimTranscript('');
    ExpoSpeechRecognitionModule.start({
      lang: 'en-IN',
      interimResults: true,
      continuous: false,
    });
    return true;
  }, []);

  const stop = useCallback(() => {
    ExpoSpeechRecognitionModule.stop();
  }, []);

  const abort = useCallback(() => {
    ExpoSpeechRecognitionModule.abort();
  }, []);

  return {
    listening,
    interimTranscript,
    finalTranscript,
    error,
    start,
    stop,
    abort,
  };
}

function describeError(code: string, message: string): string {
  switch (code) {
    case 'not-allowed':
      return 'Microphone permission was denied.';
    case 'no-speech':
    case 'speech-timeout':
      return "Didn't hear anything. Try again.";
    case 'network':
      return 'Network error — speech recognition needs internet.';
    case 'audio-capture':
      return 'Microphone could not be used.';
    case 'language-not-supported':
      return 'English (India) is not supported on this device.';
    case 'service-not-allowed':
      return 'Speech recognition service is unavailable.';
    default:
      return `Speech error: ${message || code}`;
  }
}