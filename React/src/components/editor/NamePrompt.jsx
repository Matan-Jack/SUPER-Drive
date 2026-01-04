import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { useDashboard } from '../dashboard/context/DashboardContext';
import './NamePrompt.css';

const NamePrompt = () => {
  const { namePromptState, resolveNamePrompt, cancelNamePrompt } = useDashboard();
  const [name, setName] = useState('');

  useEffect(() => {
    if (namePromptState.data) {
      setName(namePromptState.data.name || '');
    }
  }, [namePromptState.data]);

  if (!namePromptState.isOpen) {
    return null;
  }

  const handleSave = () => {
    resolveNamePrompt({ name });
  };

  return ReactDOM.createPortal(
    <div className="name-prompt-overlay" onClick={cancelNamePrompt}>
      <div className="name-prompt-window" onClick={(e) => e.stopPropagation()}>
        <div className="name-prompt-header">
          <h2>{namePromptState.data.title || 'Enter Name'}</h2>
        </div>
        <div className="name-prompt-body">
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </div>
        <div className="name-prompt-footer">
          <button onClick={cancelNamePrompt}>Cancel</button>
          <button onClick={handleSave} className="save-button" disabled={!name}>Save</button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default NamePrompt;
