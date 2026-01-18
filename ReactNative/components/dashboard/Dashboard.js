import React, { useState, useEffect } from 'react';
import { View, Text, Alert, TouchableOpacity, Image, DeviceEventEmitter } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from "jwt-decode";
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';

import { styles } from '../../styles/MainPageStyles';
import { API_BASE } from '@/config/api';

// Components
import FabMenu from '../FabMenu';
import TopBar from './topBar/TopBar';
import SideMenu from './topBar/SideMenu';
import ProfileModal from './topBar/ProfileModal';
import FileListModal from '../../app/FileListModal';
import ThemeToggle from '../ThemeToggle';

// Dashboard Context Components
import FileList from '../file/FileList';
import FileViewerModal from '../file/FileViewerModal';
import FileActionMenu from './FileActionMenu';
import RenameModal from './RenameModal';
import MoveFileModal from './MoveFileModal';

// Contexts
import { useDashboard } from '../../context/DashboardContext';
import { useTheme } from '../../context/ThemeContext';

export default function Dashboard() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, theme } = useTheme();
  const logoLight = require('../../assets/images/logo-light.png');
  const logoDark = require('../../assets/images/logo-dark.png');
  
  // Context Data
  const { currentFolder, refresh, currentUser, navigateUp, enterFolder, openFile, viewType, searchFiles, openActionMenu, createFile } = useDashboard();

  // Local User State (fallback if context doesn't provide it)
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        const res = await fetch(`${API_BASE}/api/users/${decoded.userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const userData = await res.json();
          
          // Fetch image separately like in React (fetchPfp)
          try {
            const imageRes = await fetch(`${API_BASE}/api/users/${decoded.userId}/image`, {
              headers: { Authorization: `Bearer ${token}` }
            });

            if (imageRes.ok) {
              const blob = await imageRes.blob();
              const reader = new FileReader();
              reader.readAsDataURL(blob);
              reader.onloadend = () => {
                userData.image = reader.result; // This is the base64 string
                setUser({ ...userData });
              };
            } else {
              setUser(userData);
            }
          } catch (error) {
            console.log("Error fetching image:", error);
            setUser(userData);
          }
        }
      } catch (e) {
        console.log("Error loading user", e);
      }
    }
  };

  // Local State for Modals
  const [sideMenuVisible, setSideMenuVisible] = useState(false);
  const [profileVisible, setProfileVisible] = useState(false);
  const [recentVisible, setRecentVisible] = useState(false);
  const [trashVisible, setTrashVisible] = useState(false);
  const [searchVisible, setSearchVisible] = useState(false);

  // Local State for Recent/Trash Data
  const [recentFiles, setRecentFiles] = useState([]);
  const [trashFiles, setTrashFiles] = useState([]);
  const [searchResults, setSearchResults] = useState([]);

  // Fetch Recent/Trash for Modals (Separate from main context files)
  const fetchModalFiles = async (type) => {
    const token = await AsyncStorage.getItem('token');
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/api/files?view=${type}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      
      // Recent: Show all history (even if deleted/inaccessible), as requested.
      if (type === 'recent') {
        const recentList = Array.isArray(data) ? data : [];
        const cacheKey = 'recent_cache';
        const cachedRaw = await AsyncStorage.getItem(cacheKey);
        const cached = cachedRaw ? JSON.parse(cachedRaw) : [];
        const cachedMap = new Map(
          cached.map((item) => [String(item.id || item._id), item])
        );
        const fetchedIds = new Set(
          recentList.map((item) => String(item.id || item._id))
        );

        const merged = [...recentList];
        cachedMap.forEach((item, id) => {
          if (!fetchedIds.has(id)) {
            merged.push({
              ...item,
              id,
              isDeleted: true,
              name: item.name || 'Deleted item',
              type: item.type || 'file'
            });
          }
        });

        const cacheToSave = merged.map((item) => ({
          id: String(item.id || item._id),
          name: item.name || 'Deleted item',
          type: item.type || 'file',
          isDeleted: Boolean(item.isDeleted)
        }));

        await AsyncStorage.setItem(cacheKey, JSON.stringify(cacheToSave));
        setRecentFiles(merged);
      }
      
      // Trash: Show only items currently in trash (backend handles logic).
      if (type === 'trash') {
        setTrashFiles(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      Alert.alert("Error", "Failed to fetch files");
    }
  };

  const handleModalFilePress = (file) => {
    if (file.isDeleted || file.trashed) {
      Alert.alert("Unavailable", "This item is in the trash or has been deleted.");
      return;
    }

    setRecentVisible(false);
    setTrashVisible(false);
    setSearchVisible(false);
    
    if (file.type === 'dir' || file.type === 'folder') {
      enterFolder(file);
    } else {
      openFile(file);
    }
  };

  const handleSearchSubmit = async (query) => {
    if (!query.trim()) return;
    const data = await searchFiles(query);
    const validResults = Array.isArray(data) ? data.filter(f => !f.trashed && !f.isDeleted) : [];
    setSearchResults(validResults);
    setSearchVisible(true);
  };

  // --- Trash Actions ---
  const handleRestore = async (id) => {
    const token = await AsyncStorage.getItem('token');
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/api/files/${id}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ trashed: false })
      });
      if (res.ok) {
        fetchModalFiles('trash'); // Refresh trash list
        refresh(); // Refresh main list
      }
    } catch (e) {
      console.log("Restore failed", e);
    }
  };

  const handleDeleteForever = async (id) => {
    const token = await AsyncStorage.getItem('token');
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/api/files/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchModalFiles('trash');
      }
    } catch (e) {
      console.log("Delete forever failed", e);
    }
  };

  const handleEmptyTrash = async () => {
    Alert.alert("Empty Trash", "Are you sure you want to delete all items forever?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => {
          const token = await AsyncStorage.getItem('token');
          if (!token) return;
          // Run deletions in parallel using Promise.all
          const deletePromises = trashFiles.map(file => 
            fetch(`${API_BASE}/api/files/${file.id || file._id}`, {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${token}` }
            }).catch(e => console.log("Failed to delete file", e))
          );

          await Promise.all(deletePromises);
          fetchModalFiles('trash');
      }}
    ]);
  };

  // --- Side Menu Actions ---
  const handleMenuAction = (action) => {
    setSideMenuVisible(false);
    if (action === 'recent') {
      setRecentVisible(true);
      fetchModalFiles('recent');
    } else if (action === 'trash') {
      setTrashVisible(true);
      fetchModalFiles('trash');
    } else if (action === 'upload') {
      // Add delay to allow modal to close before opening picker
      setTimeout(() => {
        handleUploadChoice();
      }, 600);
    }
  };

  const handleImageUpload = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.5,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const token = await AsyncStorage.getItem('token');
        const mimeType = asset.mimeType || 'image/jpeg';
        const payload = {
          name: asset.fileName || `upload_${Date.now()}.jpg`,
          type: 'image',
          parentId: currentFolder ? (currentFolder.id || currentFolder._id) : null,
          content: `data:${mimeType};base64,${asset.base64}`
        };
        
        const res = await fetch(`${API_BASE}/api/files`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          refresh();
          Alert.alert("Success", "Image uploaded successfully");
        } else {
          Alert.alert("Error", "Failed to upload image");
        }
      }
    } catch (error) {
      console.log("Upload error:", error);
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const handleDocumentUpload = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'text/plain'
        ],
        copyToCacheDirectory: true,
        multiple: false
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];
        const name = asset.name || `upload_${Date.now()}`;
        const mimeType = asset.mimeType || '';
        const isText = mimeType === 'text/plain' || name.toLowerCase().endsWith('.txt');
        if (!isText) {
          Alert.alert("Error", "Only .txt files are allowed");
          return;
        }

        if (!FileSystem?.readAsStringAsync) {
          Alert.alert("Error", "File system module not available");
          return;
        }

        const textEncoding = FileSystem?.EncodingType?.UTF8 || 'utf8';
        const fileUri = asset.fileCopyUri || asset.uri;
        const content = await FileSystem.readAsStringAsync(fileUri, {
          encoding: textEncoding
        });

        const payload = {
          name,
          type: 'file',
          parentId: currentFolder ? (currentFolder.id || currentFolder._id) : null,
          content: content
        };

        const res = await createFile(payload);
        if (res.ok) {
          refresh();
          Alert.alert("Success", "File uploaded successfully");
        } else {
          Alert.alert("Error", "Failed to upload file");
        }
      }
    } catch (error) {
      console.log("Upload error:", error);
      Alert.alert("Error", "Failed to pick file");
    }
  };

  const handleUploadChoice = () => {
    Alert.alert("Upload", "Choose a source", [
      { text: "Gallery", onPress: handleImageUpload },
      { text: "Files", onPress: handleDocumentUpload },
      { text: "Cancel", style: "cancel" }
    ]);
  };
  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    setProfileVisible(false);
    router.replace('/LoginPage');
  };

  const handleLogoPress = () => {
    DeviceEventEmitter.emit('resetDashboard');
    router.replace('/(tabs)/MainPage');
  };

  return (
    <View style={[styles.container, { paddingTop: 0, backgroundColor: colors.background }]}>
      <View style={{ paddingHorizontal: 20, paddingTop: insets.top + 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <TouchableOpacity onPress={handleLogoPress} activeOpacity={0.8} style={{ marginLeft: -16 }}>
          <View style={{ width: 140, height: 34 }}>
            <Image
              source={logoDark}
              style={{ position: 'absolute', width: 140, height: 34, resizeMode: 'contain', opacity: theme === 'dark' ? 1 : 0 }}
            />
            <Image
              source={logoLight}
              style={{ position: 'absolute', width: 140, height: 34, resizeMode: 'contain', opacity: theme === 'light' ? 1 : 0 }}
            />
          </View>
        </TouchableOpacity>
        <ThemeToggle floating={false} style={{ marginTop: 0, marginRight: 0 }} />
      </View>

      <TopBar 
        onMenuPress={() => setSideMenuVisible(true)}

        onProfilePress={() => setProfileVisible(true)}
        userAvatar={user?.image || currentUser?.image}
        onSearchSubmit={handleSearchSubmit}
        topInset={8}
      />

      {/* Folder Header */}
      <View style={{ paddingHorizontal: 20, paddingVertical: 10 }}>
        {currentFolder ? (
          <TouchableOpacity onPress={navigateUp} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="arrow-back" size={28} color={colors.textTitle} />
            <Text style={{ fontSize: 24, fontWeight: 'bold', marginLeft: 10, color: colors.textTitle }}>
              {currentFolder.name}
            </Text>
          </TouchableOpacity>
        ) : (
          <Text style={{ fontSize: 24, fontWeight: 'bold', color: colors.textTitle }}>
            {viewType === 'favorite'
              ? 'Favorites'
              : viewType === 'shared'
              ? 'Shared With Me'
              : 'My Drive'}
          </Text>
        )}
      </View>

      {/* Main File List */}
      <View style={{ flex: 1 }}>
        <FileList />
      </View>

      {/* FAB */}
      <FabMenu 
        currentFolder={currentFolder || { id: null }} 
        onUpdate={refresh}
      />

      {/* Modals */}
      <SideMenu 
        visible={sideMenuVisible}
        onClose={() => setSideMenuVisible(false)}
        onMenuItemPress={handleMenuAction}
        topPadding={insets.top}
        currentFolder={currentFolder}
      />

      <ProfileModal
        visible={profileVisible}
        onClose={() => setProfileVisible(false)}
        user={user || currentUser}
        onLogout={handleLogout}
      />

      <FileListModal
        visible={recentVisible}
        onClose={() => setRecentVisible(false)}
        title="Recent Files"
        files={recentFiles}
        onFilePress={handleModalFilePress}
        onActionPress={(item) => {
          setRecentVisible(false);
          openActionMenu(item);
        }}
      />

      <FileListModal
        visible={trashVisible}
        onClose={() => setTrashVisible(false)}
        title="Trash"
        files={trashFiles}
        isTrash={true}
        onRestore={handleRestore}
        onDelete={handleDeleteForever}
        onEmptyTrash={handleEmptyTrash}
        onFilePress={handleModalFilePress}
      />

      <FileListModal
        visible={searchVisible}
        onClose={() => setSearchVisible(false)}
        title="Search Results"
        files={searchResults}
        onFilePress={handleModalFilePress}
        onActionPress={(item) => {
          setSearchVisible(false);
          openActionMenu(item);
        }}
      />

      {/* Context-driven Modals */}
      <FileViewerModal />
      <FileActionMenu />
      <RenameModal />
      <MoveFileModal/>
    </View>
  );
}
