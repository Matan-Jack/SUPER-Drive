import React, { useState, useEffect } from 'react';
// Core React Native UI components
import { View, TouchableOpacity, Modal, Text, TextInput, Alert, Platform, KeyboardAvoidingView } from 'react-native';
import { useRouter } from 'expo-router';

// Local storage for saving auth token
import AsyncStorage from '@react-native-async-storage/async-storage';

// Icons
import { Ionicons } from '@expo/vector-icons';

// Image picker for uploading images
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';

// Styles and theme
import { styles } from '../styles/FabStyles';
import { useTheme } from '../context/ThemeContext';

// API base URL
import { API_BASE } from '@/config/api';

export default function FabMenu({ currentFolder, onUpdate }) {
  // Theme colors (dark/light)
  const { colors } = useTheme();

  // Router instance for navigation
  const router = useRouter();

  // Floating Action Button open/close state
  const [isFabOpen, setIsFabOpen] = useState(false);

  // Loading indicator for API requests
  const [loading, setLoading] = useState(false);

  // JWT token
  const [token, setToken] = useState(null);
  
  // ===== Folder creation state =====
  const [createFolderVisible, setCreateFolderVisible] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  
  // ===== File creation state =====
  const [createFileVisible, setCreateFileVisible] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileContent, setNewFileContent] = useState('');

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = await AsyncStorage.getItem('token');

      // If no token → redirect to login
      if (!storedToken) {
        router.replace('/LoginPage');
      } else {
        setToken(storedToken);
      }
    };
    checkAuth();
  }, []);

  // ===== Generic API call to create folder / file / image =====
  const uploadFileToBackend = async (payload) => {
    if (!token) return false;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/files`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      // Success response
      if (res.ok) {
        Alert.alert("Success", "Item created successfully");

        // Notify parent to refresh file list
        if (onUpdate) onUpdate();
        return true;
      } 
      // Backend error response
      else {
        const errorData = await res.json().catch(() => ({}));
        Alert.alert("Error", errorData.error || "Operation failed");
        return false;
      }
    } catch (e) {
      // Network / fetch error
      Alert.alert("Error", "Network error");
      return false;
    } finally {
      setLoading(false);
    }
  };

  // ===== Upload image from gallery =====
  const handleImageUpload = async () => {
    setIsFabOpen(false);

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.5,
      base64: true,
    });

    // If user selected an image
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const mimeType = asset.mimeType || 'image/jpeg'; // Fallback if mimeType is missing
      const payload = {
        name: asset.fileName || `upload_${Date.now()}.jpg`,
        type: 'image',
        parentId: currentFolder.id,
        content: `data:${mimeType};base64,${asset.base64}`
      };

      await uploadFileToBackend(payload);
    }
  };

  const handleDocumentUpload = async () => {
    setIsFabOpen(false);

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
      const base64Encoding = FileSystem?.EncodingType?.Base64 || 'base64';
      const fileUri = asset.fileCopyUri || asset.uri;
      const content = await FileSystem.readAsStringAsync(fileUri, {
        encoding: textEncoding
      });

      const payload = {
        name,
        type: 'file',
        parentId: currentFolder.id || currentFolder._id || null,
        content: content
      };

      await uploadFileToBackend(payload);
    }
  };

  const handleUploadChoice = () => {
    Alert.alert('Upload', 'Choose a source', [
      { text: 'Gallery', onPress: handleImageUpload },
      { text: 'Files', onPress: handleDocumentUpload },
      { text: 'Cancel', style: 'cancel' }
    ]);
  };

  // ===== Create a new text file =====
  const handleCreateFile = async () => {
    if (!newFileName.trim()) {
      Alert.alert("Error", "File name is required");
      return;
    }
    
    const payload = {
      name: newFileName,
      type: 'file', 
      parentId: currentFolder.id || currentFolder._id || null,
      content: newFileContent
    };
    
    const success = await uploadFileToBackend(payload);
    if (success) {
      setCreateFileVisible(false);
      setNewFileName('');
      setNewFileContent('');
    }
  };

  // ===== Create a new folder =====
  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;
    
    const payload = {
      name: newFolderName,
      type: 'dir',
      parentId: currentFolder.id,
      content: '' 
    };

    const success = await uploadFileToBackend(payload);
    if (success) {
      setCreateFolderVisible(false);
      setNewFolderName('');
    }
  };

  const isShared = currentFolder?.isShared;

  return (
    <>
      {/* Expanded FAB options */}
      {!isShared && isFabOpen && (
        <View style={styles.fabContainer}>

          {/* Create folder */}
          <TouchableOpacity 
            style={styles.fabOption}
            onPress={() => { 
              setIsFabOpen(false); 
              setNewFolderName('New Folder'); 
              setCreateFolderVisible(true); 
            }}
          >
            <Ionicons name="folder-open-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
          
          {/* Create text file */}
          <TouchableOpacity 
            style={styles.fabOption}
            onPress={() => { 
              setIsFabOpen(false); 
              setNewFileName('New-file.txt'); 
              setCreateFileVisible(true); 
            }}
          >
            <Ionicons name="document-text-outline" size={24} color={colors.primary} />
          </TouchableOpacity>

          {/* Upload image */}
          <TouchableOpacity 
            style={styles.fabOption}
            onPress={handleUploadChoice}
          >
            <Ionicons name="image-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>
      )}

      {/* Main floating action button */}
      <TouchableOpacity 
        style={[styles.fab, isShared && { backgroundColor: colors.primaryDisabled }]} 
        onPress={() => !isShared && setIsFabOpen(!isFabOpen)}
        activeOpacity={isShared ? 1 : 0.7}
      >
        <Ionicons name={isFabOpen ? "close" : "add"} size={30} color="#fff" />
      </TouchableOpacity>

      {/* ===== Create Folder Modal ===== */}
      <Modal
        visible={createFolderVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCreateFolderVisible(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>New Folder</Text>

            <TextInput
              style={styles.input}
              placeholder="Folder Name"
              value={newFolderName}
              onChangeText={setNewFolderName}
              autoFocus
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                onPress={() => setCreateFolderVisible(false)} 
                style={styles.cancelBtn}
              >
                <Text style={{ color: colors.textSecondary }}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                onPress={handleCreateFolder} 
                style={styles.createBtn}
              >
                <Text style={{ color: colors.white, fontWeight: 'bold' }}>
                  Create
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ===== Create File Modal ===== */}
      <Modal
        visible={createFileVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCreateFileVisible(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>New File</Text>

            <TextInput
              style={styles.input}
              placeholder="File Name"
              value={newFileName}
              onChangeText={setNewFileName}
            />

            <TextInput
              style={styles.textArea}
              placeholder="File Content..."
              value={newFileContent}
              onChangeText={setNewFileContent}
              multiline
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                onPress={() => setCreateFileVisible(false)} 
                style={styles.cancelBtn}
              >
                <Text style={{ color: colors.textSecondary }}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                onPress={handleCreateFile} 
                style={styles.createBtn}
              >
                <Text style={{ color: colors.white, fontWeight: 'bold' }}>
                  Create
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}
