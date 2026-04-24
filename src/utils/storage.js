import * as Keychain from 'react-native-keychain';

const TOKEN_KEY = 'google_auth_token';
const FOLDER_KEY = 'drive_folder_id';

// Stores the Google access token securely in the device keychain.
export const saveToken = async (accessToken) => {
  await Keychain.setGenericPassword(TOKEN_KEY, accessToken);
};

// Retrieves the saved Google access token from secure storage.
export const getToken = async () => {
  const credentials = await Keychain.getGenericPassword();
  if (credentials) return credentials.password;
  return null;
};

// Removes the saved Google access token from secure storage.
export const clearToken = async () => {
  await Keychain.resetGenericPassword();
};

// --- Folder ID storage ---

// Stores the selected Google Drive folder ID securely.
export const saveFolderId = async (folderId) => {
  await Keychain.setInternetCredentials(FOLDER_KEY, FOLDER_KEY, folderId);
};

// Retrieves the previously saved Google Drive folder ID.
export const getSavedFolderId = async () => {
  const credentials = await Keychain.getInternetCredentials(FOLDER_KEY);
  if (credentials) return credentials.password;
  return null;
};

// Removes the saved Google Drive folder ID from secure storage.
export const clearFolderId = async () => {
  await Keychain.resetInternetCredentials(FOLDER_KEY);
};
