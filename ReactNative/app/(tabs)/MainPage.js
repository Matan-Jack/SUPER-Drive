import React, { useState, useEffect } from 'react';
import { View, Text, Alert, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from "jwt-decode";
import { useRouter } from 'expo-router';

import { styles } from '../../styles/MainPageStyles';
import { colors } from '../../styles/colors';
import FabMenu from '../../components/FabMenu';
import TopBar from '../../components/dashboard/topBar/TopBar';
import SideMenu from '../../components/dashboard/topBar/SideMenu';
import ProfileModal from '../../components/dashboard/topBar/ProfileModal';
import FileListModal from '../FileListModal';

const API_URL = Platform.OS === 'web' ? 'http://localhost:3000' : 'http://10.0.2.2:3000';

export default function MainPage() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  
  // State
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [currentFolder, setCurrentFolder] = useState({ id: null, name: 'Root', isShared: false });

  // Modals State
  const [sideMenuVisible, setSideMenuVisible] = useState(false);
  const [profileVisible, setProfileVisible] = useState(false);
  const [recentVisible, setRecentVisible] = useState(false);
  const [trashVisible, setTrashVisible] = useState(false);

  // Data State
  const [recentFiles, setRecentFiles] = useState([]);
  const [trashFiles, setTrashFiles] = useState([]);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const storedToken = await AsyncStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
      try {
        const decoded = jwtDecode(storedToken);
        const res = await fetch(`${API_URL}/api/users/${decoded.userId}`, {
          headers: { Authorization: `Bearer ${storedToken}` }
        });
        if (res.ok) {
          const userData = await res.json();
          setUser(userData);
        }
      } catch (e) {
        console.log("Error loading user", e);
      }
    }
  };

  const fetchFiles = async (type) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/api/files?view=${type}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (type === 'recent') setRecentFiles(data);
      if (type === 'trash') setTrashFiles(data);
    } catch (e) {
      Alert.alert("Error", "Failed to fetch files");
    }
  };

  const handleMenuAction = (action) => {
    setSideMenuVisible(false);
    if (action === 'recent') {
      setRecentVisible(true);
      fetchFiles('recent');
    } else if (action === 'trash') {
      setTrashVisible(true);
      fetchFiles('trash');
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    setProfileVisible(false);
    router.replace('/LoginPage');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      
      <TopBar 
        onMenuPress={() => setSideMenuVisible(true)}
        onProfilePress={() => setProfileVisible(true)}
        userAvatar={user?.image}
      />

      {/* --- Main Content Area --- */}
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: colors.textSecondary }}>Files will appear here...</Text>
      </View>

      <FabMenu 
        currentFolder={currentFolder} 
        onUpdate={() => console.log("Refresh list needed")}
      />

      <SideMenu 
        visible={sideMenuVisible}
        onClose={() => setSideMenuVisible(false)}
        onMenuItemPress={handleMenuAction}
        topPadding={insets.top}
      />

      <ProfileModal
        visible={profileVisible}
        onClose={() => setProfileVisible(false)}
        user={user}
        onLogout={handleLogout}
      />

      <FileListModal
        visible={recentVisible}
        onClose={() => setRecentVisible(false)}
        title="Recent Files"
        files={recentFiles}
      />

      <FileListModal
        visible={trashVisible}
        onClose={() => setTrashVisible(false)}
        title="Trash"
        files={trashFiles}
        isTrash={true}
        onRestore={(id) => console.log("Restore", id)}
        onDelete={(id) => console.log("Delete", id)}
      />

    </View>
  );
}
