import { NativeModules } from 'react-native';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithCredential,
} from '@react-native-firebase/auth';
import {
  GoogleSignin,
  isSuccessResponse,
} from '@react-native-google-signin/google-signin';

let configured = false;

export async function signInWithGoogle() {
  if (!configured) {
    const webClientId = await NativeModules.GoogleSignInConfig.getWebClientId();
    if (!webClientId) {
      throw new Error(
        'Enable Google sign-in in Firebase and refresh google-services.json.',
      );
    }

    GoogleSignin.configure({ webClientId });
    configured = true;
  }

  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const result = await GoogleSignin.signIn();
  if (!isSuccessResponse(result)) {
    return;
  }
  if (!result.data.idToken) {
    throw new Error('Google sign-in did not return an ID token.');
  }
  await signInWithCredential(
    getAuth(),
    GoogleAuthProvider.credential(result.data.idToken),
  );
}

export async function clearGoogleSession() {
  await GoogleSignin.signOut().catch(error =>
    console.warn('Could not clear the Google sign-in session', error),
  );
}
