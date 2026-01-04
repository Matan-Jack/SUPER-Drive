import { useState, useEffect, useCallback, useMemo } from 'react';
import { getRootFiles, getFile, deleteFile as deleteFileService } from '../../../services/fileService';

const useFileLogic = () => {
  const [currentFiles, setCurrentFiles] = useState([]);
  const [navigationState, setNavigationState] = useState({
    currentFolderId: null, // null represents "Root"
    path: [] // Array of objects: { id, name }
  });
  const [isLoading, setIsLoading] = useState(true);

  const fetchFiles = useCallback(async (folderId = null) => {
    setIsLoading(true);
    try {
      if (folderId) {
        const folder = await getFile(folderId);
        setCurrentFiles(folder.children || []);
      } else {
        const rootFiles = await getRootFiles();
        setCurrentFiles(rootFiles);
      }
    } catch (error) {
      console.error('Failed to fetch files:', error);
      setCurrentFiles([]); // Set to empty on error
    } finally {
      setIsLoading(false);
    }
  }, []);

  const navigateTo = useCallback((folder) => {
    setNavigationState(prevState => ({
      currentFolderId: folder.id,
      path: [...prevState.path, { id: folder.id, name: folder.name }],
    }));
  }, []);

  const navigateToPathIndex = useCallback((pathIndex) => {
    const newPath = navigationState.path.slice(0, pathIndex + 1);
    const newFolderId = newPath.length > 0 ? newPath[newPath.length - 1].id : null;
    setNavigationState({
      currentFolderId: newFolderId,
      path: newPath,
    });
  }, [navigationState.path]);

  const navigateToRoot = useCallback(() => {
    setNavigationState({
      currentFolderId: null,
      path: [],
    });
  }, []);

  useEffect(() => {
    fetchFiles(navigationState.currentFolderId);
  }, [navigationState.currentFolderId, fetchFiles]);

  const deleteFile = useCallback(async (fileId) => {
    try {
      await deleteFileService(fileId);
      await fetchFiles(navigationState.currentFolderId);
    } catch (error) {
      console.error('Failed to delete file:', error);
    }
  }, [fetchFiles, navigationState.currentFolderId]);

  return useMemo(() => ({
    files: currentFiles,
    isLoading,
    navigationState,
    navigateTo,
    navigateToPathIndex,
    navigateToRoot,
    deleteFile,
    fetchFiles: () => fetchFiles(navigationState.currentFolderId),
  }), [
    currentFiles, 
    isLoading, 
    navigationState, 
    navigateTo, 
    navigateToPathIndex, 
    navigateToRoot,
    deleteFile, 
    fetchFiles
  ]);
};

export default useFileLogic;
