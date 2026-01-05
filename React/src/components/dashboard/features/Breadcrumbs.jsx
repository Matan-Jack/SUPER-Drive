import React from 'react';
import '../dashboard_style/Breadcrumbs.css';

const rootDisplayNames = {
  drive: 'My Drive',
  shared: 'Shared With Me',
  favorites: 'Favorites',
  recent: 'Recent',
  trash: 'Trash',
};

const Breadcrumbs = ({ root, path, onNavigateToPath, onNavigateToRoot }) => {
  const rootName = rootDisplayNames[root] || 'My Drive';

  return (
    <nav className="breadcrumbs">
      <button className="breadcrumb-btn" onClick={() => onNavigateToRoot(root)}>
        {rootName}
      </button>
      {path.map((folder, index) => (
        <React.Fragment key={folder.id}>
          <span className="breadcrumb-separator">{'>'}</span>
          <button 
            className="breadcrumb-btn" 
            onClick={() => onNavigateToPath(index)}
          >
            {folder.name}
          </button>
        </React.Fragment>
      ))}
    </nav>
  );
};

export default Breadcrumbs;
