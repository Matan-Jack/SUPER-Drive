import { getToken } from './auth';
import { getUserByUsername } from './userService';

const API_URL = '/api';

export const getRootFiles = async () => {
  try {
    const token = getToken();
    if (!token) {
      window.location.href = '/login';
      throw new Error('No token found');
    }

    const response = await fetch(`${API_URL}/files?view=home`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        window.location.href = '/login';
        throw new Error('Unauthorized');
      }
      throw new Error('Failed to fetch root files');
    }

    const files = await response.json();
    return files;
  } catch (error) {
    console.error('Error fetching root files:', error);
    throw error;
  }
};

export const createFile = async (fileData) => {
  try {
    const token = getToken();
    if (!token) {
      window.location.href = '/login';
      throw new Error('No token found');
    }

    const response = await fetch(`${API_URL}/files`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(fileData),
    });

    if (!response.ok) {
      if (response.status === 401) {
        window.location.href = '/login';
        throw new Error('Unauthorized');
      }
      const errorText = await response.text();
      throw new Error(`Failed to create file: ${response.status} - ${errorText}`);
    }
    return { success: true };
  } catch (error) {
    console.error('Error creating file:', error);
    throw error;
  }
};

export const getFile = async (fileId) => {
  try {
    const token = getToken();
    if (!token) {
      window.location.href = '/login';
      throw new Error('No token found');
    }

    const response = await fetch(`${API_URL}/files/${fileId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        window.location.href = '/login';
        throw new Error('Unauthorized');
      }
      throw new Error('Failed to fetch file');
    }

    const file = await response.json();
    return file;
  } catch (error) {
    console.error(`Error fetching file ${fileId}:`, error);
    throw error;
  }
};

export const addFilePermissions = async (fileId, userId, permissions) => {
  try {
    const token = getToken();
    if (!token) {
      window.location.href = '/login';
      throw new Error('No token found');
    }
    
    const response = await fetch(`${API_URL}/files/${fileId}/permissions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ pId: userId, permissions }),
    });

    if (!response.ok) {
      if (response.status === 401) {
        window.location.href = '/login';
        throw new Error('Unauthorized');
      }
      const error = new Error('Failed to add permissions');
      error.status = response.status;
      throw error;
    }
  } catch (error) {
    console.error('Error adding permissions:', error);
    throw error;
  }
};

export const patchFile = async (fileId, data) => {
  try {
    const token = getToken();
    if (!token) {
      window.location.href = '/login';
      throw new Error('No token found');
    }

    const response = await fetch(`${API_URL}/files/${fileId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      if (response.status === 401) {
        window.location.href = '/login';
        throw new Error('Unauthorized');
      }
      const errorText = await response.text();
      throw new Error(`Failed to patch file: ${response.status} - ${errorText}`);
    }

    return { success: true };
  } catch (error) {
    console.error(`Error patching file ${fileId}:`, error);
    throw error;
  }
};

export const deleteFile = async (fileId) => {
  try {
    const token = getToken();
    if (!token) {
      window.location.href = '/login';
      throw new Error('No token found');
    }

    const response = await fetch(`${API_URL}/files/${fileId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        window.location.href = '/login';
        throw new Error('Unauthorized');
      }
      const errorText = await response.text();
      throw new Error(`Failed to delete file: ${response.status} - ${errorText}`);
    }

    return { success: true };
  } catch (error) {
    console.error(`Error deleting file ${fileId}:`, error);
    throw error;
  }
};

export const moveFile = async (fileId, newParentId) => {
  try {
    const token = getToken();
    if (!token) {
      window.location.href = '/login';
      throw new Error('No token found');
    }

    const response = await fetch(`${API_URL}/files/${fileId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ parentId: newParentId }),
    });

    if (!response.ok) {
      if (response.status === 401) {
        window.location.href = '/login';
        throw new Error('Unauthorized');
      }
      const errorText = await response.text();
      throw new Error(`Failed to move file: ${response.status} - ${errorText}`);
    }

    return { success: true };
  } catch (error) {
    console.error(`Error moving file ${fileId}:`, error);
    throw error;
  }
};

export const getFavorites = async () => {
  try {
    const token = getToken();
    if (!token) {
      window.location.href = '/login';
      throw new Error('No token found');
    }

    const response = await fetch(`${API_URL}/files?view=favorite`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        window.location.href = '/login';
        throw new Error('Unauthorized');
      }
      throw new Error('Failed to fetch favorite files');
    }

    const files = await response.json();
    return files;
  } catch (error) {
    console.error('Error fetching favorite files:', error);
    throw error;
  }
};

export const getSharedWithMe = async () => {
  try {
    const token = getToken();
    if (!token) {
      window.location.href = '/login';
      throw new Error('No token found');
    }

    const response = await fetch(`${API_URL}/files?view=shared`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        window.location.href = '/login';
        throw new Error('Unauthorized');
      }
      throw new Error('Failed to fetch shared files');
    }

    const files = await response.json();
    return files;
  } catch (error) {
    console.error('Error fetching shared files:', error);
    throw error;
  }
};

export const getRecent = async () => {
  try {
    const token = getToken();
    if (!token) {
      window.location.href = '/login';
      throw new Error('No token found');
    }

    const response = await fetch(`${API_URL}/files?view=recent`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        window.location.href = '/login';
        throw new Error('Unauthorized');
      }
      throw new Error('Failed to fetch recent files');
    }

    const files = await response.json();
    return files;
  } catch (error) {
    console.error('Error fetching recent files:', error);
    throw error;
  }
};

export const getTrash = async () => {
  try {
    const token = getToken();
    if (!token) {
      window.location.href = '/login';
      throw new Error('No token found');
    }

    const response = await fetch(`${API_URL}/files?view=trash`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        window.location.href = '/login';
        throw new Error('Unauthorized');
      }
      throw new Error('Failed to fetch trash files');
    }

    const files = await response.json();
    return files;
  } catch (error) {
    console.error('Error fetching trash files:', error);
    throw error;
  }
};

export const searchFiles = async (query) => {
  try {
    const token = getToken();
    if (!token) {
      window.location.href = '/login';
      throw new Error('No token found');
    }

    const response = await fetch(`${API_URL}/search/${encodeURIComponent(query)}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        window.location.href = '/login';
        throw new Error('Unauthorized');
      }
      throw new Error('Failed to search files');
    }

    return await response.json();
  } catch (error) {
    console.error('Error searching files:', error);
    throw error;
  }
};

export const shareFile = async (fileId, username, permissions) => {
  try {
    const token = getToken();
    if (!token) {
      window.location.href = '/login';
      throw new Error('No token found');
    }
    const data = await getUserByUsername(username);
    if (!data) {
      throw new Error('User not found');
    }
    const userId = data.id;

    // Handle "Remove Permissions" logic
    if (permissions === 'remove') {
      // Remove the frontend check. Let the backend handle the cleanup logic.
      const response = await fetch(`${API_URL}/files/${fileId}/permissions/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (!response.ok) {
        if (response.status === 401) {
          window.location.href = '/login';
          throw new Error('Unauthorized');
        }
        throw new Error('Failed to remove permissions');
      }
      return;
    }

    const response = await fetch(`${API_URL}/files/${fileId}/permissions/${userId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ permissions }),
    });

    if (!response.ok) {
      if (response.status === 401) {
        window.location.href = '/login';
        throw new Error('Unauthorized');
      }
      throw new Error('Failed to share file');
    }
  } catch (error) {
    console.error('Error sharing file:', error);
    throw error;
  }
};
