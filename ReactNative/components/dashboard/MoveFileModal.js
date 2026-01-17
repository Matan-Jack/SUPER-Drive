import React, { useState, useEffect, useMemo } from 'react';
import { Modal, View, Text, TouchableOpacity, FlatList, Alert, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDashboard } from '../../context/DashboardContext';
import { useTheme } from '../../context/ThemeContext';
import { API_BASE } from '@/config/api';
import { IconSymbol } from '../ui/icon-symbol';
import { getMoveFileModalStyles } from '../../styles/MoveFileModalStyles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function MoveFileModal() {
  const { movingFile, setMovingFile, moveFile, refresh } = useDashboard();
  const { colors } = useTheme();
  const styles = useMemo(() => getMoveFileModalStyles(colors), [colors]);
  const insets = useSafeAreaInsets();
  
  const [currentFolder, setCurrentFolder] = useState(null); // null = root
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [path, setPath] = useState([]);
  const [selectedFolderId, setSelectedFolderId] = useState(null);


  useEffect(() => {
    if (movingFile) {
      setCurrentFolder(null);
      setPath([]);
      setSelectedFolderId(null);
      fetchFolders(null);
    }
  }, [movingFile]);

  const fetchFolders = async (folderId) => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      let url = `${API_BASE}/api/files`;
      if (folderId) {
        url += `?parentId=${folderId}`;
      }

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        const data = await res.json();
        // Filter only folders and exclude the file being moved (if it's a folder)
        
        if (Array.isArray(data)) {
          const movingId = String(movingFile.id || movingFile._id);
          const folderList = data.filter(f => {
            const isDir = f.type === 'dir' || f.type === 'folder';
            const fId = String(f.id || f._id);
            return isDir && fId !== movingId;
          });
          setFolders(folderList);
        }
      }
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  const handleMove = async () => {
    try {
        const destId = selectedFolderId 
        ? selectedFolderId 
        : (currentFolder ? (currentFolder.id || currentFolder._id) : null);      
      const res = await moveFile(movingFile.id || movingFile._id, destId);
      if (res.ok) {
        refresh();
        setMovingFile(null);
        Alert.alert("Success", "File moved");
      } else {
        Alert.alert("Error", "Failed to move file");
      }
    } catch (e) {
      Alert.alert("Error", "Failed to move file");
    }
  };

  const enterFolder = (folder) => {
    setPath([...path, folder]);
    setCurrentFolder(folder);
    setSelectedFolderId(null)
    fetchFolders(folder.id || folder._id);
  };

  const goUp = () => {
    if (path.length === 0) return;
    const newPath = [...path];
    newPath.pop();
    setPath(newPath);
    const parent = newPath.length > 0 ? newPath[newPath.length - 1] : null;
    setSelectedFolderId(null)
    setCurrentFolder(parent);
    fetchFolders(parent ? (parent.id || parent._id) : null);
  };

  if (!movingFile) return null;

  return (
     <Modal visible={!!movingFile} animationType="slide" onRequestClose={() => setMovingFile(null)}>
        <View style={[styles.container, { paddingTop: insets.top }]}>
           <View style={styles.header}>
              <TouchableOpacity onPress={() => setMovingFile(null)}>
                 <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <Text style={styles.title}>Move to...</Text>
              <TouchableOpacity onPress={handleMove}>
                 <Text style={styles.moveText}>Move here</Text>
              </TouchableOpacity>
           </View>
           
           <View style={styles.breadcrumbs}>
              {path.length > 0 && (
                 <TouchableOpacity onPress={goUp} style={styles.backButton}>
                    <IconSymbol name="chevron.left" size={24} color={colors.textTitle} />
                    <Text style={{color: colors.textTitle}}>Back</Text>
                 </TouchableOpacity>
              )}
              <Text style={styles.pathText}>
                 {currentFolder ? currentFolder.name : 'My Drive'}
              </Text>
           </View>

           {loading ? <ActivityIndicator style={{marginTop: 20}} color={colors.primary} /> : (
              <FlatList
                 data={folders}
                 keyExtractor={item => item.id || item._id}
            
                    renderItem={({item}) => {
                    const itemId = item.id || item._id;
                    const isSelected = itemId === selectedFolderId;
                    return (
                    <TouchableOpacity 
                        style={[styles.folderItem, isSelected && styles.selectedFolderItem]} 
                        onPress={() => {
                            if (isSelected) {
                                enterFolder(item);
                            } else {
                                setSelectedFolderId(itemId);
                            }
                        }}
                    >
                       <IconSymbol name={isSelected ? "folder.fill" : "folder"} size={30} color={colors.primary} />
                       <Text style={[styles.folderName, isSelected && styles.selectedFolderText]}>{item.name}</Text>
                    </TouchableOpacity>
                 )}}
                    ListEmptyComponent={
                    <View style={{ padding: 20, alignItems: 'center' }}>
                       <Text style={{ color: colors.textSecondary }}>No folders found</Text>
                    </View>
                 }
              />
           )}
        </View>
     </Modal>
  );
}
