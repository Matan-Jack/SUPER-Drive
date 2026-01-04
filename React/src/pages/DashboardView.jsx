import React, { useState, useEffect, useRef } from 'react';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import FileList from '../components/dashboard/FileList';
import EditorModal from '../components/editor/EditorModal';
import NamePrompt from '../components/editor/NamePrompt';
import { getFiles, createFile } from '../services/fileService';
import DashboardContext from '../context/DashboardContext'; // Import the Context

const DashboardView = ({ user }) => {
  const [files, setFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editorState, setEditorState] = useState({ isOpen: false, data: null });
  const [namePromptState, setNamePromptState] = useState({ isOpen: false, data: null });
  const editorResolverRef = useRef(null);
  const namePromptResolverRef = useRef(null);

  // YOUR IMPLEMENTATION STAYS HERE
  const fetchFiles = async () => {
    try {
      const fetchedFiles = await getFiles();
      setFiles(fetchedFiles);
    } catch (error) {
      console.error('Failed to fetch files:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const handleCreateFile = async () => {
    // Creation for the new file, not implemented yet.
    console.log('File Created');
  };

  const promptEditor = (initialData) => {
    setEditorState({ isOpen: true, data: initialData });
    return new Promise((resolve) => {
      editorResolverRef.current = resolve;
    });
  };

  const resolveEditor = (result) => {
    if (editorResolverRef.current) {
      editorResolverRef.current(result);
    }
    setEditorState({ isOpen: false, data: null });
  };

  const cancelEditor = () => {
    if (editorResolverRef.current) {
      editorResolverRef.current(null);
    }
    setEditorState({ isOpen: false, data: null });
  };

  const promptForName = (options) => {
    setNamePromptState({ isOpen: true, data: options });
    return new Promise((resolve) => {
      namePromptResolverRef.current = resolve;
    });
  };

  const resolveNamePrompt = (result) => {
    if (namePromptResolverRef.current) {
      namePromptResolverRef.current(result);
    }
    setNamePromptState({ isOpen: false, data: null });
  };

  const cancelNamePrompt = () => {
    if (namePromptResolverRef.current) {
      namePromptResolverRef.current(null);
    }
    setNamePromptState({ isOpen: false, data: null });
  };

  // Bundle the functions to the context
  const contextValue = {
    files,
    isLoading,
    fetchFiles,
    handleCreateFile,
    editorState,
    promptEditor,
    resolveEditor,
    cancelEditor,
    namePromptState,
    promptForName,
    resolveNamePrompt,
    cancelNamePrompt,
  };

  return (
    // Wrap the layout with the context
    <DashboardContext.Provider value={contextValue}>
      <>
        <EditorModal />
        <NamePrompt />
        <DashboardLayout user={user}>
          {isLoading ? <p>Loading files...</p> : <FileList files={files} />}
        </DashboardLayout>
      </>
    </DashboardContext.Provider>
  );
};

export default DashboardView;