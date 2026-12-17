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

import { colors } from '@/constants/theme';

// Configure once per app launch. `autoDetect` reads the web client id from
// google-services.json (native `default_web_client_id`).
GoogleOneTapSignIn.configure({ webClientId: 'autoDetect' });

export default function SignInScreen() {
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
      <Text style={styles.title}>WhereItWent</Text>
      <Text style={styles.subtitle}>Sign in once to keep your entries safe.</Text>

      <Pressable
        style={({ pressed }) => [
          styles.button,
          pressed && styles.buttonPressed,
          busy && styles.buttonDisabled,
        ]}
        disabled={busy}
        onPress={onGooglePress}
      >
        <Text style={styles.buttonText}>
          {busy ? 'Signing in…' : 'Sign in with Google'}
        </Text>
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 20,
  },
  title: {
    color: colors.text,
    fontSize: 40,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 15,
    textAlign: 'center',
  },
  button: {
    backgroundColor: colors.accent,
    borderRadius: 999,
    paddingHorizontal: 32,
    paddingVertical: 14,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: '700',
  },
  error: {
    color: colors.danger,
    fontSize: 14,
    textAlign: 'center',
  },
});