import React from 'react';
import './dashboard_style/FileList.css';

const FileList = ({ files }) => {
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
              {file.type === 'dir' ? '📁' : '📄'}
            </div>
            <p className="file-name">{file.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FileList;
