import React from 'react';
import FileItem from '../file/FileItem';
import LoadingIndicator from './LoadingIndicator';
import '../dashboard_style/FileList.css';

const FileList = ({ files, isLoading, title }) => {
  return (
    <div className="file-list-container">
      {isLoading && <LoadingIndicator />}
      <h2>{title || "My Files"}</h2>
      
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