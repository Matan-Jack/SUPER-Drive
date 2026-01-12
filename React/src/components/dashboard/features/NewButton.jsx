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

  // 1. Get currentFolderId and refreshView from the new context
  const { 
    promptEditor, 
    promptForName, 
    currentFolderId, 
    refreshView 
  } = useDashboard(); 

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
    setIsDropdownOpen(false);
    const result = await promptEditor({ 
      data: { name: 'new-file.txt', content: '' }, 
      initialMode: 'edit' 
    }); 
    
    if (result) {
      try {
        // 2. Use currentFolderId directly
        await createFile({ 
          ...result, 
          type: 'file', 
          parentId: currentFolderId 
        });
        await refreshView(); // Refresh the specific folder view
      } catch (error) {
        console.error('Failed to create file:', error);
      }
    }
  };

  const handleCreateDirectoryClick = async () => {
    setIsDropdownOpen(false);
    const result = await promptForName({ title: 'Create Directory', name: 'New Folder' });
    
    if (result) {
      try {
        // 2. Use currentFolderId directly
        await createFile({ 
          ...result, 
          type: 'dir',
          parentId: currentFolderId 
        });
        await refreshView();
      } catch (error) {
        console.error('Failed to create directory:', error);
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

    event.target.value = null;

    try {
      if (file.type.startsWith('image/')) {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ""));
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        const match = (dataUrl || "").match(dataUrlRe);
        if (!match || !match[3] || match[3].trim() === "") {
            throw new Error('Invalid or empty image content. Only non-empty png, jpeg, jpg, gif, webp are supported.');
        }

        await createFile({
          name: file.name,
          content: dataUrl,
          type: 'image',
          parentId: currentFolderId
        });

      } else { // Handles text files (text/plain, etc.)
        const isTextFile = file.type.startsWith('text/') || file.name.endsWith('.md') || file.name.endsWith('.txt');
        if (!isTextFile) {
          throw new Error('Unsupported file type. Please select an image or text file.');
        }

        const textContent = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ""));
          reader.onerror = reject;
          reader.readAsText(file, 'UTF-8');
        });

        if (!textContent || textContent.trim() === '') {
          console.error('File content is empty.');
          alert('Cannot upload an empty file.');
          return; 
        }

        await createFile({
          name: file.name,
          content: textContent,
          type: 'file',
          parentId: currentFolderId
        });
      }
      
      await refreshView();

    } catch (error) {
      console.error('Failed to upload file:', error);
      alert(error.message);
    }
  };

  return (
    <div className="new-button-container" ref={dropdownRef}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={onFileSelect}
        style={{ display: 'none' }}
        accept="image/*,text/plain,.md,.txt"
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