import React, { useMemo } from 'react';
import { View, TouchableOpacity, Text, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ThemeToggle from '../ThemeToggle';
import FileList from '../file/FileList';
import { useDashboard } from '../../context/DashboardContext';
import { IconSymbol } from '../ui/icon-symbol';
import { useTheme } from '../../context/ThemeContext';
import FileViewerModal from '../file/FileViewerModal';
import { getDashboardStyles } from '../../styles/DashboardStyles';
import FileActionMenu from './FileActionMenu';
import RenameModal from './RenameModal';
import FabMenu from '../../components/FabMenu';

export default function Dashboard() {
  const insets = useSafeAreaInsets();
  const { currentFolder, navigateUp, createFile, refresh } = useDashboard();
  const { colors } = useTheme();
  const styles = useMemo(() => getDashboardStyles(), []);

  const handleCreate = async (payload) => {
    try {
      const res = await createFile(payload);
      if (res.ok) {
        refresh();
      } else {
        Alert.alert("Error", "Operation failed");
      }
    } catch (e) {
      Alert.alert("Error", "Network error");
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ThemeToggle />
      
      <View style={styles.header}>
        {currentFolder ? (
          <TouchableOpacity onPress={navigateUp} style={styles.backButton}>
             <IconSymbol size={28} name="chevron.left" color={colors.textTitle} />
             <Text style={[styles.title, { color: colors.textTitle }]}>{currentFolder.name}</Text>
          </TouchableOpacity>
        ) : (
          <Text style={[styles.title, { color: colors.textTitle }]}>My Drive</Text>
        )}
      </View>

      <FileList />
      <FileViewerModal />
      <FileActionMenu />
      <RenameModal />
      <FabMenu currentFolder={currentFolder || { id: null }} onAction={handleCreate} />
    </View>
  );
}