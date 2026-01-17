import React, { useMemo } from 'react';
import { FlatList, View, ActivityIndicator } from 'react-native';
import { useDashboard } from '../../context/DashboardContext';
import { FileItem } from '../file/FileItem';
import { ThemedText } from '../themed-text';
import { useTheme } from '../../context/ThemeContext';
import { getFileListStyles } from '../../styles/FileListStyles';

export default function FileList() {
  const { files, loading, enterFolder, refresh, openFile, openActionMenu } = useDashboard();
  const { colors } = useTheme();
  const styles = useMemo(() => getFileListStyles(), []);

  const handlePress = (item) => {
    if (item.type === 'dir' || item.type === 'folder') {
      enterFolder(item);
    } else {
      openFile(item);
    }
  };

  if (loading && !files.length) {
     return (
        <View style={styles.center}>
           <ActivityIndicator size="large" color={colors.primary} />
        </View>
     );
  }

  return (
    <FlatList
      data={files}
      keyExtractor={(item) => item.id || item._id || item.name}
      renderItem={({ item }) => (
        <FileItem
          name={item.name}
          type={item.type}
          onPress={() => handlePress(item)}
          onActionPress={() => openActionMenu(item)}
        />
      )}
      contentContainerStyle={styles.listContent}
      refreshing={loading}
      onRefresh={refresh}
      ListEmptyComponent={
        <View style={styles.center}>
          <ThemedText>No files found</ThemedText>
        </View>
      }
    />
  );
}