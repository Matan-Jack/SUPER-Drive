import { useState, useEffect, useCallback, useMemo } from 'react';
import { getRootFiles, getFile, deleteFile as deleteFileService, moveFile, getFavorites, getRecent, getTrash, getSharedWithMe } from '../../../services/fileService';

const useFileLogic = () => {
  const [currentFiles, setCurrentFiles] = useState([]);
  const [navigationState, setNavigationState] = useState({
    root: 'drive', // 'drive', 'favorites', 'recent', 'trash'
    currentFolderId: null,
    path: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [fileToMove, setFileToMove] = useState(null);

  const fetchFiles = useCallback(async (folderId = null, root = 'drive') => {
    setIsLoading(true);
    try {
      if (folderId) {
        const folder = await getFile(folderId);
        setCurrentFiles(folder.children || []);
      } else {
        switch (root) {
          case 'drive':
            setCurrentFiles(await getRootFiles());
            break;
          case 'favorites':
            setCurrentFiles(await getFavorites());
            break;
          case 'shared':
            setCurrentFiles(await getSharedWithMe());
            break;
          case 'recent':
            setCurrentFiles(await getRecent());
            break;
          case 'trash':
            setCurrentFiles(await getTrash());
            break;
          default:
            setCurrentFiles([]);
        }
      }
    } catch (error) {
      console.error('Failed to fetch files:', error);
      setCurrentFiles([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const navigateTo = useCallback((folder) => {
    setNavigationState(prevState => ({
      ...prevState,
      currentFolderId: folder.id,
      path: [...prevState.path, { id: folder.id, name: folder.name }],
    }));
  }, []);

  const navigateToPathIndex = useCallback((pathIndex) => {
    setNavigationState(prevState => {
      const newPath = prevState.path.slice(0, pathIndex + 1);
      const newFolderId = newPath.length > 0 ? newPath[newPath.length - 1].id : null;
      return { ...prevState, currentFolderId: newFolderId, path: newPath };
    });
  }, []);

  const navigateToRoot = useCallback((root = 'drive') => {
    setNavigationState({
      root,
      currentFolderId: null,
      path: [],
    });
  }, []);

  useEffect(() => {
    fetchFiles(navigationState.currentFolderId, navigationState.root);
  }, [navigationState.currentFolderId, navigationState.root, fetchFiles]);

  const deleteFile = useCallback(async (fileId) => {
    try {
      await deleteFileService(fileId);
      await fetchFiles(navigationState.currentFolderId, navigationState.root);
    } catch (error) {
      console.error('Failed to delete file:', error);
    }
  }, [fetchFiles, navigationState.currentFolderId, navigationState.root]);

  const handleMoveFile = (file) => {
    setFileToMove(file);
    setIsPickerOpen(true);
  };

  const confirmMove = async (destinationId) => {
    if (!fileToMove) return;

    try {
      await moveFile(fileToMove.id, destinationId);
      setIsPickerOpen(false);
      setFileToMove(null);
      await fetchFiles(navigationState.currentFolderId, navigationState.root);
    } catch (error) {
      console.error('Error confirming move:', error);
    }
  };

  const cancelMove = () => {
    setIsPickerOpen(false);
    setFileToMove(null);
  };

  const moveFileDirectly = async (fileId, destinationId) => {
    try {
      await moveFile(fileId, destinationId);
      await fetchFiles(navigationState.currentFolderId, navigationState.root);
    } catch (error) {
      console.error('Error moving file:', error);
    }
  };

  return useMemo(() => ({
    files: currentFiles,
    isLoading,
    navigationState,
    navigateTo,
    navigateToPathIndex,
    navigateToRoot,
    deleteFile,
    fetchFiles: () => fetchFiles(navigationState.currentFolderId, navigationState.root),
    isPickerOpen,
    fileToMove,
    handleMoveFile,
    confirmMove,
    cancelMove,
    moveFileDirectly,
  }), [
    currentFiles,
    isLoading,
    navigationState,
    navigateTo,
    navigateToPathIndex,
    navigateToRoot,
    deleteFile,
    fetchFiles,
    isPickerOpen,
    fileToMove,
  ]);
};

export default useFileLogic;
