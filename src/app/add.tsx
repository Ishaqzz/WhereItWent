import { useLocalSearchParams } from 'expo-router';

import { VoiceTestScreen } from '@/components/voice-test-screen';

/**
 * Target of the Quick Settings tile deep link: tracker://add?mic=1
 * Each tap opens this route, so a fresh mic session starts every time.
 */
export default function AddScreen() {
  const { mic } = useLocalSearchParams<{ mic?: string }>();
  return <VoiceTestScreen autoStart={mic === '1'} />;
}