import { useState } from 'react';
import { shareFile, addFilePermissions } from '../../../services/fileService';
import { getUserByUsername } from '../../../services/userService';

const useShareLogic = (currentUser) => {
  const [shareModalState, setShareModalState] = useState({ isOpen: false, file: null });

  const handleShareClick = (file) => {
    setShareModalState({ isOpen: true, file });
  };

  const handleShareConfirm = async (fileId, username, permissionRole) => {
    if (permissionRole === 'remove') {
      try {
        await shareFile(fileId, username, 'remove');
        setShareModalState({ isOpen: false, file: null });
      } catch (error) {
        console.error("Failed to remove permissions:", error);
        if (error.message === 'User not found') {
          alert(`User "${username}" does not exist.`);
        } else {
          alert("Failed to remove permissions. Please try again.");
        }
      }
      return;
    }

    const permissions = permissionRole === 'editor' ? ['read', 'write'] : ['read'];
    try {
      const user = await getUserByUsername(username);

      if (currentUser && user.id === currentUser.id) {
        alert("You cannot share a file with yourself.");
        return;
      }
      
      try {
        // Try to create new permissions (POST)
        await addFilePermissions(fileId, user.id, permissions);
      } catch (error) {
        // If user already has permissions (400), update them using PATCH via shareFile
        if (error.status === 400) {
          await shareFile(fileId, username, permissions);
        } else {
          throw error;
        }
      }
      setShareModalState({ isOpen: false, file: null });
    } catch (error) {
      console.error("Failed to share file:", error);
      if (error.message === 'User not found') {
        alert(`User "${username}" does not exist.`);
      } else {
        alert("Failed to share file. Please try again.");
      }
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