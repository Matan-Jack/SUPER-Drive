import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import FileList from '../components/dashboard/FileList';
import { getFiles, createFile } from '../services/fileService';

const DashboardView = ({ user }) => {
  const [files, setFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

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
    try {
      await createFile('new_file.txt', 'Lorem ipsum dolor sit amet.');
      await fetchFiles(); // Re-fetch files after creation
    } catch (error) {
      console.error('Failed to create file:', error);
    }
  };

  return (
    <DashboardLayout user={user} onNewFile={handleCreateFile}>
      {isLoading ? <p>Loading files...</p> : <FileList files={files} />}
    </DashboardLayout>
  );
};

export default DashboardView;
