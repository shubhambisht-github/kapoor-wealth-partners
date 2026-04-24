import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { getFileIcon, formatFileSize, formatModifiedDate, isFolder } from '../utils/driveHelpers';

const FileItem = ({ file, onPress }) => {
  
  return (
    <TouchableOpacity style={styles.container} onPress={() => onPress(file)}>
      <Text style={styles.icon}>{getFileIcon(file.mimeType)}</Text>
      <View style={styles.details}>
        <Text style={styles.name} numberOfLines={1}>
          {file.name}
        </Text>

        <Text style={styles.meta}>
          {isFolder(file.mimeType)
            ? 'Folder'
            : `${formatFileSize(file.size)}  •  ${formatModifiedDate(file.modifiedTime)}`}
        </Text>
      </View>
      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );

};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    backgroundColor: '#fff',
  },
  icon: { fontSize: 28, marginRight: 14 },
  details: { flex: 1 },
  name: { fontSize: 15, fontWeight: '500', color: '#1a1a1a' },
  meta: { fontSize: 12, color: '#999', marginTop: 3 },
  arrow: { fontSize: 20, color: '#ccc', marginLeft: 8 },
});

export default FileItem;