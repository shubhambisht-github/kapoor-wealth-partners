import {GoogleSignin} from '@react-native-google-signin/google-signin';

import axiosClient from './axiosClient';
import {DRIVE_BASE_URL, DRIVE_UPLOAD_URL} from '../../config';

const APP_FOLDER_NAME = 'KapoorWealthPartners'; // folder created in user's Drive


// Checks if folder exists in user's Drive, creates it if doesn't exist.
export const getOrCreateAppFolder = async () => {

  try {

    // Search for existing folder
    const searchResponse = await axiosClient.get(`${DRIVE_BASE_URL}/files`, {
      params: {
        q: `name = '${APP_FOLDER_NAME}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
        fields: 'files(id, name)',
        spaces: 'drive',
      },
    });

    if (searchResponse.data.files.length > 0) {
      // Folder already exists — return its ID
      return searchResponse.data.files[0].id;
    }

    // Folder doesn't exist — create it
    const createResponse = await axiosClient.post(`${DRIVE_BASE_URL}/files`, {
      name: APP_FOLDER_NAME,
      mimeType: 'application/vnd.google-apps.folder',
    });

    // Return Folder ID of the newly created folder
    return createResponse.data.id;

  } catch (error) {
    throw new Error(error.message || 'Failed to get or create app folder');
  }

};


// Fetches the files and folders inside the specified Drive folder.
export const fetchFolderContents = async (folderId) => {

  try {

    const response = await axiosClient.get(`${DRIVE_BASE_URL}/files`, {
      params: {
        q: `'${folderId}' in parents and trashed = false`,
        fields:
          'nextPageToken, files(id, name, mimeType, size, modifiedTime, iconLink, webViewLink)',
        includeItemsFromAllDrives: true,
        orderBy: 'folder,name',
        supportsAllDrives: true,
      },
    });

    // Return the list of files and folders in the specified folder
    return response.data.files || [];

  } catch (error) {
    throw new Error(error.message || 'Failed to fetch folder contents');
  }

};


// Retrieves view and download links for a Drive file.
export const getFileViewLink = async (fileId) => {

  try {

    const response = await axiosClient.get(`${DRIVE_BASE_URL}/files/${fileId}`, {
      params: {
        fields: 'webViewLink, webContentLink',
        supportsAllDrives: true,
      },
    });

    return response.data;

  } catch (error) {
    throw new Error(error.message || 'Failed to get file link');
  }

};


// Uploads a file to Google Drive and places it inside the selected folder.
export const uploadFileToDrive = async ({file, folderId}) => {

  try {

    // axiosClient interceptor handles token — fetch it here only for the
    // raw fetch() call below which cannot use axiosClient
    const tokens = await GoogleSignin.getTokens();
    const accessToken = tokens.accessToken;

    const fileName = file.name || `upload-${Date.now()}`;
    const fileMimeType = file.type || 'application/octet-stream';
    const sourceUri = file.localUri || file.uri;

    const fileResponse = await fetch(sourceUri);

    if (!fileResponse.ok) throw new Error('Unable to read the selected file.');

    const fileBlob = await fileResponse.blob();

    // Upload the file content to Drive (this creates a file with minimal metadata)
    // Note: raw fetch() is used here because axiosClient does not support blob body uploads
    const uploadResponse = await fetch(
      `${DRIVE_UPLOAD_URL}/files?uploadType=media&fields=id`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': fileMimeType,
        },
        body: fileBlob,
      },
    );

    const uploadData = await uploadResponse.json();

    if (!uploadResponse.ok || !uploadData.id) {
      throw new Error(
        uploadData.error?.message || 'Failed to upload file content to Drive',
      );
    }

    // After uploading the file content, update its metadata to set the name and parent folder
    const metadataResponse = await axiosClient.patch(
      `${DRIVE_BASE_URL}/files/${uploadData.id}`,
      {name: fileName},
      {
        params: {
          addParents: folderId,
          fields: 'id,name,mimeType,size,modifiedTime,webViewLink',
        },
      },
    );

    return metadataResponse.data;

  } catch (error) {
    throw new Error(error.message || 'Failed to upload file to Drive');
  }

};
