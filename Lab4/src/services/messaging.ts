import {
  Linking,
  NativeModules,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import {
  getInitialNotification,
  getMessaging,
  onMessage,
  onNotificationOpenedApp,
  subscribeToTopic,
  type RemoteMessage,
} from '@react-native-firebase/messaging';

const notesUrl = 'lab4://notes';

export async function initMessaging() {
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );
  }

  // Subscribe even if system alerts are currently disabled. The user can enable them later.
  await subscribeToTopic(getMessaging(), 'notes');
}

export function registerNotificationHandlers(openNotes: () => void) {
  const messaging = getMessaging();
  let active = true;

  const handleRemoteTap = (message: RemoteMessage | null) => {
    if (active && message?.data?.screen === 'Notes') {
      openNotes();
    }
  };

  const handleLocalTap = (url: string | null | undefined) => {
    if (active && url === notesUrl) {
      openNotes();
    }
  };

  const stopForeground = onMessage(messaging, async message => {
    if (message.data?.screen === 'Notes' && message.notification) {
      NativeModules.NotificationModule.displayNotification(
        message.notification.title ?? 'New Note Added',
        message.notification.body ?? 'Open Notes to read it.',
      );
    }
  });
  const stopRemoteTaps = onNotificationOpenedApp(messaging, handleRemoteTap);
  const localTaps = Linking.addEventListener('url', ({ url }) =>
    handleLocalTap(url),
  );

  getInitialNotification(messaging)
    .then(handleRemoteTap)
    .catch(error => {
      console.warn('Could not read the initial FCM notification', error);
    });
  Linking.getInitialURL()
    .then(handleLocalTap)
    .catch(error => {
      console.warn('Could not read the initial app link', error);
    });

  return () => {
    active = false;
    stopForeground();
    stopRemoteTaps();
    localTaps.remove();
  };
}
