import React from 'react';
import '../dashboard_style/Breadcrumbs.css';
import { FaHome } from 'react-icons/fa';

const Breadcrumbs = ({ path, onNavigate, onNavigateRoot }) => {
  return (
    <nav className="breadcrumbs">
      <button 
        className="breadcrumb-btn home-btn" 
        onClick={onNavigateRoot}
        title="Go to Root"
      >
      <FaHome /> {'|'}
       </button>
      {path.map((folder, index) => (
        <React.Fragment key={folder.id}>
          {index > 0 && <span className="breadcrumb-separator">{'>'}</span>}
          <button 
            className="breadcrumb-btn" 
            onClick={() => onNavigate(index)}
          >
            {folder.name}
          </button>
        </React.Fragment>
      ))}
    </nav>
  );
};

export default Breadcrumbs;