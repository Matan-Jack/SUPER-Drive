import React, { useMemo } from 'react';
import { FlatList, View, ActivityIndicator, Text } from 'react-native';
import { useDashboard } from '../../context/DashboardContext';
import { FileItem } from './FileItem';
import { useTheme } from '../../context/ThemeContext';
import { getFileListStyles } from '../../styles/FileListStyles';

export default function FileList() {
  const { files, loading, enterFolder, refresh, openFile, openActionMenu, currentUser } = useDashboard();
  const { colors } = useTheme();
  const styles = useMemo(() => getFileListStyles(), []);

  const handlePress = (item) => {
    console.log('Item pressed:', item.name, 'Type:', item.type);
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
      renderItem={({ item }) => {
        // Calculate favorited status based on favoritedBy array
        const currentUserId = currentUser?.id || currentUser?.userId || currentUser?._id;
        const isFavorited = item.favoritedBy && currentUserId && item.favoritedBy.includes(currentUserId);
        
        return (
          <FileItem
            id={item.id || item._id}
            name={item.name}
            type={item.type}
            favorited={isFavorited}
            onPress={() => handlePress(item)}
            onActionPress={() => openActionMenu(item)}
          />
        );
      }}
      contentContainerStyle={styles.listContent}
      refreshing={loading}
      onRefresh={refresh}
      ListEmptyComponent={
        <View style={styles.center}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No files found</Text>
        </View>
      }
    />
  );
}
