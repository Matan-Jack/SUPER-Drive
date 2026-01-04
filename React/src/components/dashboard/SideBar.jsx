import React, { useState, useEffect } from 'react';
import { getFile, createFile } from '../../services/fileService';
import { useDashboard } from '../../context/DashboardContext';
import './dashboard_style/SideBar.css';
import NewButton from './NewButton';

const SideBar = ({ user }) => {
  const [pfpImage, setPfpImage] = useState(null);
  const { fetchFiles } = useDashboard(); 

  // Dev Function, remove in production
  const handleDevCreateFile = async () => {
    try {
      console.log('Dev: Creating dummy file...');
      await createFile({ name: 'new_file.txt', content: 'Lorem ipsum dolor sit amet.', type: 'file' });
      
      // This calls the function in DashboardView -> updates state -> re-renders FileList
      await fetchFiles(); 
      console.log('Dev: File created and list refreshed.');
    } catch (error) {
      console.error('Failed to create file:', error);
    }
  };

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

      <button className="dev-button" onClick={handleDevCreateFile}>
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