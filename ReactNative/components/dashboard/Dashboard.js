import React, { useMemo } from 'react';
import { View, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedText } from '../themed-text';
import ThemeToggle from '../ThemeToggle';
import FileList from '../file/FileList';
import { useDashboard } from '../../context/DashboardContext';
import { IconSymbol } from '../ui/icon-symbol';
import { useTheme } from '../../context/ThemeContext';
import FileViewerModal from '../file/FileViewerModal';
import { getDashboardStyles } from '../../styles/DashboardStyles';
import FileActionMenu from './FileActionMenu';
import RenameModal from './RenameModal';

export default function Dashboard() {
  const insets = useSafeAreaInsets();
  const { currentFolder, navigateUp } = useDashboard();
  const { colors } = useTheme();
  const styles = useMemo(() => getDashboardStyles(), []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ThemeToggle />
      
      <View style={styles.header}>
        {currentFolder ? (
          <TouchableOpacity onPress={navigateUp} style={styles.backButton}>
             <IconSymbol size={28} name="chevron.left" color={colors.textTitle} />
             <ThemedText type="title" style={styles.title}>{currentFolder.name}</ThemedText>
          </TouchableOpacity>
        ) : (
          <ThemedText type="title" style={styles.title}>My Drive</ThemedText>
        )}
      </View>

      <FileList />
      <FileViewerModal />
      <FileActionMenu />
      <RenameModal />
    </View>
  );
}