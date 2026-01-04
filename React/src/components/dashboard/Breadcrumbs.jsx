import React from 'react';
import { useDashboard } from './context/DashboardContext';
import './dashboard_style/Breadcrumbs.css';

const Breadcrumbs = () => {
  const { navigationState, navigateToPathIndex, navigateToRoot } = useDashboard();
  const { path } = navigationState;

  return (
    <nav className="breadcrumbs">
      <button className="breadcrumb-btn" onClick={navigateToRoot}>
        Root
      </button>
      {path.map((folder, index) => (
        <React.Fragment key={folder.id}>
          <span className="breadcrumb-separator">{'>'}</span>
          <button 
            className="breadcrumb-btn" 
            onClick={() => navigateToPathIndex(index)}
          >
            {folder.name}
          </button>
        </React.Fragment>
      ))}
    </nav>
  );
};

export default Breadcrumbs;
