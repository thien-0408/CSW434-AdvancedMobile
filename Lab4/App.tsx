import React, { useCallback, useEffect, useRef } from 'react';
import {
  createNavigationContainerRef,
  DefaultTheme,
  NavigationContainer,
  StackActions,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import AddNoteScreen from './src/screens/AddNoteScreen';
import NotesScreen from './src/screens/NotesScreen';
import {
  initMessaging,
  registerNotificationHandlers,
} from './src/services/messaging';
import { palette } from './src/theme';

export type RootStackParamList = { Notes: undefined; AddNote: undefined };

const Stack = createNativeStackNavigator<RootStackParamList>();
const navigationRef = createNavigationContainerRef<RootStackParamList>();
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

export default function App() {
  const pendingTap = useRef(false);

  const showNotes = useCallback(() => {
    if (!navigationRef.isReady()) {
      pendingTap.current = true;
      return;
    }

    pendingTap.current = false;
    if (navigationRef.getCurrentRoute()?.name !== 'Notes') {
      navigationRef.dispatch(StackActions.popTo('Notes'));
    }
  }, []);

  useEffect(() => {
    const stopNotifications = registerNotificationHandlers(showNotes);
    initMessaging().catch(error =>
      console.warn('Could not subscribe to note notifications', error),
    );
    return stopNotifications;
  }, [showNotes]);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <NavigationContainer
        ref={navigationRef}
        theme={theme}
        onReady={() => {
          if (pendingTap.current) {
            showNotes();
          }
        }}
      >
        <Stack.Navigator screenOptions={{ headerShadowVisible: false }}>
          <Stack.Screen
            name="Notes"
            component={NotesScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="AddNote"
            component={AddNoteScreen}
            options={{ title: 'New note' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
