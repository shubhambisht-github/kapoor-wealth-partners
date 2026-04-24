import {PermissionsAndroid, Platform} from 'react-native';

// Returns a granted state for calendar access.
export const requestCalendarPermission = async () => true;

// Requests file access permission on Android when it is required.
export const requestDrivePermission = async () => {
  if (Platform.OS !== 'android') {
    return true;
  }

  if (Platform.Version >= 33) {
    return true;
  }

  const result = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
    {
      title: 'File access permission',
      message: 'Allow access to files so you can upload documents to Google Drive.',
      buttonPositive: 'Allow',
      buttonNegative: 'Deny',
    },
  );

  return result === PermissionsAndroid.RESULTS.GRANTED;
};
