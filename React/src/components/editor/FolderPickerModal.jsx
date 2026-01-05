import React from 'react';
import useFileLogic from '../dashboard/hooks/useFileLogic';
import Breadcrumbs from '../dashboard/features/Breadcrumbs';
import './FolderPicker.css';

const FolderPickerModal = ({ fileToMove, onConfirm, onCancel }) => {
  const { files, isLoading, navigationState, navigateTo, navigateToPathIndex, navigateToRoot } = useFileLogic();

  const handleMoveHere = () => {
    onConfirm(navigationState.currentFolderId);
  };

  const folders = files.filter(f => f.type === 'dir' && f.id !== fileToMove.id);

  return (
    <div className="folder-picker-overlay" onClick={onCancel}>
      <div className="folder-picker-window" onClick={(e) => e.stopPropagation()}>
        <div className="folder-picker-header">
          <h2>Move {fileToMove.name} to...</h2>
        </div>
        <div className="folder-picker-breadcrumbs">
          <Breadcrumbs
            root={navigationState.root}
            path={navigationState.path}
            onNavigateToPath={navigateToPathIndex}
            onNavigateToRoot={navigateToRoot}
          />
        </div>
        <div className="folder-picker-list">
          {isLoading && <p>Loading...</p>}
          {!isLoading && folders.length === 0 && <p>No folders here.</p>}
          {!isLoading && folders.map(folder => (
            <div key={folder.id} className="folder-item" onDoubleClick={() => navigateTo(folder)}>
              <span>📁</span> {folder.name}
            </div>
          ))}
        </div>
        <div className="folder-picker-footer">
          <button onClick={onCancel}>Cancel</button>
          <button 
            className="move-here-btn"
            onClick={handleMoveHere}
            disabled={navigationState.currentFolderId === fileToMove.parentId}
          >
            Move Here
          </button>
        </div>
      </div>
    </div>
  );
};

export default FolderPickerModal;
