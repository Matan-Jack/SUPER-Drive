import { useState } from 'react';
import { shareFile } from '../../../services/fileService';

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