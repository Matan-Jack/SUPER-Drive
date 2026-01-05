import React, { useState, useRef, useEffect } from 'react';
import { FaFolder, FaFile, FaFileImage } from 'react-icons/fa';
import useDebouncedSearch from '../hooks/useDebouncedSearch';
import '../dashboard_style/TopBar.css';

const SearchBar = () => {
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef(null);

  const { results, isLoading } = useDebouncedSearch(query, 300);


  useEffect(() => {
    setShowSuggestions(Boolean(query.trim()));
  }, [query]);

 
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

  return (
    <div className="search-bar" ref={searchRef}>
      <input
        type="text"
        placeholder="Search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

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
                  console.log('Navigate to:', item);
                  // TODO: navigation logic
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
