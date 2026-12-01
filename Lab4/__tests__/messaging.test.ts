import { Linking, NativeModules } from 'react-native';
import {
  getInitialNotification,
  onMessage,
  onNotificationOpenedApp,
  type RemoteMessage,
} from '@react-native-firebase/messaging';
import { registerNotificationHandlers } from '../src/services/messaging';

jest.mock('@react-native-firebase/messaging', () => ({
  getMessaging: jest.fn(),
  getInitialNotification: jest.fn(),
  onMessage: jest.fn(),
  onNotificationOpenedApp: jest.fn(),
}));

const message: RemoteMessage = {
  data: { screen: 'Notes' },
  notification: { title: 'New Note Added', body: 'Notebook' },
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

test('shows a native alert in the foreground and opens Notes only when tapped', async () => {
  const openNotes = jest.fn();
  const stop = registerNotificationHandlers(openNotes);
  await jest.mocked(onMessage).mock.calls[0][1](message);

  expect(
    NativeModules.NotificationModule.displayNotification,
  ).toHaveBeenCalledWith('New Note Added', 'Notebook');
  expect(openNotes).not.toHaveBeenCalled();

  jest
    .mocked(Linking.addEventListener)
    .mock.calls[0][1]({ url: 'lab4://notes' });
  expect(openNotes).toHaveBeenCalledTimes(1);
  stop();
});

test('opens Notes from a tapped FCM alert at startup and while backgrounded', async () => {
  jest.mocked(getInitialNotification).mockResolvedValue(message);
  const openNotes = jest.fn();
  const stop = registerNotificationHandlers(openNotes);

  await Promise.resolve();
  expect(openNotes).toHaveBeenCalledTimes(1);

  const onTap = jest.mocked(onNotificationOpenedApp).mock.calls[0][1];
  onTap({ data: { screen: 'Other' } });
  onTap(message);
  expect(openNotes).toHaveBeenCalledTimes(2);
  stop();
});

test('cleans up subscriptions and ignores pending notification taps after cleanup', async () => {
  jest.mocked(Linking.getInitialURL).mockResolvedValue('lab4://notes');
  const openNotes = jest.fn();
  registerNotificationHandlers(openNotes)();

  await Promise.resolve();
  expect(openNotes).not.toHaveBeenCalled();
  expect(jest.mocked(onMessage).mock.results[0].value).toHaveBeenCalledTimes(1);
  expect(
    jest.mocked(onNotificationOpenedApp).mock.results[0].value,
  ).toHaveBeenCalledTimes(1);
  expect(
    jest.mocked(Linking.addEventListener).mock.results[0].value.remove,
  ).toHaveBeenCalledTimes(1);
});
