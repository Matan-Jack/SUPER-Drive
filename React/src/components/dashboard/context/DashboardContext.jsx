import React, { createContext, useContext, useCallback } from 'react';
import useNavigation from '../hooks/useNavigation';
import useFileLogic from '../hooks/useFileLogic';
import useEditorLogic from '../hooks/useEditorLogic';
import useNamePromptLogic from '../hooks/useNamePromptLogic';
import { getFile, patchFile } from '../../../services/fileService';

const DashboardContext = createContext(null);

export const useDashboard = () => useContext(DashboardContext);

export const DashboardProvider = ({ children, user }) => {
  const { navigationState, navigateTo, displayFiles, handleNavigate } = useNavigation();

  const refreshFiles = useCallback(() => {
    navigateTo(navigationState.path);
  }, [navigationState.path, navigateTo]);

  const fileLogic = useFileLogic(refreshFiles);
  const editorLogic = useEditorLogic();
  const namePromptLogic = useNamePromptLogic();

  const handleFileUpdate = async (file) => {
    let originalContent = null;
    if (file.type !== 'dir') {
      try {
        const fullFile = await getFile(file.id);
        originalContent = fullFile.content;
      } catch (error) {
        console.error("Failed to get original file content", error);
        return;
      }
    }

    const result = await editorLogic.promptEditor({
      data: { ...file, content: originalContent },
      initialMode: 'view',
    });

    if (!result) return;

    const payload = {};
    if (result.name !== file.name) {
      payload.name = result.name;
    }
    if (originalContent !== null && result.content !== originalContent) {
      payload.content = result.content;
    }

    if (Object.keys(payload).length > 0) {
      try {
        await patchFile(file.id, payload);
        refreshFiles();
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
        refreshFiles();
      } catch (error) {
        console.error("Failed to rename file", error);
      }
    }
  };

  const contextValue = {
    user,
    navigationState,
    navigateTo,
    displayFiles,
    refreshFiles,
    handleNavigate,
    ...fileLogic,
    ...editorLogic,
    ...namePromptLogic,
    handleFileUpdate,
    handleFileRename,
  };

  return (
    <DashboardContext.Provider value={contextValue}>
      {children}
    </DashboardContext.Provider>
  );
};