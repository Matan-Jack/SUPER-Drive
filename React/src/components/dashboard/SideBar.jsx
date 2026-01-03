import React, { useState, useEffect } from 'react';
import { getFile } from '../../services/fileService';
import './dashboard_style/SideBar.css';

const SideBar = ({ user, onNewFile }) => {
  const [pfpImage, setPfpImage] = useState(null);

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
      <button className="new-button">
        <span className="plus-icon">+</span> New
      </button>
      <button className="new-button" onClick={onNewFile}>
        <span className="plus-icon">🛠️</span> Dev: new file
      </button>
      <nav className="navigation">
        <ul>
          <li><a href="#my-drive">My Drive</a></li>
          <li><a href="#recent">Recent</a></li>
          <li><a href="#trash">Trash</a></li>
        </ul>
      </nav>
    </div>
  );
};

export default SideBar;
