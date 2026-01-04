import { useState, useEffect } from 'react';
import { getFiles } from '../../../services/fileService';

const useFileLogic = () => {
  const [files, setFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchFiles = async () => {
    try {
      const fetchedFiles = await getFiles();
      setFiles(fetchedFiles);
    } catch (error) {
      console.error('Failed to fetch files:', error);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    fetchFiles();
    setIsLoading(false);
  }, []);

  return { files, isLoading, fetchFiles };
};

export default useFileLogic;
