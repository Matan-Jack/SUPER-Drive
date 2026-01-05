import React from 'react';
import '../dashboard_style/Breadcrumbs.css';

const Breadcrumbs = ({ path, onNavigate }) => {
  return (
    <nav className="breadcrumbs">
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