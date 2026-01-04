import { getToken } from './auth';

const API_URL = '/api';

export const getFiles = async () => {
  try {
    const token = getToken();
    if (!token) throw new Error('No token found');

    const response = await fetch(`${API_URL}/files`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch files');
    }

    const files = await response.json();
    return files;
  } catch (error) {
    console.error('Error fetching files:', error);
    throw error;
  }
};

export const createFile = async (fileName, content) => {
  try {
    const token = getToken();
    if (!token) throw new Error('No token found');
    
    const response = await fetch(`${API_URL}/files`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: fileName,
        type: 'file',
        content: content,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to create file');
    }

    // The backend sends 201 Created but no json body for this request.
    // Return a success indicator instead of trying to parse JSON.
    return { success: true };
  } catch (error) {
    console.error('Error creating file:', error);
    throw error;
  }
};

export const getFile = async (fileId) => {
  try {
    const token = getToken();
    if (!token) throw new Error('No token found');

    const response = await fetch(`${API_URL}/files/${fileId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch file');
    }

    const file = await response.json();
    return file;
  } catch (error) {
    console.error(`Error fetching file ${fileId}:`, error);
    throw error;
  }
};


