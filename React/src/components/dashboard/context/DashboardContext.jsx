import React, { createContext, useContext, useState } from 'react';
import useFileLogic from '../hooks/useFileLogic';
import useEditorLogic from '../hooks/useEditorLogic';
import useNamePromptLogic from '../hooks/useNamePromptLogic';
import { getFile, patchFile, shareFile } from '../../../services/fileService';

const DashboardContext = createContext(null);

export const useDashboard = () => useContext(DashboardContext);

export const DashboardProvider = ({ children, user }) => {
  const fileLogic = useFileLogic();
  const editorLogic = useEditorLogic();
  const namePromptLogic = useNamePromptLogic();
  
  // Share Modal State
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

    // Open Editor Modal
    const result = await editorLogic.promptEditor({
      data: { ...file, content: originalContent },
      initialMode: 'view',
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

  // --- Construct Context ---
  const contextValue = {
    user,
    // Spread the new Logic Hook directly
    // This exposes: files, path, enterFolder, navigateBreadcrumb, loadCustomFiles, etc.
    ...fileLogic,     
    ...editorLogic,
    ...namePromptLogic,
    handleFileUpdate,
    handleFileRename,
    shareModalState,
    handleShareClick,
    handleShareConfirm,
    handleShareCancel,
  };

  return (
    <DashboardContext.Provider value={contextValue}>
      {children}
    </DashboardContext.Provider>
  );
};