import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { 
  getRootFiles, 
  getFavorites,
  getRecent,
  getTrash,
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
  const [viewMode, setViewMode] = useState('files'); // 'files', 'favorites', 'recent', 'trash'
  const customRefresherRef = useRef(null); // add ref to notify custom refresher changes

  // Action State (Move/Picker)
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [fileToMove, setFileToMove] = useState(null);

  // -------------------------------------------------------------------------
  // 2. THE ENGINE (Data Fetcher)
  // -------------------------------------------------------------------------
  
  // This is the Source of Truth. It simply loads whatever ID you give it.
  const refreshView = useCallback(async (folderId = currentFolderId) => {
    // MODIFIED: Check for customRefresher first
    if (customRefresherRef.current) {
      console.log('Using custom refresher=', customRefresherRef.current);
      await customRefresherRef.current();
      return;
    }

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
      setViewMode('files');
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

  const loadFavorites = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getFavorites();
      injectFiles(data);
      customRefresherRef.current = loadFavorites;
      setViewMode('favorites');
    } catch (error) {
      console.error('Failed to load favorites:', error);
    } finally {
      setIsLoading(false);
    }
  }, [injectFiles]);

  const loadRecent = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getRecent();
      const recentFiles = data.slice(0, 15);
      injectFiles(recentFiles);
      customRefresherRef.current = loadRecent;
      setViewMode('recent');
    } catch (error) {
      console.error('Failed to load recent files:', error);
    } finally {
      setIsLoading(false);
    }
  }, [injectFiles]);

  const loadTrash = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getTrash();
      injectFiles(data);
      customRefresherRef.current = loadTrash;
      setViewMode('trash');
    } catch (error) {
      console.error('Failed to load trash files:', error);
    } finally {
      setIsLoading(false);
    }
  }, [injectFiles]);

  // -------------------------------------------------------------------------
  // 3. NAVIGATION DRIVERS
  // -------------------------------------------------------------------------

  // Forward: Drill down into a folder (Push to history)
  const enterFolder = useCallback((folder) => {
    console.log("Entering folder:", folder);
    customRefresherRef.current = null;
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
    customRefresherRef.current = null; // ADDED: Nullify customRefresher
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
    viewMode,
    
    // Navigation
    enterFolder,
    navigateBreadcrumb,
    navigateRoot,
    refreshView,
    injectFiles,
    loadFavorites,
    loadRecent,
    loadTrash,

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
    viewMode, enterFolder, navigateBreadcrumb, navigateRoot, refreshView, injectFiles, loadFavorites, loadRecent, loadTrash,
    deleteFile, isPickerOpen, fileToMove, handleMoveFile, confirmMove, cancelMove, moveFileDirectly
  ]);
};

export default useFileLogic;