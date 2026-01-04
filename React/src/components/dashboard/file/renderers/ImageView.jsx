import React, { useState, useEffect } from 'react';
import { getFile } from '../../../../services/fileService';
import { FaImage } from 'react-icons/fa';

const ImageView = ({ file }) => {
  const [imageUrl, setImageUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchImage = async () => {
      if (!file || !file.id) return;
      try {
        setIsLoading(true);
        const fullFile = await getFile(file.id);
        if (fullFile && fullFile.content) {
          setImageUrl(`data:${fullFile.mimeType};base64,${fullFile.content}`);
        }
      } catch (error) {
        console.error('Failed to fetch image content:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchImage();
  }, [file]);

  if (isLoading) {
    return <div className="file-icon-large"><FaImage size={48} /></div>;
  }

  if (!imageUrl) {
    return <div className="file-icon-large" style={{color: 'red'}}><FaImage size={48} /></div>;
  }

  return (
    <img 
      src={imageUrl} 
      alt={file.name}
      style={{ width: '93%', height: '56%', objectFit: 'cover' }}
    />
  );
};

export default ImageView;
