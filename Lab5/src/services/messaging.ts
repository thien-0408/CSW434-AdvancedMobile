import {
  Linking,
  NativeModules,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import {
  deleteDoc,
  doc,
  getFirestore,
  serverTimestamp,
  setDoc,
} from '@react-native-firebase/firestore';
import {
  getInitialNotification,
  getMessaging,
  getToken,
  onMessage,
  onNotificationOpenedApp,
  onTokenRefresh,
  type RemoteMessage,
} from '@react-native-firebase/messaging';

export function registerDevice(
  userId: string,
  onError: (error: unknown) => void,
) {
  const messaging = getMessaging();
  const device = (token: string) =>
    doc(getFirestore(), 'users', userId, 'devices', token);
  let currentToken: string | undefined;
  let active = true;
  let pending = Promise.resolve();

  function syncToken(loadToken: () => Promise<string>) {
    pending = pending
      .then(async () => {
        if (!active) {
          return;
        }
        const nextToken = await loadToken();
        if (!active) {
          return;
        }
        if (currentToken && currentToken !== nextToken) {
          await deleteDoc(device(currentToken));
        }
        await setDoc(device(nextToken), { updatedAt: serverTimestamp() });
        currentToken = nextToken;
      })
      .catch(error => {
        if (active) {
          onError(error);
        }
      });
  }

  const unsubscribe = onTokenRefresh(messaging, token =>
    syncToken(async () => token),
  );
  syncToken(() => getToken(messaging));

  function stop() {
    if (active) {
      active = false;
      unsubscribe();
    }
  }

  return {
    ready: pending,
    stop,
    async unregister() {
      stop();
      await pending;
      const token =
        currentToken ?? (await getToken(messaging).catch(() => undefined));
      if (token) {
        await deleteDoc(device(token));
      }
    },
  };
}

export async function requestNotificationPermission() {
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );
  }
}

function notificationData(message: RemoteMessage | null, userId: string) {
  const data = message?.data;
  if (
    data?.userId === userId &&
    typeof data.noteId === 'string' &&
    data.noteId
  ) {
    return {
      noteId: data.noteId,
      tag: typeof data.tag === 'string' ? data.tag : data.noteId,
    };
  }
}

export function registerNotificationHandlers(
  userId: string,
  openNote: (id: string) => void,
) {
  const messaging = getMessaging();
  let active = true;

  const handleRemoteTap = (message: RemoteMessage | null) => {
    const data = notificationData(message, userId);
    if (active && data) {
      openNote(data.noteId);
    }
  };

  const handleLocalTap = (url: string | null | undefined) => {
    const match = url?.match(/^lab5:\/\/notes\/([^/]+)\/([^/]+)$/);
    if (active && match?.[1] === encodeURIComponent(userId)) {
      try {
        openNote(decodeURIComponent(match[2]));
      } catch (error) {
        console.warn('Could not open the note from the notification', error);
      }
    }
  };

  const stopForeground = onMessage(messaging, async message => {
    const data = notificationData(message, userId);
    if (active && data && message.notification) {
      NativeModules.NotificationModule.displayNotification(
        message.notification.title ?? 'Taking-Note',
        message.notification.body ?? 'Open Taking-Note to view your note.',
        userId,
        data.noteId,
        data.tag,
      );
    }
  });
  const stopRemoteTaps = onNotificationOpenedApp(messaging, handleRemoteTap);
  const localTaps = Linking.addEventListener('url', ({ url }) =>
    handleLocalTap(url),
  );

  Promise.allSettled([
    getInitialNotification(messaging).then(handleRemoteTap),
    Linking.getInitialURL().then(handleLocalTap),
  ]).then(results => {
    for (const result of results) {
      if (result.status === 'rejected') {
        console.warn('Could not open the initial notification', result.reason);
      }
    }
  });

  return () => {
    active = false;
    stopForeground();
    stopRemoteTaps();
    localTaps.remove();
  };
}
