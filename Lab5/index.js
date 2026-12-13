import { AppRegistry } from 'react-native';
import { getApps } from '@react-native-firebase/app';
import {
  getMessaging,
  setBackgroundMessageHandler,
} from '@react-native-firebase/messaging';

import App from './App';
import { name as appName } from './app.json';

// Android displays the notification payload when the app is in the background.
if (getApps().length) {
  setBackgroundMessageHandler(getMessaging(), async () => {});
}
AppRegistry.registerComponent(appName, () => App);
