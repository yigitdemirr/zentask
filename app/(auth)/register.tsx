/**
 * Registration screen (extended criterion B).
 * Email + password with min-length validation (Firebase/Supabase require 6).
 */
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { validateCredentials } from '@/utils/validation';
import { colors, radius, spacing, typography } from '@/constants/theme';

export default function RegisterScreen() {
  const { signUp, loading, error, clearError } = useAuthStore();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleRegister = async () => {
    clearError();
    setInfo(null);
    const result = validateCredentials(email, password);
    if (!result.valid) {
      setLocalError(result.error);
      return;
    }
    setLocalError(null);
    const ok = await signUp(email, password);
    if (ok) {
      // Depending on Supabase email-confirmation settings, the user may need
      // to verify their email. We surface a clear message either way.
      setInfo('Account created. If asked, confirm your email, then sign in.');
      setTimeout(() => router.replace('/(auth)/login'), 1500);
    }
  };

  const shownError = localError ?? error;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <View style={styles.container}>
          <Text style={styles.brand}>Create account</Text>
          <Text style={styles.tagline}>Start organizing in seconds.</Text>

          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <TextInput
              style={styles.input}
              placeholder="Password (min 6 characters)"
              placeholderTextColor={colors.textMuted}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            {shownError ? <Text style={styles.error}>{shownError}</Text> : null}
            {info ? <Text style={styles.info}>{info}</Text> : null}

            <Pressable
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
                loading && styles.buttonDisabled,
              ]}
              onPress={handleRegister}
              disabled={loading}
            >
              <Text style={styles.buttonText}>
                {loading ? 'Creating…' : 'Create account'}
              </Text>
            </Pressable>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <Link href="/(auth)/login" style={styles.linkText}>
                Sign in
              </Link>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  container: { flex: 1, justifyContent: 'center', padding: spacing.xl },
  brand: { ...typography.display, color: colors.textPrimary, textAlign: 'center' },
  tagline: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
  form: { gap: spacing.md },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.textPrimary,
    ...typography.body,
    borderWidth: 1,
    borderColor: colors.border,
  },
  error: { ...typography.caption, color: colors.danger },
  info: { ...typography.caption, color: colors.success },
  button: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
  },
  buttonPressed: { backgroundColor: colors.accentDark },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { ...typography.heading, color: colors.textPrimary },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.md },
  footerText: { ...typography.body, color: colors.textMuted },
  linkText: { ...typography.body, color: colors.accent, fontWeight: '600' },
});
