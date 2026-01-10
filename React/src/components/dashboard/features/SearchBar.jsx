import React, { useState, useRef, useEffect } from 'react';
import { FaFolder, FaFile, FaFileImage } from 'react-icons/fa';
import useDebouncedSearch from '../hooks/useDebouncedSearch';
import { useDashboard } from '../context/DashboardContext';
import '../dashboard_style/TopBar.css';

const SearchBar = ({ onSearch }) => {
  const { viewTitle, enterFolder, handleFileUpdate } = useDashboard();
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef(null);

  const { results, isLoading } = useDebouncedSearch(query, 200);


  useEffect(() => {
    setShowSuggestions(Boolean(query.trim()));
  }, [query]);

   // Clear search query when navigating away from search results
  useEffect(() => {
    if (viewTitle && !viewTitle.startsWith("Results for")) {
      setQuery('');
    }
  }, [viewTitle]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getIcon = (type) => {
    if (type === 'dir') return <FaFolder className="suggestion-icon" />;
    if (type === 'image') return <FaFileImage className="suggestion-icon" />;
    return <FaFile className="suggestion-icon" />;
  };

  const handleSearchNow = () => {
    if (query.trim()) {
      onSearch(query);
      setShowSuggestions(false);
    }
  };

  return (
    <div className="search-bar" ref={searchRef}>
      <div className="search-input-container">
        <input
          type="text"
          placeholder="Search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearchNow()}
        />
        <button className="search-now-btn" onClick={handleSearchNow}>Search Now</button>
      </div>

      {showSuggestions && (
        <div className="search-suggestions">
          {isLoading && (
            <div className="suggestion-item loading">
              Searching...
            </div>
          )}

          {!isLoading && results.length === 0 && (
            <div className="suggestion-item empty">
              No results
            </div>
          )}

          {!isLoading &&
            results.map((item) => (
              <div
                key={item.id}
                className="suggestion-item"
                onClick={() => {
                  if (item.type === 'dir') {
                    enterFolder(item);
                  } else {
                    handleFileUpdate(item);
                  }
                  setQuery('');
                  setShowSuggestions(false);
                }}
              >
                {getIcon(item.type)}
                <span>{item.name}</span>
              </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
