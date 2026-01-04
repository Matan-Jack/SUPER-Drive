import React from 'react';
import { useDashboard } from './context/DashboardContext';
import { FaFile, FaFolder, FaImage } from 'react-icons/fa';
import './dashboard_style/FileList.css';

const FileIcon = ({ file }) => {
  if (file.type === 'dir') {
    return <FaFolder />;
  }
  if (file.type === 'image') {
    return <FaImage />;
  }
  return <FaFile />;
};

const FileList = () => {
  const { files, isLoading } = useDashboard();

  if (isLoading) {
    return <p>Loading files...</p>;
  }

  if (!files || files.length === 0) {
    return <p>No files to display.</p>;
  }

  return (
    <div className="file-list">
      <h2>My Files</h2>
      <div className="file-grid">
        {files.map(file => (
          <div key={file.id} className="file-item">
            <div className="file-icon">
              <FileIcon file={file} />
            </div>
            <p className="file-name">{file.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FileList;
