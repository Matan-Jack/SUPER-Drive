import { useState, useCallback, useEffect, useMemo } from 'react';
import { 
  getRootFiles, 
  getFile, 
  deleteFile as deleteFileService, 
  moveFile as moveFileService 
} from '../../../services/fileService';

const useFileLogic = () => {
  // -------------------------------------------------------------------------
  // 1. STATE MANAGEMENT
  // -------------------------------------------------------------------------
  
  // Navigation State
  const [files, setFiles] = useState([]);
  const [currentFolderId, setCurrentFolderId] = useState(null); // null = Root
  const [path, setPath] = useState([]); // Breadcrumbs: [{ id, name }]
  const [isLoading, setIsLoading] = useState(false);

  // Action State (Move/Picker)
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [fileToMove, setFileToMove] = useState(null);

  // -------------------------------------------------------------------------
  // 2. THE ENGINE (Data Fetcher)
  // -------------------------------------------------------------------------
  
  // This is the Source of Truth. It simply loads whatever ID you give it.
  const refreshView = useCallback(async (folderId = currentFolderId) => {
    setIsLoading(true);
    try {
      let data;
      // If folderId is null/undefined, we are at Root
      if (!folderId) {
        data = await getRootFiles(); 
      } else {
        const folder = await getFile(folderId);
        // Ensure we handle cases where API returns the array directly or inside a property
        data = folder.children || folder || []; 
      }
      setFiles(Array.isArray(data) ? data : []); // Safety check
      setCurrentFolderId(folderId);
    } catch (error) {
      console.error('Failed to fetch files:', error);
      setFiles([]);
    } finally {
      setIsLoading(false);
    }
  }, [currentFolderId]);

  // Initial Load (Mount at Root)
  useEffect(() => {
    refreshView(null);
  }, []); // Run once on mount

  const injectFiles = useCallback((data) => {
    setCurrentFolderId(null);
    setPath([]);
    setFiles(Array.isArray(data) ? data : []); // Safety check
  }, []);

  // -------------------------------------------------------------------------
  // 3. NAVIGATION DRIVERS
  // -------------------------------------------------------------------------

  // Forward: Drill down into a folder (Push to history)
  const enterFolder = useCallback((folder) => {
    const newPath = [...path, { id: folder.id, name: folder.name }];
    setPath(newPath);
    refreshView(folder.id);
  }, [path, refreshView]);

  // Backward: Jump to a specific breadcrumb (Slice history)
  const navigateBreadcrumb = useCallback((index) => {
    // Keep everything up to the clicked index
    const newPath = path.slice(0, index + 1);
    const targetFolder = newPath[newPath.length - 1];
    
    setPath(newPath);
    refreshView(targetFolder.id);
  }, [path, refreshView]);

  // Reset: Go to Root (Clear history)
  const navigateRoot = useCallback(() => {
    setPath([]);
    refreshView(null);
  }, [refreshView]);

  // -------------------------------------------------------------------------
  // 4. FILE ACTIONS (Integrated)
  // -------------------------------------------------------------------------

  const deleteFile = useCallback(async (fileId) => {
    try {
      await deleteFileService(fileId);
      refreshView(); // Auto-refresh current view
    } catch (error) {
      console.error('Failed to delete file:', error);
    }
  }, [refreshView]);

  // --- Move / Picker Logic ---
  
  const handleMoveFile = useCallback((file) => {
    setFileToMove(file);
    setIsPickerOpen(true);
  }, []);

  const confirmMove = useCallback(async (destinationId) => {
    if (!fileToMove) return;
    try {
      await moveFileService(fileToMove.id, destinationId);
      setIsPickerOpen(false);
      setFileToMove(null);
      refreshView(); // Auto-refresh after move
    } catch (error) {
      console.error('Error confirming move:', error);
    }
  }, [fileToMove, refreshView]);

  const cancelMove = useCallback(() => {
    setIsPickerOpen(false);
    setFileToMove(null);
  }, []);

  const moveFileDirectly = useCallback(async (fileId, destinationId) => {
    try {
      await moveFileService(fileId, destinationId);
      refreshView();
    } catch (error) {
      console.error('Error moving file:', error);
    }
  }, [refreshView]);

  // -------------------------------------------------------------------------
  // 5. EXPORT
  // -------------------------------------------------------------------------

  return useMemo(() => ({
    // State
    files,
    path,
    currentFolderId,
    isLoading,
    
    // Navigation
    enterFolder,
    navigateBreadcrumb,
    navigateRoot,
    refreshView,
    injectFiles,

    // Actions
    deleteFile,
    isPickerOpen,
    fileToMove,
    handleMoveFile,
    confirmMove,
    cancelMove,
    moveFileDirectly,
  }), [
    files, path, currentFolderId, isLoading,
    enterFolder, navigateBreadcrumb, navigateRoot, refreshView,
    deleteFile, isPickerOpen, fileToMove, handleMoveFile, confirmMove, cancelMove, moveFileDirectly
  ]);
};

export default useFileLogic;