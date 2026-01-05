import React, { useState, useEffect, useRef } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { createFile } from '../../../services/fileService';
import '../dashboard_style/NewButton.css';
import { FaFolder, FaFile, FaUpload } from 'react-icons/fa';

const dataUrlRe = /^data:(image\/(png|jpeg|jpg|gif|webp));base64,(.+)$/i;

const NewButton = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const fileInputRef = useRef(null);
  const { promptEditor, refreshFiles, promptForName, navigationState } = useDashboard(); 

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleNewButtonClick = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleCreateFileClick = async () => {
    setIsDropdownOpen(false); // Close dropdown immediately
    const result = await promptEditor({ 
      data: { name: 'new-file.txt', content: '' }, 
      initialMode: 'edit' 
    }); 
    
    if (result) {
      try {
        const parentId = navigationState.path.length > 0 ? navigationState.path[navigationState.path.length - 1].id : null;
        await createFile({ 
          ...result, 
          type: 'file', 
          parentId
        });
        await refreshFiles();
      } catch (error) {
        console.error('Failed to create file:', error);
        // Optionally, show an error to the user
      }
    }
  };

  const handleCreateDirectoryClick = async () => {
    setIsDropdownOpen(false);
    const result = await promptForName({ title: 'Create Directory', name: 'New Folder' });
    
    if (result) {
      try {
        const parentId = navigationState.path.length > 0 ? navigationState.path[navigationState.path.length - 1].id : null;
        await createFile({ 
          ...result, 
          type: 'dir',
          parentId
        });
        await refreshFiles();
      } catch (error) {
        console.error('Failed to create directory:', error);
        // Optionally, show an error to the user
      }
    }
  };

  const handleUploadClick = () => {
    setIsDropdownOpen(false);
    fileInputRef.current.click();
  };

  const onFileSelect = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    event.target.value = null; // Reset file input

    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const match = dataUrl.match(dataUrlRe);
      if (!match) {
        throw new Error('Invalid image format. Only png, jpeg, jpg, gif, webp are supported.');
      }

      const mimeType = match[1];
      const base64Content = match[3];

      const parentId = navigationState.path.length > 0 ? navigationState.path[navigationState.path.length - 1].id : null;
      await createFile({
        name: file.name,
        content: base64Content,
        type: 'image',
        mimeType: mimeType,
        parentId
      });

      await refreshFiles();
    } catch (error) {
      console.error('Failed to upload image:', error);
      // Optionally, show an error to the user
    }
  };

  return (
    <div className="new-button-container" ref={dropdownRef}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={onFileSelect}
        style={{ display: 'none' }}
        accept="image/*"
      />
      <button className="new-button" onClick={handleNewButtonClick}>
        <span className="plus-icon">+</span> New
      </button>
      <div className={`dropdown-menu ${isDropdownOpen ? 'open' : ''}`}>
          <div className="dropdown-item" onClick={handleCreateFileClick}>
            <FaFile size={18} className="dropdown-icon file-icon" />
            <span>File</span>
          </div>
          <div className="dropdown-item" onClick={handleCreateDirectoryClick}>
            <FaFolder size={18} className="dropdown-icon folder-icon" />
            <span>Folder</span>
          </div>
          <div className="dropdown-item" onClick={handleUploadClick}>
            <FaUpload size={18} className="dropdown-icon upload-icon" />
            <span>Upload</span>
          </div>
        </div>
    </div>
  );
};

export default NewButton;