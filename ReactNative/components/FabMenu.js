import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, Modal, Text, TextInput, Alert, Platform, KeyboardAvoidingView } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { styles } from '../styles/FabStyles';
import { useTheme } from '../context/ThemeContext';
import { API_BASE } from '@/config/api';

export default function FabMenu({ currentFolder, onUpdate }) {
  const { colors } = useTheme();
  const router = useRouter();
  const [isFabOpen, setIsFabOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState(null);
  
  // Folder State
  const [createFolderVisible, setCreateFolderVisible] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  
  // File State
  const [createFileVisible, setCreateFileVisible] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileContent, setNewFileContent] = useState('');

  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = await AsyncStorage.getItem('token');
      if (!storedToken) {
        router.replace('/LoginPage');
      } else {
        setToken(storedToken);
      }
    };
    checkAuth();
  }, []);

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
      if (res.ok) {
        Alert.alert("Success", "Item created successfully");
        if (onUpdate) onUpdate();
        return true;
      } else {
        const errorData = await res.json().catch(() => ({}));
        Alert.alert("Error", errorData.error || "Operation failed");
        return false;
      }
    } catch (e) {
      Alert.alert("Error", "Network error");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async () => {
    setIsFabOpen(false);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.5,
      base64: true,
    });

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

  const handleCreateFile = async () => {
    if (!newFileName.trim()) {
      Alert.alert("Error", "File name is required");
      return;
    }
    
    const payload = {
      name: newFileName,
      type: 'file', 
      parentId: currentFolder.id,
      content: newFileContent
    };
    
    const success = await uploadFileToBackend(payload);
    if (success) {
      setCreateFileVisible(false);
      setNewFileName('');
      setNewFileContent('');
    }
  };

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

  if (currentFolder.isShared) return null;

  return (
    <>
      {isFabOpen && (
        <View style={styles.fabContainer}>
          {/* Add Folder */}
          <TouchableOpacity 
            style={styles.fabOption}
            onPress={() => { setIsFabOpen(false); setNewFolderName('New Folder'); setCreateFolderVisible(true); }}
          >
            <Ionicons name="folder-open-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
          
          {/* Create File */}
          <TouchableOpacity 
            style={styles.fabOption}
            onPress={() => { setIsFabOpen(false); setNewFileName('New-file.txt'); setCreateFileVisible(true); }}
          >
            <Ionicons name="document-text-outline" size={24} color={colors.primary} />
          </TouchableOpacity>

          {/* Upload Image */}
          <TouchableOpacity 
            style={styles.fabOption}
            onPress={handleImageUpload}
          >
            <Ionicons name="image-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity style={styles.fab} onPress={() => setIsFabOpen(!isFabOpen)}>
        <Ionicons name={isFabOpen ? "close" : "add"} size={30} color="#fff" />
      </TouchableOpacity>

      {/* Create Folder Modal */}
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
              <TouchableOpacity onPress={() => setCreateFolderVisible(false)} style={styles.cancelBtn}>
                <Text style={{ color: colors.textSecondary }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleCreateFolder} style={styles.createBtn}>
                <Text style={{ color: colors.white, fontWeight: 'bold' }}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Create File Modal */}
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
              <TouchableOpacity onPress={() => setCreateFileVisible(false)} style={styles.cancelBtn}>
                <Text style={{ color: colors.textSecondary }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleCreateFile} style={styles.createBtn}>
                <Text style={{ color: colors.white, fontWeight: 'bold' }}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}