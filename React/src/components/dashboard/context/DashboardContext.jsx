import React, { createContext, useContext } from 'react';
import useFileLogic from '../hooks/useFileLogic';
import useEditorLogic from '../hooks/useEditorLogic';
import useNamePromptLogic from '../hooks/useNamePromptLogic';
import useShareLogic from '../hooks/useShareLogic';
import { getFile, patchFile, deleteFile } from '../../../services/fileService';

const DashboardContext = createContext(null);

export const useDashboard = () => useContext(DashboardContext);

export const DashboardProvider = ({ children, user }) => {
  const fileLogic = useFileLogic();
  const editorLogic = useEditorLogic();
  const namePromptLogic = useNamePromptLogic();
  const shareLogic = useShareLogic();

  // Helper: we need this internally for the wrapper functions below
  const { refreshView } = fileLogic; 

  // --- Wrapper Actions (Complex Logic that combines API + UI) ---

  const handleFileUpdate = async (file) => {
    let originalContent = null;
    
    // Fetch full content if it's a text file
    if (file.type !== 'dir') {
      try {
        const fullFile = await getFile(file.id);
        originalContent = fullFile.content;
      } catch (error) {
        console.error("Failed to get original file content", error);
        return;
      }
    }

    const isOwner = user && file.ownerId === user.id;
    const hasWritePermission = user && file.permissions && file.permissions[user.id] && file.permissions[user.id].includes('write');
    const canEdit = isOwner || hasWritePermission;

    // Open Editor Modal
    const result = await editorLogic.promptEditor({
      data: { ...file, content: originalContent },
      initialMode: canEdit ? 'edit' : 'view',
    });

    if (!result) return;

    // Prepare Patch Payload
    const payload = {};
    if (result.name !== file.name) {
      payload.name = result.name;
    }
    if (originalContent !== null && result.content !== originalContent) {
      payload.content = result.content;
    }

    // Save Changes
    if (Object.keys(payload).length > 0) {
      try {
        await patchFile(file.id, payload);
        refreshView();
      } catch (error) {
        console.error("Failed to update file", error);
      }
    }
  };

  const handleToggleFavorite = async (fileId) => {
    try {
      await patchFile(fileId, { favorited: 1 });
      refreshView();
    } catch (error) {
      console.error("Failed to toggle favorite status", error);
    }
  };

  const handleFileRename = async (file) => {
    const result = await namePromptLogic.promptForName({
      title: 'Rename File',
      name: file.name,
    });

    if (result && result.name && result.name !== file.name) {
      try {
        await patchFile(file.id, { name: result.name });
        refreshView();
      } catch (error) {
        console.error("Failed to rename file", error);
      }
    }
  };


  const handleMoveToTrash = async (fileId) => {
    try {
      await patchFile(fileId, { trashed: true });
      refreshView();
    } catch (error) {
      console.error("Failed to move file to trash", error);
    }
  };

  const handleRestoreFromTrash = async (fileId) => {
    try {
      await patchFile(fileId, { trashed: false });
      refreshView();
    } catch (error) {
      console.error("Failed to restore file from trash", error);
    }
  };

  const handleDeleteForever = async (fileId) => {
    try {
      await deleteFile(fileId);
      refreshView();
    } catch (error) {
      console.error("Failed to delete file forever", error);
    }
  };

  const handleEmptyTrash = async () => {
    if (!fileLogic.files || fileLogic.files.length === 0) return;
    
    if (window.confirm(`Are you sure you want to permanently delete all ${fileLogic.files.length} items in the Trash?`)) {
      // Iterate and delete one by one as requested
      for (const file of fileLogic.files) {
        await deleteFile(file.id);
      }
      refreshView();
    }
  };

  // --- Construct Context ---
  const contextValue = {
    user,
    // Spread the new Logic Hook directly
    // This exposes: files, path, enterFolder, navigateBreadcrumb, loadCustomFiles, etc.
    ...fileLogic,     
    ...editorLogic,
    ...namePromptLogic,
    ...shareLogic,
    handleFileUpdate,
    handleFileRename,
    handleToggleFavorite,
    handleMoveToTrash,
    handleRestoreFromTrash,
    handleDeleteForever,
    handleEmptyTrash,
  };

  return (
    <DashboardContext.Provider value={contextValue}>
      {children}
    </DashboardContext.Provider>
  );
};