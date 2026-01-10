import React, { useState, useEffect } from 'react';
import { getToken } from '../../../services/auth'; // Import getToken
import { useDashboard } from '../context/DashboardContext';
import { FaHome, FaRegClock, FaStar, FaTrash, FaUsers } from 'react-icons/fa'; 
import '../dashboard_style/SideBar.css';
import NewButton from './NewButton';

const SideBar = ({ user }) => {
  const [pfpImage, setPfpImage] = useState(null);
  
  // 1. Get navigateRoot from the context (this resets view to My Drive)
  const { navigateRoot, loadFavorites, loadRecent, loadTrash, handleEmptyTrash, loadShared, viewTitle, currentFolderId, currentFolderOwnerId } = useDashboard(); 

  // Check if we are inside a folder that belongs to someone else
  const isSharedFolder = currentFolderId && currentFolderOwnerId && currentFolderOwnerId !== user.id;

  useEffect(() => {
    let objectUrl = null; // To store the object URL for cleanup

    const fetchPfp = async () => {
      if (user?.id) { // Check user.id for the avatar endpoint
        try {
          const token = getToken();
          if (!token) {
            console.error('No token found, cannot fetch avatar');
            setPfpImage(null);
            return;
          }

          const response = await fetch(`/api/users/${user.id}/image`, {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            console.error('Failed to fetch profile picture:', response.statusText);
            setPfpImage(null);
            return;
          }

          const imageBlob = await response.blob();
          objectUrl = URL.createObjectURL(imageBlob); // Create an object URL from the blob
          setPfpImage(objectUrl);

        } catch (error) {
          console.error('Error fetching profile picture:', error);
          setPfpImage(null);
        }
      } else {
        setPfpImage(null);
      }
    };

    fetchPfp();

    // Cleanup function: revoke the object URL when the component unmounts or user.imageId changes
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [user?.id]); // Depend on user.id to re-fetch if the user changes

  return (
    <div className="side-bar">
      <div className="user-info-sidebar">
        <div className="user-avatar-sidebar">
          {pfpImage ? (
            <img src={pfpImage} alt="Profile" />
          ) : (
            // Fallback: Display first letter of user's name if no image or error
            user.name.charAt(0).toUpperCase()
          )}
        </div>
        <span>Hello, {user.name}</span>
      </div>

      <div style={isSharedFolder ? { opacity: 0.3, pointerEvents: 'none', filter: 'grayscale(100%)' } : {}}>
        <NewButton />
      </div>

      <nav className="navigation">
        <ul>
          <li>
            <button 
              className={`nav-button ${(!["Recent Files", "Shared with me", "Favorites", "trash"].includes(viewTitle) && !viewTitle?.startsWith("Results for")) ? 'active' : ''}`}
              onClick={navigateRoot}
            >
              <FaHome className="sidebar-icon" /> My Drive
            </button>
          </li>
          {/* Other buttons remain placeholders for now */}
          <li>
            <button 
              className={`nav-button ${viewTitle === 'Recent Files' ? 'active' : ''}`}
              onClick={loadRecent}
            >
              <FaRegClock className="sidebar-icon" /> Recent
            </button>
          </li>
          <li>
            <button 
              className={`nav-button ${viewTitle === 'Shared with me' ? 'active' : ''}`}
              onClick={loadShared}
            >
              <FaUsers className="sidebar-icon" /> Shared With Me
            </button>
          </li>
          <li>
            <button 
              className={`nav-button ${viewTitle === 'Favorites' ? 'active' : ''}`}
              onClick={loadFavorites}
            >
              <FaStar className="sidebar-icon" /> Favorites
            </button>
          </li>
          <li>
            <button 
              className='nav-button'
              onClick={loadTrash}
            >
              <FaTrash className="sidebar-icon" /> Trash
            </button>
          </li>
        </ul>

        {/* Show Empty Trash button only when in Trash view */}
        {viewTitle === 'trash' && (
          <div style={{ marginTop: '20px', padding: '0 10px' }}>
            <button className="primary-btn" style={{ width: '100%', backgroundColor: '#dc3545' }} onClick={handleEmptyTrash}>
              Empty Trash
            </button>
          </div>
        )}
      </nav>
    </div>
  );
};

export default SideBar;