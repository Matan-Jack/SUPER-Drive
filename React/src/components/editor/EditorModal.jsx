import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { useDashboard } from '../dashboard/context/DashboardContext';
import './EditorModal.css';

const EditorModal = () => {
  const { editorState, resolveEditor, cancelEditor } = useDashboard();
  const [name, setName] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (editorState.data) {
      setName(editorState.data.name || '');
      setContent(editorState.data.content || '');
    }
  }, [editorState.data]);

  if (!editorState.isOpen) {
    return null;
  }

  const handleSave = () => {
    resolveEditor({ name, content });
  };

  return ReactDOM.createPortal(
    <div className="editor-modal-overlay" onClick={cancelEditor}>
      <div className="editor-modal-window" onClick={(e) => e.stopPropagation()}>
        <div className="editor-modal-header">
          <h2>Edit File</h2>
        </div>
        <div className="editor-modal-body">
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
        <div className="editor-modal-footer">
          <button onClick={cancelEditor}>Cancel</button>
          <button onClick={handleSave} className="save-button" disabled={!name || !content}>Save</button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default EditorModal;
