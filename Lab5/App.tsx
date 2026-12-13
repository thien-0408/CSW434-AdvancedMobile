import React, { useCallback, useEffect, useRef, useState } from 'react';
import { getApps } from '@react-native-firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signOut,
  type User,
} from '@react-native-firebase/auth';
import {
  createNavigationContainerRef,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  ActivityIndicator,
  Alert,
  StatusBar,
  StyleSheet,
  Text,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import LoginScreen from './src/screens/LoginScreen';
import NoteScreen from './src/screens/NoteScreen';
import NotesScreen from './src/screens/NotesScreen';
import { clearGoogleSession } from './src/services/auth';
import {
  registerDevice,
  registerNotificationHandlers,
  requestNotificationPermission,
} from './src/services/messaging';
import { palette } from './src/theme';

export type RootStackParamList = {
  Notes: undefined;
  NewNote: undefined;
  NoteDetails: { noteId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: palette.background,
    card: palette.background,
    primary: palette.accent,
    text: palette.text,
  },
};

function SignedInApp({ user }: { user: User }) {
  const [navigationRef] = useState(() =>
    createNavigationContainerRef<RootStackParamList>(),
  );
  const pendingNote = useRef<string>(null);
  const registration = useRef<ReturnType<typeof registerDevice>>(null);
  const [registrationError, setRegistrationError] = useState(false);
  const [deviceAttempt, setDeviceAttempt] = useState(0);
  const [loggingOut, setLoggingOut] = useState(false);
  const logoutInProgress = useRef(false);

  const openNote = useCallback(
    (noteId: string) => {
      if (navigationRef.isReady()) {
        navigationRef.navigate('NoteDetails', { noteId });
      } else {
        pendingNote.current = noteId;
      }
    },
    [navigationRef],
  );

  useEffect(
    () => registerNotificationHandlers(user.uid, openNote),
    [openNote, user.uid],
  );

  useEffect(() => {
    requestNotificationPermission().catch(error =>
      console.warn('Could not request notifications permission', error),
    );
  }, []);

  useEffect(() => {
    const device = registerDevice(user.uid, error => {
      setRegistrationError(true);
      console.warn(
        'Could not register this device for push notifications',
        error,
      );
    });
    registration.current = device;
    return () => {
      registration.current = null;
      device.stop();
    };
  }, [deviceAttempt, user.uid]);

  function retryDevice() {
    setRegistrationError(false);
    setDeviceAttempt(value => value + 1);
  }

  async function logout() {
    if (logoutInProgress.current) {
      return;
    }
    logoutInProgress.current = true;
    setLoggingOut(true);
    try {
      await registration.current?.unregister();
      if (
        user.providerData.some(provider => provider.providerId === 'google.com')
      ) {
        await clearGoogleSession();
      }
      await signOut(getAuth());
    } catch (error) {
      retryDevice();
      Alert.alert(
        'Could not sign out',
        error instanceof Error ? error.message : 'Try again.',
      );
    } finally {
      logoutInProgress.current = false;
      setLoggingOut(false);
    }
  }

  return (
    <NavigationContainer
      ref={navigationRef}
      theme={theme}
      onReady={() => {
        const noteId = pendingNote.current;
        if (noteId) {
          pendingNote.current = null;
          openNote(noteId);
        }
      }}
    >
      <Stack.Navigator screenOptions={{ headerShadowVisible: false }}>
        <Stack.Screen name="Notes" options={{ headerShown: false }}>
          {props => (
            <NotesScreen
              {...props}
              user={user}
              onLogout={logout}
              loggingOut={loggingOut}
              retryDevice={registrationError ? retryDevice : undefined}
            />
          )}
        </Stack.Screen>
        <Stack.Screen name="NewNote" options={{ title: 'New note' }}>
          {props => (
            <NoteScreen
              navigation={props.navigation}
              userId={user.uid}
              beforeCreate={() => registration.current?.ready}
            />
          )}
        </Stack.Screen>
        <Stack.Screen
          name="NoteDetails"
          getId={({ params }) => params.noteId}
          options={{ title: 'Note details' }}
        >
          {props => (
            <NoteScreen
              key={props.route.params.noteId}
              navigation={props.navigation}
              userId={user.uid}
              noteId={props.route.params.noteId}
            />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

function AuthGate() {
  const [user, setUser] = useState<User | null | undefined>();

  useEffect(() => onAuthStateChanged(getAuth(), setUser), []);

  if (user === undefined) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator
          accessibilityLabel="Checking sign-in"
          color={palette.accent}
        />
      </SafeAreaView>
    );
  }
  return user ? <SignedInApp key={user.uid} user={user} /> : <LoginScreen />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      {getApps().length ? (
        <AuthGate />
      ) : (
        <SafeAreaView style={styles.center}>
          <Text accessibilityRole="header" style={styles.title}>
            Set up Firebase
          </Text>
          <Text style={styles.setupText}>
            Add google-services.json to android/app and rebuild Taking-Note.
          </Text>
        </SafeAreaView>
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: palette.background,
    padding: 28,
    gap: 10,
  },
  title: { color: palette.text, fontSize: 24, fontWeight: '700' },
  setupText: { color: palette.muted, fontSize: 16, textAlign: 'center' },
});
