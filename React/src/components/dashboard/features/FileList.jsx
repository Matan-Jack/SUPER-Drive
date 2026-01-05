import React from 'react';
import { useDashboard } from '../context/DashboardContext';
import FileItem from '../file/FileItem';
import LoadingIndicator from './LoadingIndicator';
import '../dashboard_style/FileList.css';

const FileList = () => {
  const { files, isLoading } = useDashboard();

  return (
    <div className="file-list-container">
      {isLoading && <LoadingIndicator />}
      <h2>My Files</h2>
      
      {!isLoading && !files?.length ? (
        <p>No files to display.</p>
      ) : (
        <div className="file-list-grid">
          {files.map(file => (
            <FileItem key={file.id} file={file} />
          ))}
        </div>
      )}
    </div>
  );
};

export default FileList;
