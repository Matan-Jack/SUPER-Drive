import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { API_BASE } from '@/config/api';
import { useRouter } from 'expo-router';

const DashboardContext = createContext(null);

export const useDashboard = () => useContext(DashboardContext);

export const DashboardProvider = ({ children }) => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentFolder, setCurrentFolder] = useState(null); // null = root
  const [path, setPath] = useState([]); // Breadcrumbs stack
  const [selectedFile, setSelectedFile] = useState(null);
  const [isFileLoading, setIsFileLoading] = useState(false);
  const [actionFile, setActionFile] = useState(null); // הקובץ שעליו מתבצעת הפעולה
  const [currentUser, setCurrentUser] = useState(null);
  const [isRenaming, setIsRenaming] = useState(false);
  const router = useRouter();

  const fetchFiles = useCallback(async (folderId = null) => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        router.replace('/LoginPage');
        return;
      }

      let url;
      if (folderId) {
        // התאמה ללוגיקה של React: קבלת תיקייה ספציפית
        url = `${API_BASE}/api/files/${folderId}`;
      } else {
        // התאמה ללוגיקה של React: קבלת קבצי Root
        url = `${API_BASE}/api/files?view=home`;
      }
      console.log('Fetching files from:', url);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 401) {
        await AsyncStorage.removeItem('token');
        router.replace('/LoginPage');
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to fetch files');
      }

      const data = await response.json();
      
      if (folderId) {
        // אם זו תיקייה, הקבצים נמצאים בתוך children
        setFiles(data.children || (Array.isArray(data) ? data : []));
      } else {
        setFiles(Array.isArray(data) ? data : []);
      }
      console.log('Files loaded');
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Could not load files');
    } finally {
      setLoading(false);
    }
  }, [router]);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;
      const response = await fetch(`${API_BASE}/auth/check`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCurrentUser(data.user);
      }
    } catch (error) {
      console.error("Failed to fetch user", error);
    }
  }, []);

  // טעינה מחדש בכל פעם שהתיקייה משתנה
  useEffect(() => {
    fetchFiles(currentFolder?.id || currentFolder?._id);
    if (!currentUser) {
      fetchCurrentUser();
    }
  }, [currentFolder, fetchFiles]);

  const enterFolder = (folder) => {
    console.log('Entering folder:', folder.name);
    console.log('Entering folder:', folder.name);
    setPath((prev) => [...prev, folder]);
    setCurrentFolder(folder);
  };

  const navigateUp = () => {
    if (path.length === 0) return;
    const newPath = [...path];
    newPath.pop(); // הסרת התיקייה האחרונה
    setPath(newPath);
    setCurrentFolder(newPath.length > 0 ? newPath[newPath.length - 1] : null);
  };

  const refresh = () => {
    fetchFiles(currentFolder?.id || currentFolder?._id);
  };

  const openFile = async (file) => {
    setIsFileLoading(true);
    setSelectedFile(file);

    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(`${API_BASE}/api/files/${file.id || file._id}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        // Merge with existing data to preserve properties like 'type' if missing in detail response
        setSelectedFile(prev => ({ ...prev, ...data }));
      } else {
        Alert.alert('Error', 'Failed to open file');
        setSelectedFile(null);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to open file');
      setSelectedFile(null);
    } finally {
      setIsFileLoading(false);
    }
  };

  const closeFile = () => {
    setSelectedFile(null);
    setIsFileLoading(false);
  };

  const updateFile = async (fileId, content) => {
    const token = await AsyncStorage.getItem('token');
    return fetch(`${API_BASE}/api/files/${fileId}`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });
  };

  const openActionMenu = (file) => {
    setActionFile(file);
  };

  const closeActionMenu = () => {
    setActionFile(null);
  };

  const renameFile = async (fileId, newName) => {
    const token = await AsyncStorage.getItem('token');
    return fetch(`${API_BASE}/api/files/${fileId}`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName }),
    });
  };

  const toggleFavorite = async (fileId, status) => {
    const token = await AsyncStorage.getItem('token');
    return fetch(`${API_BASE}/api/files/${fileId}`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ favorited: status }),
    });
  };

  const moveToTrash = async (fileId) => {
    const token = await AsyncStorage.getItem('token');
    return fetch(`${API_BASE}/api/files/${fileId}`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ trashed: true }),
    });
  };

  const createFile = async (payload) => {
    const token = await AsyncStorage.getItem('token');
    return fetch(`${API_BASE}/api/files`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  };

  return (
    <DashboardContext.Provider value={{
      files,
      loading,
      currentFolder,
      path,
      enterFolder,
      navigateUp,
      refresh,
      selectedFile,
      isFileLoading,
      openFile,
      closeFile,
      updateFile,
      actionFile,
      openActionMenu,
      closeActionMenu,
      currentUser,
      renameFile,
      toggleFavorite,
      moveToTrash,
      isRenaming,
      setIsRenaming,
      createFile
    }}>
      {children}
    </DashboardContext.Provider>
  );
};