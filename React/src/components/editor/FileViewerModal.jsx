import React, { useState, useEffect, useMemo } from 'react';
import ReactDOM from 'react-dom';
import { useDashboard } from '../dashboard/context/DashboardContext';
import { getFile } from '../../services/fileService';
import './FileViewerModal.css';
import { FaRegEye, FaBook, FaTrash } from 'react-icons/fa';

const FileViewerModal = () => {
  const { 
    editorState, resolveEditor, cancelEditor,
    shareModalState, handleShareConfirm, handleShareCancel,
    user
  } = useDashboard();

  // Editor State
  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const [originalData, setOriginalData] = useState(null);
  const [mode, setMode] = useState('view');
  const [isLoading, setIsLoading] = useState(false);

  // Share State
  const [shareUsername, setShareUsername] = useState('');
  const [sharePermission, setSharePermission] = useState('viewer');

  useEffect(() => {
    if (editorState.isOpen && editorState.data) {
      const initialData = {
        name: editorState.data.name || '',
        content: editorState.data.content,
      };
      
      setName(initialData.name);
      setMode(editorState.viewMode);

      if (initialData.content !== undefined) {
        setContent(initialData.content);
        setOriginalData(initialData);
      } else if (editorState.data.id) {
        const fetchContent = async () => {
          setIsLoading(true);
          try {
            const fullFile = await getFile(editorState.data.id);
            const fetchedContent = fullFile.content || '';
            setContent(fetchedContent);
            setOriginalData({ ...initialData, content: fetchedContent });
          } catch (error) {
            console.error('Failed to fetch file content:', error);
          } finally {
            setIsLoading(false);
          }
        };
        fetchContent();
      }
    }
  }, [editorState.data, editorState.viewMode, editorState.isOpen]);

  // Reset share form when opening share modal
  useEffect(() => {
    if (shareModalState.isOpen) {
      setShareUsername('');
      setSharePermission('viewer');
    }
  }, [shareModalState.isOpen]);

  const canEdit = useMemo(() => {
    if (!editorState.data || !user) return false;
    if (editorState.data.ownerId === user.id) return true;
    if (typeof editorState.data.canWrite === 'boolean') {
      return editorState.data.canWrite;
    }
    const perms = editorState.data.permissions?.[user.id];
    return Array.isArray(perms) && perms.includes('write');
  }, [editorState.data, user]);

  if (!editorState.isOpen && !shareModalState.isOpen) {
    return null;
  }

  const isShareMode = shareModalState.isOpen;
  const currentFile = isShareMode ? shareModalState.file : editorState.data;

  const handleSave = () => {
    resolveEditor({ name, content });
  };

  const handleCancel = () => {
    if (mode === 'edit' && editorState.viewMode === 'view') {
      setName(originalData.name);
      setContent(originalData.content);
      setMode('view');
    } else {
      cancelEditor();
    }
  };

  const onShareSubmit = () => {
    if (shareUsername.trim()) {
      handleShareConfirm(currentFile.id, shareUsername, sharePermission);
    }
  };

  const renderBody = () => {
    if (isShareMode) {
      return (
        <div className="file-viewer-modal-body">
          <div className="form-group">
            <label>Username to share with</label>
            <input
              type="text"
              value={shareUsername}
              onChange={(e) => setShareUsername(e.target.value)}
              placeholder="Enter username"
              autoFocus
            />
          </div>
          <div className="form-group">
            <label>Permission</label>
            <div className="permission-options">
              <button 
                className={`permission-card ${sharePermission === 'editor' ? 'selected' : ''}`}
                onClick={() => setSharePermission('editor')}
              >
                <FaBook size={18} />
                <span>Editor</span>
              </button>
              <button 
                className={`permission-card ${sharePermission === 'viewer' ? 'selected' : ''}`}
                onClick={() => setSharePermission('viewer')}
              >
                <FaRegEye size={18} />
                <span>Viewer</span>
              </button>
              <button 
                className={`permission-card ${sharePermission === 'remove' ? 'selected' : ''}`}
                onClick={() => setSharePermission('remove')}
                style={sharePermission === 'remove' ? { borderColor: '#dc3545', color: '#dc3545', backgroundColor: '#fff5f5' } : {}}
              >
                <FaTrash size={18} />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (isLoading) {
      return <p>Loading...</p>;
    }

    if (editorState.data.type === 'image') {
      return (
        <div className="image-view-body">
          <img src={`data:${editorState.data.mimeType};base64,${content}`} alt={name} />
        </div>
      );
    }

    if (mode === 'view') {
      return (
        <div className="view-mode-body">
          <pre>{content}</pre>
        </div>
      );
    }

    // Edit mode for text files
    return (
      <div className="file-viewer-modal-body">
        <div className="form-group">
          <label htmlFor="name">Name</label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="content">Content</label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>
      </div>
    );
  };

  return ReactDOM.createPortal(
    <div className="file-viewer-modal-overlay" onClick={isShareMode ? handleShareCancel : handleCancel}>
      <div 
        className="file-viewer-modal-window" 
        onClick={(e) => e.stopPropagation()}
        style={isShareMode ? { maxWidth: '450px' } : {}}
      >
        <div className="file-viewer-modal-header">
          <h2>{isShareMode ? `Share "${currentFile.name}"` : name}</h2>
          {!isShareMode && mode === 'view' && editorState.data.type !== 'image' && canEdit && (
            <button onClick={() => setMode('edit')} className="edit-button">Edit ✏️</button>
          )}
          {!isShareMode && mode === 'edit' && (
            <span className="editing-label">Editing...</span>
          )}
        </div>
        
        {renderBody()}

        <div className="file-viewer-modal-footer">
          {isShareMode ? (
            <>
              <button onClick={handleShareCancel}>Cancel</button>
              <button onClick={onShareSubmit} className="save-button" disabled={!shareUsername.trim()}>Share</button>
            </>
          ) : mode === 'view' ? (
            <button onClick={cancelEditor}>Close</button>
          ) : (
            <>
              <button onClick={handleCancel}>Cancel</button>
              <button onClick={handleSave} className="save-button" disabled={!name || !content}>Save</button>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default FileViewerModal;