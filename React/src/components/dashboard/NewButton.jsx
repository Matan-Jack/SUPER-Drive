import React, { useState, useEffect, useRef } from 'react';
import { useDashboard } from '../../context/DashboardContext';
import './dashboard_style/NewButton.css';
import { FaFolder, FaFile, FaUpload } from 'react-icons/fa';

const NewButton = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { handleCreateFile } = useDashboard(); 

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

  const handleCreateFileClick = () => {
    console.log('Create File clicked');
    // handleCreateFile(); // This is a placeholder from context
    setIsDropdownOpen(false);
  };

  const handleCreateDirectoryClick = () => {
    console.log('Create Directory clicked');
    setIsDropdownOpen(false);
  };

  const handleUploadClick = () => {
    console.log('Upload clicked');
    setIsDropdownOpen(false);
  };

  return (
    <div className="new-button-container" ref={dropdownRef}>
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
