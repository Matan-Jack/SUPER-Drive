import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert, DeviceEventEmitter } from 'react-native';
import { API_BASE } from '@/config/api';
import { useRouter } from 'expo-router';
import { jwtDecode } from 'jwt-decode';
const DashboardContext = createContext(null);

export const useDashboard = () => useContext(DashboardContext);

export const DashboardProvider = ({ children, initialUser, viewType = 'home' }) => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentFolder, setCurrentFolder] = useState(null); 
  const [path, setPath] = useState([]); 
  const [selectedFile, setSelectedFile] = useState(null);
  const [isFileLoading, setIsFileLoading] = useState(false);
  const [actionFile, setActionFile] = useState(null); 
  const [currentUser, setCurrentUser] = useState(initialUser || null);
  const [renamingFile, setRenamingFile] = useState(null);
  const [movingFile, setMovingFile ] = useState(null);

  const router = useRouter();

  const fetchFiles = useCallback(async (folderId = null, showLoader = true) => {
    if (showLoader) setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        router.replace('/LoginPage');
        return;
      }

      let url;
      if (folderId) {
        url = `${API_BASE}/api/files/${folderId}`;
      } else {
        url = `${API_BASE}/api/files?view=${viewType}`;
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
      
      let fetchedFiles = [];
      if (folderId) {
        fetchedFiles = data.children || (Array.isArray(data) ? data : []);
      } else {
        fetchedFiles = Array.isArray(data) ? data : [];
      }
      // Filter out trashed or deleted files so they don't appear in Home, Shared, or Starred views
      setFiles(fetchedFiles.filter(f => !f.trashed && !f.isDeleted));
      console.log('Files loaded');
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Could not load files');
    } finally {
      if (showLoader) setLoading(false);
    }
  }, [router, viewType]);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;
      // Use jwt-decode to get userId directly from token (more reliable)

      const decoded = jwtDecode(token);
      const response = await fetch(`${API_BASE}/api/users/${decoded.userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        const userdata = await response.json();
        setCurrentUser(userdata);
      }
    } catch (error) {
      console.error("Failed to fetch user", error);
    }
  }, []);

  // Reload whenever the folder changes
  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener('resetDashboard', () => {
      setCurrentFolder(null);
      setPath([]);
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    fetchFiles(currentFolder?.id || currentFolder?._id);
    if (!currentUser) {
      fetchCurrentUser();
    }
  }, [currentFolder, fetchFiles]);

  const enterFolder = (folder) => {
    const isShared = viewType === 'shared' || currentFolder?.isShared || folder?.isShared || folder?.isExplicitlyShared;
    const nextFolder = isShared ? { ...folder, isShared: true } : folder;
    setPath((prev) => [...prev, nextFolder]);
    setCurrentFolder(nextFolder);
  };

  const navigateUp = () => {
    if (path.length === 0) return;
    const newPath = [...path];
    newPath.pop(); 
    setPath(newPath);
    setCurrentFolder(newPath.length > 0 ? newPath[newPath.length - 1] : null);
  };

  const refresh = (showLoader = true) => {
    fetchFiles(currentFolder?.id || currentFolder?._id, showLoader);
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
        if (data && data.metadata) {
          setSelectedFile(prev => ({
            ...prev,
            ...data.metadata,
            content: data.content
          }));
        } else {
          // Merge with existing data to preserve properties like 'type' if missing in detail response
          setSelectedFile(prev => ({ ...prev, ...data }));
        }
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
    // Optimistic update
    setFiles(prev => prev.map(f => {
      const currentId = String(f.id || f._id);
      const targetId = String(fileId);
      if (currentId === targetId) return { ...f, name: newName };
      return f;
    }));

    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(`${API_BASE}/api/files/${fileId}`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName }),
      });
      if (!response.ok) refresh(); // Revert on error
      return response;
    } catch (error) {
      refresh();
      throw error;
    }
  };

  const toggleFavorite = async (fileId) => {
    const file = files.find(f => String(f.id || f._id) === String(fileId));
    if (!file) return;

    const currentUserId = currentUser?.id || currentUser?.userId || currentUser?._id;
    if (!currentUserId) return;

    const isFavorited = file.favoritedBy && file.favoritedBy.includes(currentUserId);
    const newStatus = !isFavorited;
    console.log(`Toggling favorite for ${fileId}. New status: ${newStatus}`);
    
    // Optimistic update - Combined logic
    setFiles(prev => {
      // If we are in the favorites view and unfavoriting, remove it immediately
      if (viewType === 'favorite' && !newStatus) {
        return prev.filter(f => String(f.id || f._id) !== String(fileId));
      }
      
      // Otherwise, update the status in the list
      return prev.map(f => {
        const currentId = String(f.id || f._id);
        const targetId = String(fileId);
        if (currentId === targetId) {
          let newFavoritedBy = f.favoritedBy ? [...f.favoritedBy] : [];
          if (newStatus) {
            if (!newFavoritedBy.includes(currentUserId)) newFavoritedBy.push(currentUserId);
          } else {
            newFavoritedBy = newFavoritedBy.filter(id => id !== currentUserId);
          }
          return { ...f, favoritedBy: newFavoritedBy, favorited: newStatus };
        }
        return f;
      });
    });

    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(`${API_BASE}/api/files/${fileId}`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ favorited: newStatus }),
      });
      
      if (!response.ok) {
        console.error("Server returned error for toggleFavorite");
        refresh(); // Revert on error
      }
      return response;
    } catch (error) {
      console.error("Network error in toggleFavorite", error);
      refresh();
      throw error;
    }
  };

  const moveToTrash = async (fileId) => {
    // Optimistic update: remove from list immediately
    setFiles(prev => prev.filter(f => String(f.id || f._id) !== String(fileId)));

    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(`${API_BASE}/api/files/${fileId}`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ trashed: true }),
      });

      if (!response.ok) refresh(); // Revert on error
      return response;
    } catch (error) {
      refresh();
      throw error;
    }
  };

  const moveFile = async (fileId, destinationId) => {
    const token = await AsyncStorage.getItem('token');
    return fetch(`${API_BASE}/api/files/${fileId}`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ parentId: destinationId }),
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

  const resolveUserIdByUsername = async (username) => {
    const token = await AsyncStorage.getItem('token');
    if (!token) throw new Error('Unauthorized');

    const userRes = await fetch(`${API_BASE}/api/users/username/${encodeURIComponent(username)}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!userRes.ok) {
      const errorData = await userRes.json().catch(() => ({}));
      throw new Error(errorData.error || 'User not found');
    }
    const { id: pId } = await userRes.json();
    return pId;
  };

  const shareFile = async (fileId, username, permissions) => {
    const token = await AsyncStorage.getItem('token');
    if (!token) throw new Error('Unauthorized');

    const pId = await resolveUserIdByUsername(username);
    const payload = { pId, permissions };

    const res = await fetch(`${API_BASE}/api/files/${fileId}/permissions`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) return res;

    const errorData = await res.json().catch(() => ({}));
    if (res.status === 400 && errorData.error && errorData.error.includes('already exists')) {
      const patchRes = await fetch(`${API_BASE}/api/files/${fileId}/permissions/${pId}`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ permissions }),
      });
      if (!patchRes.ok) {
        const patchError = await patchRes.json().catch(() => ({}));
        throw new Error(patchError.error || 'Failed to update permissions');
      }
      return patchRes;
    }

    throw new Error(errorData.error || 'Failed to share file');
  };

  const removeShare = async (fileId, username) => {
    const token = await AsyncStorage.getItem('token');
    if (!token) throw new Error('Unauthorized');

    const pId = await resolveUserIdByUsername(username);
    const res = await fetch(`${API_BASE}/api/files/${fileId}/permissions/${pId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to remove permissions');
    }
    return res;
  };

  const searchFiles = async (query) => {
    const token = await AsyncStorage.getItem('token');
    if (!token) return [];
    try {
      const response = await fetch(`${API_BASE}/api/search/${encodeURIComponent(query)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        return await response.json();
      }
      return [];
    } catch (e) {
      console.error(e);
      return [];
    }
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
      renamingFile,
      setRenamingFile,
      createFile, 
      moveFile,
      movingFile,
      setMovingFile,
      shareFile,
      removeShare,
      searchFiles,
      viewType
    }}>
      {children}
    </DashboardContext.Provider>
  );
};
