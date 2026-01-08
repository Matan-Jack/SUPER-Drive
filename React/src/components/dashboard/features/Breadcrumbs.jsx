import React from 'react';
import '../dashboard_style/Breadcrumbs.css';
import { FaHome, FaRegClock, FaStar, FaUsers, FaSearch } from 'react-icons/fa';

const Breadcrumbs = ({ path, onNavigate, onNavigateRoot, viewTitle }) => {
  
  const getRootIcon = () => {
    if (viewTitle === "Favorites") return <FaStar />;
    if (viewTitle === "Recent Files") return <FaRegClock />;
    if (viewTitle === "Shared with me") return <FaUsers />;
    if (viewTitle && viewTitle.startsWith("Results for")) return <FaSearch />;
    return <FaHome />;
  };

  return (
    <nav className="breadcrumbs">
      <button 
        className="breadcrumb-btn home-btn" 
        onClick={onNavigateRoot}
        title="Go to Root"
      >
      {getRootIcon()} {'|'}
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