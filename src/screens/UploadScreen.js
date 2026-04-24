import React, {useState} from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { errorCodes, isErrorWithCode, keepLocalCopy, pick, types } from '@react-native-documents/picker';

import LoadingState from '../components/LoadingState';

import {uploadFileToDrive} from '../api/driveApi';

import {formatFileSize} from '../utils/driveHelpers';
import {requestDrivePermission} from '../utils/permissions';


const UploadScreen = ({navigation, route}) => {

  const folderId = route.params?.folderId;
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  
  
  const handlePickFile = async () => {
    try {
      const hasPermission = await requestDrivePermission();

      if (!hasPermission) {
        Alert.alert(
          'Permission needed',
          'File access permission is required to choose a file for upload.',
        );
        return;
      }

      const [file] = await pick({
        type: [types.allFiles],
      });

      if (!file.hasRequestedType) {
        Alert.alert('Unsupported file', 'Please choose a supported file.');
        return;
      }

      if (file.error) {
        throw new Error(file.error);
      }

      const [copyResult] = await keepLocalCopy({
        destination: 'cachesDirectory',
        files: [
          {
            uri: file.uri,
            fileName: file.name || `upload-${Date.now()}`,
            ...(file.isVirtual && file.convertibleToMimeTypes?.[0]
              ? {
                  convertVirtualFileToType:
                    file.convertibleToMimeTypes[0].mimeType,
                }
              : {}),
          },
        ],
      });

      if (!copyResult || copyResult.status !== 'success') {
        throw new Error(
          copyResult?.copyError || 'Unable to prepare the selected file.',
        );
      }

      setSelectedFile({
        ...file,
        localUri: copyResult.localUri,
      });
    } catch (error) {
      if (
        isErrorWithCode(error) &&
        error.code === errorCodes.OPERATION_CANCELED
      ) {
        return;
      }

      Alert.alert(
        'File Selection Failed',
        error.message || 'Unable to choose file.',
      );
    }
  };

  
  const handleUpload = async () => {
    if (!selectedFile) {
      Alert.alert('No file selected', 'Choose a file before uploading.');
      return;
    }

    try {
      setUploading(true);
      await uploadFileToDrive({
        file: selectedFile,
        folderId,
      });

      Alert.alert('Upload Complete', 'Your file was uploaded to Google Drive.', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      Alert.alert('Upload Failed', error.message || 'Unable to upload file.');
    } finally {
      setUploading(false);
    }
  };


  if (uploading) {
    return <LoadingState message="Uploading file..." />;
  }


  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancelText}>Go back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Upload File</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Add a file to this Drive folder</Text>
        <Text style={styles.subtitle}>
          Pick a document from your device and upload it to the current Google Drive folder.
        </Text>

        <TouchableOpacity style={styles.pickButton} onPress={handlePickFile}>
          <Text style={styles.pickButtonText}>
            {selectedFile ? 'Choose Another File' : 'Choose File'}
          </Text>
        </TouchableOpacity>

        {selectedFile ? (
          <View style={styles.fileCard}>
            <Text style={styles.fileLabel}>Selected file</Text>
            <Text style={styles.fileName} numberOfLines={2}>
              {selectedFile.name || 'Unnamed file'}
            </Text>
            <Text style={styles.fileMeta}>
              {selectedFile.type || 'Unknown type'}
            </Text>
            <Text style={styles.fileMeta}>
              {formatFileSize(selectedFile.size) || 'Unknown size'}
            </Text>
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No file selected yet.</Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.primaryButton, !selectedFile && styles.primaryButtonDisabled]}
          onPress={handleUpload}
          disabled={!selectedFile}
        >
          <Text style={styles.primaryButtonText}>Upload to Drive</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  cancelText: {
    fontSize: 16,
    color: '#888',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  headerSpacer: {width: 58},
  content: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    lineHeight: 22,
    marginBottom: 24,
  },
  pickButton: {
    borderWidth: 1,
    borderColor: '#34A853',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 20,
  },
  pickButtonText: {
    color: '#34A853',
    fontSize: 15,
    fontWeight: '600',
  },
  fileCard: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#f9fafb',
    marginBottom: 24,
  },
  fileLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  fileName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  fileMeta: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  emptyCard: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
  },
  primaryButton: {
    backgroundColor: '#34A853',
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
  },
  primaryButtonDisabled: {
    backgroundColor: '#a7d7b4',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default UploadScreen;
