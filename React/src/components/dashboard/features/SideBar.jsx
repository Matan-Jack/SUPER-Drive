import React, { useState, useEffect } from 'react';
import { getFile } from '../../../services/fileService';
import { useDashboard } from '../context/DashboardContext';
import { FaHome, FaRegClock, FaStar, FaTrash, FaUsers } from 'react-icons/fa'; 
import '../dashboard_style/SideBar.css';
import NewButton from './NewButton';

const SideBar = ({ user }) => {
  const [pfpImage, setPfpImage] = useState(null);
  
  // 1. Get navigateRoot from the context (this resets view to My Drive)
  const { navigateRoot } = useDashboard(); 

  useEffect(() => {
    const fetchPfp = async () => {
      if (user?.imageId) {
        try {
          const file = await getFile(user.imageId);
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
              className='nav-button'
              onClick={navigateRoot} // 2. Connected to the new function
            >
              <FaHome className="sidebar-icon" /> My Drive
            </button>
          </li>
          {/* Other buttons remain placeholders for now */}
          <li>
            <button 
              className='nav-button'
              onClick={() => console.log("Navigate to Recent (not implemented)")}
            >
              <FaRegClock className="sidebar-icon" /> Recent
            </button>
          </li>
          <li>
            <button 
              className='nav-button'
              onClick={() => console.log("Navigate to Shared (not implemented)")}
            >
              <FaUsers className="sidebar-icon" /> Shared With Me
            </button>
          </li>
          <li>
            <button 
              className='nav-button'
              onClick={() => console.log("Navigate to Favorites (not implemented)")}
            >
              <FaStar className="sidebar-icon" /> Favorites
            </button>
          </li>
          <li>
            <button 
              className='nav-button'
              onClick={() => console.log("Navigate to Trash (not implemented)")}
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