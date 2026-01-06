import React from 'react';
import useFileLogic from '../dashboard/hooks/useFileLogic';
import Breadcrumbs from '../dashboard/features/Breadcrumbs'; // Check path is correct relative to this file
import './FolderPickerModal.css';

const FolderPickerModal = ({ fileToMove, onConfirm, onCancel }) => {
  // Initialize an INDEPENDENT logic instance just for this modal
  const { 
    files, 
    isLoading, 
    path,              
    currentFolderId,   
    enterFolder,
    navigateBreadcrumb,
    navigateRoot
  } = useFileLogic();

  const handleMoveHere = () => {
    onConfirm(currentFolderId);
  };

  // Filter: Show only folders, and exclude the folder we are trying to move
  const folders = files.filter(f => f.type === 'dir' && f.id !== fileToMove.id);

  return (
    <div className="folder-picker-overlay" onClick={onCancel}>
      <div className="folder-picker-window" onClick={(e) => e.stopPropagation()}>
        <div className="folder-picker-header">
          <h2>Move "{fileToMove.name}" to...</h2>
        </div>
        
        <div className="folder-picker-breadcrumbs">
          <Breadcrumbs
            path={path}
            onNavigate={navigateBreadcrumb}
            onNavigateRoot={navigateRoot}
          />
        </div>

        <div className="folder-picker-list">
          {isLoading && <p>Loading...</p>}
          
          {!isLoading && folders.length === 0 && (
            <p className="empty-folder-msg">No subfolders here.</p>
          )}

          {!isLoading && folders.map(folder => (
            <div 
              key={folder.id} 
              className="folder-item" 
              onDoubleClick={() => enterFolder(folder)}
            >
              <span className="folder-icon">📁</span> {folder.name}
            </div>
          ))}
        </div>

        <div className="folder-picker-footer">
          <button className="cancel-btn" onClick={onCancel}>Cancel</button>
          <button 
            className="move-here-btn"
            onClick={handleMoveHere}
            // Disable if we are already in the file's current location
            disabled={currentFolderId === fileToMove.parentId}
          >
            Move Here
          </button>
        </div>
      </div>
    </div>
  );
};

export default FolderPickerModal;