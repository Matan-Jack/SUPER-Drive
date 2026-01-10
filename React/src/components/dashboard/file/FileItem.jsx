import React, { useState, useEffect, useRef } from 'react';
import { FaStar, FaTrash, FaEllipsisV, FaTrashRestore, FaTimes, FaShareAlt } from 'react-icons/fa';
import { useFileStrategy } from './useFileStrategy';
import { useDashboard } from '../context/DashboardContext';
import './FileItem.css';

const FileItem = ({ file }) => {
  const strategy = useFileStrategy(file);
  const { moveFileDirectly, handleToggleFavorite,handleMoveToTrash, handleRestoreFromTrash, handleDeleteForever, user, handleShareClick, currentFolderId } = useDashboard();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const menuRef = useRef(null);

  const isFavorited = file.favoritedBy && user && file.favoritedBy.includes(user.id);
  
  const isOwner = user && file.ownerId === user.id;
  const hasWritePermission = user && file.permissions && file.permissions[user.id] && file.permissions[user.id].includes('write');
  const canEdit = isOwner || hasWritePermission;

  // Disable trash if I am NOT the owner AND I am inside a folder (meaning it's a deep share)
  // If currentFolderId is null, I am at root (My Files or Shared with Me), so I can "Unshare" (Trash).
  const isTrashDisabled = !isOwner && currentFolderId;

  const handleMenuClick = (e) => {
    e.stopPropagation();
    setIsMenuOpen(!isMenuOpen);
  };

  const handleStarClick = (e) => {
    e.stopPropagation();
    handleToggleFavorite(file.id);
  };


  const handleTrashClick = (e) => {
    e.stopPropagation();
    handleMoveToTrash(file.id);
  };

  const handleRestoreClick = (e) => {
    e.stopPropagation();
    handleRestoreFromTrash(file.id);
  };

  const handleDeleteForeverClick = (e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to permanently delete "${file.name}"?`)) {
      handleDeleteForever(file.id);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', file.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (file.type === 'dir') {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (file.type === 'dir') {
      const draggedFileId = e.dataTransfer.getData('text/plain');
      if (draggedFileId && draggedFileId !== file.id) {
        moveFileDirectly(draggedFileId, file.id);
      }
    }
  };

  return (
    <div 
      className={`file-card ${isDragOver ? 'drag-over' : ''}`} 
      onClick={strategy.onBodyClick}
      draggable="true"
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="file-actions">
        <div className="actions-left">
          {file.trashed ? (
            <>
              <button className="action-btn restore-btn" onClick={handleRestoreClick} title="Restore">
                <FaTrashRestore />
              </button>
              <button className="action-btn delete-forever-btn" onClick={handleDeleteForeverClick} title="Delete Forever" style={{ color: 'red' }}>
                <FaTimes />
              </button>
            </>
          ) : (
            <button 
              className="action-btn trash-btn" 
              onClick={isTrashDisabled ? null : handleTrashClick} 
              title={isTrashDisabled ? "Cannot delete shared file" : "Move to Trash"}
              style={isTrashDisabled ? { opacity: 0.3, cursor: 'not-allowed' } : {}}
            >
              <FaTrash />
            </button>
          )}
        </div>
        <div className="actions-right" ref={menuRef}>
          {!file.trashed && <button className={`action-btn star-btn ${isFavorited ? 'favorited' : ''}`} onClick={handleStarClick}><FaStar /></button>}
          {canEdit && (
            <button 
              className="action-btn share-btn" 
              onClick={(e) => { e.stopPropagation(); handleShareClick(file); }}
              title="Share"
            >
              <FaShareAlt />
            </button>
          )}
          {!file.trashed && <button className="action-btn menu-btn" onClick={handleMenuClick}><FaEllipsisV /></button>}
        
          {isMenuOpen && (
            <div className="file-item-menu">
              {strategy.menuItems.map((item, index) => (
                <button 
                  key={index} 
                  className="menu-item-btn" 
                  onClick={(e) => {
                    e.stopPropagation();
                    item.action();
                    setIsMenuOpen(false);
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <strategy.Component file={file} />

      <div className="file-name-bar">
        <span className="file-name-text">{file.name}</span>
      </div>
    </div>
  );
};

export default FileItem;
