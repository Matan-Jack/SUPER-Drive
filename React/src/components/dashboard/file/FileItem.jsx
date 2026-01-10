import React, { useState, useEffect, useRef } from 'react';
import { FaStar, FaTrash, FaEllipsisV, FaTrashRestore, FaTimes } from 'react-icons/fa';
import { useFileStrategy } from './useFileStrategy';
import { useDashboard } from '../context/DashboardContext';
import './FileItem.css';

const FileItem = ({ file }) => {
  const strategy = useFileStrategy(file);
  const { moveFileDirectly, handleToggleFavorite, handleMoveToTrash, handleRestoreFromTrash, handleDeleteForever, user } = useDashboard();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const menuRef = useRef(null);

  const isFavorited = file.favoritedBy && user && file.favoritedBy.includes(user.id);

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
            <button className="action-btn trash-btn" onClick={handleTrashClick} title="Move to Trash">
              <FaTrash />
            </button>
          )}
        </div>
        <div className="actions-right" ref={menuRef}>
          {!file.trashed && <button className={`action-btn star-btn ${isFavorited ? 'favorited' : ''}`} onClick={handleStarClick}><FaStar /></button>}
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
