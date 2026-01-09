import { useState } from 'react';
import { shareFile } from '../../../services/fileService';
import { shareFile, addFilePermissions } from '../../../services/fileService';
import { getUserByUsername } from '../../../services/userService';

const useShareLogic = () => {
  const [shareModalState, setShareModalState] = useState({ isOpen: false, file: null });

  const handleShareClick = (file) => {
    setShareModalState({ isOpen: true, file });
  };

  const handleShareConfirm = async (fileId, username, permissionRole) => {
    const permissions = permissionRole === 'editor' ? ['read', 'write'] : ['read'];
    try {
      await shareFile(fileId, username, permissions);
      setShareModalState({ isOpen: false, file: null });
    } catch (error) {
      console.error("Failed to share file:", error);
      alert("Failed to share file. Please check the username.");
      alert("Failed to share file. Please try again.");
    }
  };

  const handleShareCancel = () => {
    setShareModalState({ isOpen: false, file: null });
  };

  return {
    shareModalState,
    handleShareClick,
    handleShareConfirm,
    handleShareCancel,
  };
};

export default useShareLogic;