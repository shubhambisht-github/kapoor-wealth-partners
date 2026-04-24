import React, {useEffect, useState} from 'react';
import { Alert, FlatList, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {useFocusEffect} from '@react-navigation/native';

import useDrive from '../hooks/useDrive';
import {getFileViewLink} from '../api/driveApi';
import {isFolder} from '../utils/driveHelpers';

import FileItem from '../components/FileItem';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';


const DriveScreen = ({ navigation, rootFolderId }) => {

  const {files, loading, error, loadFiles} = useDrive();
  const [folderStack, setFolderStack] = useState([
    { id: rootFolderId, name: 'KapoorWealthPartners' },
  ]);

  const currentFolder = folderStack[folderStack.length - 1];


  useEffect(() => {
    loadFiles(currentFolder.id);
  }, [currentFolder, loadFiles]);

  useFocusEffect(
    React.useCallback(() => {
      loadFiles(currentFolder.id);
    }, [currentFolder.id, loadFiles]),
  );

  
  const handleFilePress = async (file) => {
    if (isFolder(file.mimeType)) {
      setFolderStack((prev) => [...prev, {id: file.id, name: file.name}]);
      return;
    }

    try {
      const {webViewLink} = await getFileViewLink(file.id);
      if (webViewLink) {
        await Linking.openURL(webViewLink);
      } else {
        Alert.alert('Error', 'Cannot open this file.');
      }
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  
  const handleBackPress = () => {
    if (folderStack.length > 1) {
      setFolderStack((prev) => prev.slice(0, -1));
    }
  };

  
  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => loadFiles(currentFolder.id)}
      />
    );
  }

  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {folderStack.length > 1 && (
            <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
              <Text style={styles.backText}>{'< Back'}</Text>
            </TouchableOpacity>
          )}
          <Text style={styles.headerTitle} numberOfLines={1}>
            {currentFolder.name}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.uploadButton}
          onPress={() => navigation.navigate('Upload', {folderId: currentFolder.id})}>
          <Text style={styles.uploadButtonText}>Upload</Text>
        </TouchableOpacity>
      </View>

      {folderStack.length > 1 && (
        <View style={styles.breadcrumb}>
          <Text style={styles.breadcrumbText} numberOfLines={1}>
            {folderStack.map((folder) => folder.name).join(' > ')}
          </Text>
        </View>
      )}

      {loading ? (
        <LoadingState message="Loading files..." />
      ) : files.length === 0 ? (
        <EmptyState message="This folder is empty." />
      ) : (
        <FlatList
          data={files}
          keyExtractor={(item) => item.id}
          renderItem={({item}) => (
            <FileItem file={item} onPress={handleFilePress} />
          )}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );

};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerLeft: {flexDirection: 'row', alignItems: 'center', flex: 1},
  backButton: {marginRight: 8},
  backText: {fontSize: 16, color: '#4285F4', fontWeight: '600'},
  headerTitle: {fontSize: 20, fontWeight: '700', color: '#1a1a1a', flex: 1},
  uploadButton: {
    backgroundColor: '#34A853',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
  },
  uploadButtonText: {color: '#fff', fontWeight: '600', fontSize: 13},
  breadcrumb: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: '#f9f9f9',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  breadcrumbText: {fontSize: 12, color: '#999'},
  list: {paddingBottom: 20},
});

export default DriveScreen;
