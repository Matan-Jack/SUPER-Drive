import React, { useState, useEffect } from 'react';
import { getFile } from '../../../services/fileService';
import { useDashboard } from '../context/DashboardContext';
import { FaHome, FaRegClock, FaStar, FaTrash, FaUsers } from 'react-icons/fa'; // Import necessary icons
import '../dashboard_style/SideBar.css';
import NewButton from './NewButton';

const SideBar = ({ user }) => {
  const [pfpImage, setPfpImage] = useState(null);
  const { navigateToRoot, navigationState } = useDashboard(); 

  useEffect(() => {
    const fetchPfp = async () => {
      if (user?.imageId) {
        try {
          const file = await getFile(user.imageId);
          console.log(file.type);
          if (file?.type === 'image') {
            const imageUrl = `data:${file.mimeType};base64,${file.content}`;
            setPfpImage(imageUrl);
          }
        } catch (error) {
          console.error('Failed to fetch profile picture:', error);
          setPfpImage(null);
        }
      } else {
        setPfpImage(null);
      }
    };

    fetchPfp();
  }, [user?.imageId]);

  return (
    <div className="side-bar">
      <div className="user-info-sidebar">
        <div className="user-avatar-sidebar">
          {pfpImage ? (
            <img src={pfpImage} alt="Profile" />
          ) : (
            user.name.charAt(0).toUpperCase()
          )}
        </div>
        <span>Hello, {user.name}</span>
      </div>

      <NewButton />

      <nav className="navigation">
        <ul>
          <li>
            <button 
              className={`nav-button ${navigationState.root === 'drive' ? 'active' : ''}`}
              onClick={() => navigateToRoot('drive')}
            >
              <FaHome className="sidebar-icon" /> My Drive
            </button>
          </li>
          <li>
            <button 
              className={`nav-button ${navigationState.root === 'recent' ? 'active' : ''}`}
              onClick={() => navigateToRoot('recent')}
            >
              <FaRegClock className="sidebar-icon" /> Recent
            </button>
          </li>
          <li>
            <button 
              className={`nav-button ${navigationState.root === 'shared' ? 'active' : ''}`}
              onClick={() => navigateToRoot('shared')}
            >
              <FaUsers className="sidebar-icon" /> Shared With Me
            </button>
          </li>
          <li>
            <button 
              className={`nav-button ${navigationState.root === 'favorites' ? 'active' : ''}`}
              onClick={() => navigateToRoot('favorites')}
            >
              <FaStar className="sidebar-icon" /> Favorites
            </button>
          </li>
          <li>
            <button 
              className={`nav-button ${navigationState.root === 'trash' ? 'active' : ''}`}
              onClick={() => navigateToRoot('trash')}
            >
              <FaTrash className="sidebar-icon" /> Trash
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default SideBar;