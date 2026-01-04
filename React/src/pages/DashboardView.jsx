import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import FileList from '../components/dashboard/FileList';
import { getFiles, createFile } from '../services/fileService';
import DashboardContext from '../context/DashboardContext'; // Import the Context

const DashboardView = ({ user }) => {
  const [files, setFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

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

  // Bundle the functions to the context
  const contextValue = {
    fetchFiles,
    handleCreateFile
  };

  return (
    // Wrap the layout with the context
    <DashboardContext.Provider value={contextValue}>
      <DashboardLayout user={user}>
        {isLoading ? <p>Loading files...</p> : <FileList files={files} />}
      </DashboardLayout>
    </DashboardContext.Provider>
  );
};

export default DashboardView;