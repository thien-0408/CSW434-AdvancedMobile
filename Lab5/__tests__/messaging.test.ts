import { Linking, NativeModules } from 'react-native';
import {
  getInitialNotification,
  onMessage,
  onNotificationOpenedApp,
} from '@react-native-firebase/messaging';
import { registerNotificationHandlers } from '../src/services/messaging';

jest.mock('@react-native-firebase/firestore', () => ({}));
jest.mock('@react-native-firebase/messaging', () => ({
  getMessaging: jest.fn(),
  getInitialNotification: jest.fn(),
  onMessage: jest.fn(),
  onNotificationOpenedApp: jest.fn(),
}));

const reminder = {
  data: { userId: 'owner', noteId: 'my-note', tag: 'reminder-my-note' },
  notification: { title: 'Note reminder due', body: 'Open Taking-Note.' },
};

beforeEach(() => {
  jest.mocked(getInitialNotification).mockResolvedValue(null);
  jest.mocked(onMessage).mockReturnValue(jest.fn());
  jest.mocked(onNotificationOpenedApp).mockReturnValue(jest.fn());
  jest.spyOn(Linking, 'getInitialURL').mockResolvedValue(null);
  jest
    .spyOn(Linking, 'addEventListener')
    .mockReturnValue({ remove: jest.fn() });
  NativeModules.NotificationModule = { displayNotification: jest.fn() };
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.clearAllMocks();
  delete NativeModules.NotificationModule;
});

test('shows a foreground reminder for its owner and opens the note on tap', async () => {
  const openNote = jest.fn();
  const stop = registerNotificationHandlers('owner', openNote);
  await jest.mocked(onMessage).mock.calls[0][1](reminder);

  expect(
    NativeModules.NotificationModule.displayNotification,
  ).toHaveBeenCalledWith(
    'Note reminder due',
    'Open Taking-Note.',
    'owner',
    'my-note',
    'reminder-my-note',
  );
  expect(openNote).not.toHaveBeenCalled();

  jest
    .mocked(Linking.addEventListener)
    .mock.calls[0][1]({ url: 'lab5://notes/owner/my-note' });
  expect(openNote).toHaveBeenCalledWith('my-note');
  stop();
});

test('ignores foreground alerts and taps for a previous account', async () => {
  jest.mocked(getInitialNotification).mockResolvedValue(reminder);
  const openNote = jest.fn();
  const stop = registerNotificationHandlers('different-user', openNote);

  await jest.mocked(onMessage).mock.calls[0][1](reminder);
  jest.mocked(onNotificationOpenedApp).mock.calls[0][1](reminder);
  jest
    .mocked(Linking.addEventListener)
    .mock.calls[0][1]({ url: 'lab5://notes/owner/my-note' });

  expect(
    NativeModules.NotificationModule.displayNotification,
  ).not.toHaveBeenCalled();
  expect(openNote).not.toHaveBeenCalled();
  stop();
});

test('opens an owned note from a cold-start notification and ignores taps after logout', async () => {
  jest.mocked(getInitialNotification).mockResolvedValue(reminder);
  const openNote = jest.fn();
  const stop = registerNotificationHandlers('owner', openNote);
  await Promise.resolve();
  expect(openNote).toHaveBeenCalledWith('my-note');

  stop();
  jest.mocked(onNotificationOpenedApp).mock.calls[0][1](reminder);
  expect(openNote).toHaveBeenCalledTimes(1);
});
