import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { getToken } from '../../../services/auth';
import { getUserById } from '../../../services/userService';
import { useDashboard } from '../context/DashboardContext';
import { FaHome, FaRegClock, FaStar, FaTrash, FaUsers, FaUser } from 'react-icons/fa'; 
import '../dashboard_style/SideBar.css';
import NewButton from './NewButton';

const SideBar = ({ user }) => {
  // 1. Get navigateRoot from the context (this resets view to My Drive)
  const { navigateRoot, loadFavorites, loadRecent, loadTrash, handleEmptyTrash, loadShared, viewTitle, currentFolderId, currentFolderOwnerId } = useDashboard(); 
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [modalImage, setModalImage] = useState(null);

  // Check if we are inside a folder that belongs to someone else
  const isSharedFolder = currentFolderId && currentFolderOwnerId && currentFolderOwnerId !== user.id;

  const handleProfileClick = async () => {
    if (user && user.id) {
      try {
        const data = await getUserById(user.id);
        setProfileData(data);
        
        // Fetch Profile Image
        const token = getToken();
        if (token) {
          try {
            const response = await fetch(`/api/users/${user.id}/image`, {
              headers: { 'Authorization': `Bearer ${token}` },
            });
            if (response.ok) {
              const blob = await response.blob();
              setModalImage(URL.createObjectURL(blob));
            } else {
              setModalImage(null);
            }
          } catch (err) {
            console.error("Failed to fetch profile image", err);
            setModalImage(null);
          }
        }

        setShowProfileModal(true);
      } catch (error) {
        console.error("Failed to fetch profile data", error);
      }
    }
  };

  // Cleanup image URL when modal closes
  useEffect(() => {
    if (!showProfileModal && modalImage) {
      URL.revokeObjectURL(modalImage);
      setModalImage(null);
    }
  }, [showProfileModal, modalImage]);

  return (
    <div className="side-bar">

      <div style={isSharedFolder ? { opacity: 0.3, pointerEvents: 'none', filter: 'grayscale(100%)' } : {}}>
        <NewButton />
      </div>

      <nav className="navigation">
        <ul>
          <li>
            <button 
              className='nav-button'
              onClick={handleProfileClick}
            >
              <FaUser className="sidebar-icon" /> Profile
            </button>
          </li>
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

      {showProfileModal && profileData && ReactDOM.createPortal(
        <div className="profile-modal-overlay" onClick={() => setShowProfileModal(false)}>
          <div className="profile-modal-window" onClick={e => e.stopPropagation()}>
            <h2 className="profile-modal-header">User Profile</h2>
            
            <div className="profile-modal-avatar">
              {modalImage ? (
                <img src={modalImage} alt="Profile" />
              ) : (
                profileData.name?.charAt(0).toUpperCase()
              )}
            </div>

            <div className="profile-modal-field">
              <label className="profile-modal-label">Display Name</label>
              <div className="profile-modal-value">{profileData.name}</div>
            </div>
            
            <div className="profile-modal-field">
              <label className="profile-modal-label">Username</label>
              <div className="profile-modal-value">{profileData.username}</div>
            </div>
            
            <button onClick={() => setShowProfileModal(false)} className="profile-modal-close-btn">Close</button>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default SideBar;