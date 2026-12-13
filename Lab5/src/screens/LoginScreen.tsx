import React, { useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  getAuth,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from '@react-native-firebase/auth';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { signInWithGoogle } from '../services/auth';
import { palette } from '../theme';

type Action = 'account' | 'reset' | 'google';

export default function LoginScreen() {
  const [registering, setRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<Action>();
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const working = useRef(false);

  async function run(action: Action) {
    if (working.current) {
      return;
    }
    const address = email.trim();
    setError('');
    setStatus('');
    if (action !== 'google' && !address) {
      setError('Enter your email address.');
      return;
    }
    if (action === 'account' && !password) {
      setError('Enter your password.');
      return;
    }
    working.current = true;
    setBusy(action);
    try {
      if (action === 'google') {
        await signInWithGoogle();
      } else if (action === 'reset') {
        await sendPasswordResetEmail(getAuth(), address);
        setStatus(
          'If this email is registered, check your inbox for a reset link.',
        );
      } else if (registering) {
        await createUserWithEmailAndPassword(getAuth(), address, password);
      } else {
        await signInWithEmailAndPassword(getAuth(), address, password);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not authenticate. Try again.',
      );
    } finally {
      working.current = false;
      setBusy(undefined);
    }
  }

  const submitLabel = registering ? 'Register' : 'Sign in';
  const disabled = !!busy;

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text accessibilityRole="header" style={styles.title}>
          Welcome
        </Text>
        <Text style={styles.subtitle}>Taking-Note</Text>
        <TextInput
          accessibilityLabel="Email"
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={palette.muted}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          editable={!disabled}
        />
        <TextInput
          accessibilityLabel="Password"
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={palette.muted}
          autoCapitalize="none"
          autoComplete={registering ? 'new-password' : 'current-password'}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          editable={!disabled}
          onSubmitEditing={() => run('account')}
        />
        {!registering && (
          <Pressable
            accessibilityRole="button"
            disabled={disabled}
            onPress={() => run('reset')}
            style={styles.forgot}
          >
            <Text style={styles.link}>
              {busy === 'reset' ? 'Sending…' : 'Forgot password?'}
            </Text>
          </Pressable>
        )}
        {!!error && (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        )}
        {!!status && (
          <Text accessibilityLiveRegion="polite" style={styles.status}>
            {status}
          </Text>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={submitLabel}
          accessibilityState={{ busy: busy === 'account', disabled }}
          disabled={disabled}
          style={[styles.submit, disabled && styles.disabled]}
          onPress={() => run('account')}
        >
          {busy === 'account' ? (
            <ActivityIndicator color={palette.paper} />
          ) : (
            <Text style={styles.submitLabel}>{submitLabel}</Text>
          )}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          style={styles.toggle}
          onPress={() => {
            setRegistering(value => !value);
            setError('');
            setStatus('');
          }}
        >
          <Text style={styles.link}>
            {registering
              ? 'Already have an account? Sign in'
              : 'Create an account'}
          </Text>
        </Pressable>
        <View style={styles.divider} />
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ busy: busy === 'google', disabled }}
          disabled={disabled}
          style={[styles.google, disabled && styles.disabled]}
          onPress={() => run('google')}
        >
          <Text style={styles.googleLabel}>
            {busy === 'google' ? 'Connecting…' : 'Continue with Google'}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 30,
    paddingVertical: 24,
    gap: 14,
  },
  title: {
    fontSize: 38,
    fontWeight: '700',
    color: palette.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 17,
    color: palette.muted,
    textAlign: 'center',
    marginBottom: 24,
  },
  input: {
    backgroundColor: palette.paper,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 14,
    minHeight: 54,
    paddingHorizontal: 14,
    fontSize: 16,
    color: palette.text,
  },
  forgot: { alignSelf: 'flex-end', minHeight: 44, justifyContent: 'center' },
  link: { fontWeight: '600', color: palette.accent, textAlign: 'center' },
  error: { color: palette.error },
  status: { color: palette.text },
  submit: {
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: palette.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitLabel: { color: palette.paper, fontSize: 17, fontWeight: '700' },
  disabled: { opacity: 0.55 },
  toggle: { minHeight: 44, justifyContent: 'center' },
  divider: { height: 1, backgroundColor: palette.border, marginVertical: 4 },
  google: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.paper,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleLabel: { color: palette.text, fontSize: 16, fontWeight: '600' },
});
