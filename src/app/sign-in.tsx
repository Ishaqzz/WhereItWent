import {
  GoogleAuthProvider,
  getAuth,
  signInWithCredential,
} from '@react-native-firebase/auth';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  GoogleOneTapSignIn,
  isNoSavedCredentialFoundResponse,
  isSuccessResponse,
} from 'react-native-nitro-google-signin';

import { GlassSurface } from '@/components/glass';
import { useTheme } from '@/hooks/use-theme';

// Configure once per app launch. `autoDetect` reads the web client id from
// google-services.json (native `default_web_client_id`).
GoogleOneTapSignIn.configure({ webClientId: 'autoDetect' });

export default function SignInScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onGooglePress = async () => {
    setBusy(true);
    setError(null);
    try {
      await GoogleOneTapSignIn.checkPlayServices();

      // Low-friction path first (authorized accounts only), then the full picker.
      let response = await GoogleOneTapSignIn.signIn();
      if (isNoSavedCredentialFoundResponse(response)) {
        response = await GoogleOneTapSignIn.createAccount();
      }

      if (!isSuccessResponse(response)) {
        setError(
          response.type === 'cancelled'
            ? 'Sign-in cancelled.'
            : 'Sign-in failed. Try again.',
        );
        return;
      }

      const idToken = response.data?.idToken;
      if (!idToken) {
        setError('Google did not return an ID token.');
        return;
      }

      const credential = GoogleAuthProvider.credential(idToken);
      await signInWithCredential(getAuth(), credential);
      // The auth listener in the root layout navigates into the app.
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32 },
      ]}
    >
      <GlassSurface style={styles.card}>
        <Text style={[styles.title, { color: colors.text }]}>WhereItWent</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Sign in once to keep your entries safe.
        </Text>

        <Pressable
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: colors.accent },
            pressed && styles.buttonPressed,
            busy && styles.buttonDisabled,
          ]}
          disabled={busy}
          onPress={onGooglePress}
        >
          <Text style={[styles.buttonText, { color: colors.accentText }]}>
            {busy ? 'Signing in…' : 'Sign in with Google'}
          </Text>
        </Pressable>

        {error ? (
          <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
        ) : null}
      </GlassSurface>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    padding: 28,
    alignItems: 'center',
    gap: 16,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
  },
  button: {
    borderRadius: 999,
    paddingHorizontal: 32,
    paddingVertical: 14,
    marginTop: 8,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  error: {
    fontSize: 14,
    textAlign: 'center',
  },
});