import React, { useMemo, useState } from 'react';
import { View, TouchableOpacity, Text, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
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
import TopBar from './topBar/TopBar';
import ProfileModal from './topBar/ProfileModal';

export default function Dashboard() {
  const insets = useSafeAreaInsets();
  const { currentFolder, navigateUp, createFile, refresh, currentUser } = useDashboard();
  const { colors } = useTheme();
  const styles = useMemo(() => getDashboardStyles(), []);
  const router = useRouter();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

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

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('token');
      router.replace('/LoginPage');
    } catch (error) {
      console.error('Failed to logout:', error);
    }
  };

  return (
    <View style={styles.container}>
      <TopBar 
        onMenuPress={() => {}} 
        onProfilePress={() => setIsProfileOpen(true)} 
        userAvatar={currentUser?.image} 
      />
      <ThemeToggle floating={false} />
      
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
      <ProfileModal 
        visible={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        user={currentUser}
        onLogout={handleLogout}
      />
      <FabMenu currentFolder={currentFolder || { id: null }} onAction={handleCreate} />
    </View>
  );
}