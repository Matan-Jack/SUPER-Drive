import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { useDashboard } from '../dashboard/context/DashboardContext';
import { getFile } from '../../services/fileService';
import './FileViewerModal.css';

const FileViewerModal = () => {
  const { editorState, resolveEditor, cancelEditor } = useDashboard();
  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const [originalData, setOriginalData] = useState(null);
  const [mode, setMode] = useState('view');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (editorState.data) {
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
  }, [editorState.data, editorState.viewMode]);

  if (!editorState.isOpen) {
    return null;
  }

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

  const renderBody = () => {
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
    <div className="file-viewer-modal-overlay" onClick={handleCancel}>
      <div className="file-viewer-modal-window" onClick={(e) => e.stopPropagation()}>
        <div className="file-viewer-modal-header">
          <h2>{name}</h2>
          {mode === 'view' && editorState.data.type !== 'image' && (
            <button onClick={() => setMode('edit')} className="edit-button">Edit ✏️</button>
          )}
          {mode === 'edit' && (
            <span className="editing-label">Editing...</span>
          )}
        </div>
        
        {renderBody()}

        <div className="file-viewer-modal-footer">
          {mode === 'view' ? (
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
