import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';

import {GOOGLE_WEB_CLIENT_ID} from '../../config';


// Configures Google Sign-In with the app's client ID and required scopes.
export const configureGoogleSignIn = () => {

  GoogleSignin.configure({
    webClientId: GOOGLE_WEB_CLIENT_ID, // from Google Console
    scopes: [
      'https://www.googleapis.com/auth/calendar',
      'https://www.googleapis.com/auth/drive',
    ],
    offlineAccess: true,
  });

};


// Signs the user in with Google and returns their profile and tokens.
export const signIn = async () => {

  try {

    await GoogleSignin.hasPlayServices();

    const userInfo = await GoogleSignin.signIn();
    const tokens = await GoogleSignin.getTokens();

    return { userInfo, tokens };

  } 
  catch (error) {

    if (error.code === statusCodes.SIGN_IN_CANCELLED) {
      throw new Error('Sign in cancelled');
    } 
    else if (error.code === statusCodes.IN_PROGRESS) {
      throw new Error('Sign in already in progress');
    }
    else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      throw new Error('Play services not available');
    }
  
    throw error;
  
  }

};


// Signs the current user out of Google.
export const signOut = async () => {

  try {
    await GoogleSignin.signOut();
  } catch (error) {
    throw new Error('Sign out failed');
  }

};


// Restores the previously signed-in Google user if one exists.
export const getCurrentUser = async () => {

  try {
  
    const hasPreviousSignIn = GoogleSignin.hasPreviousSignIn();

    if (!hasPreviousSignIn) {
      return null;
    }

    const userInfo = await GoogleSignin.signInSilently();
    const tokens = await GoogleSignin.getTokens();

    return {userInfo, tokens};
  
  }
  catch (error) {
    return null;
  }

};
