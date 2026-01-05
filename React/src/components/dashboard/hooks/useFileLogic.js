import { useState, useCallback, useMemo } from 'react';
import { getRootFiles, getFile, deleteFile as deleteFileService, moveFile, getFavorites, getRecent, getTrash, getSharedWithMe } from '../../../services/fileService';

const useFileLogic = (refreshFiles) => {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [fileToMove, setFileToMove] = useState(null);

  const deleteFile = useCallback(async (fileId) => {
    try {
      await deleteFileService(fileId);
      if(refreshFiles) refreshFiles();
    } catch (error) {
      console.error('Failed to delete file:', error);
    }
  }, [refreshFiles]);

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
      if(refreshFiles) refreshFiles();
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
      if(refreshFiles) refreshFiles();
    } catch (error) {
      console.error('Error moving file:', error);
    }
  };

  return useMemo(() => ({
    deleteFile,
    isPickerOpen,
    fileToMove,
    handleMoveFile,
    confirmMove,
    cancelMove,
    moveFileDirectly,
  }), [
    deleteFile,
    isPickerOpen,
    fileToMove,
  ]);
};

export default useFileLogic;