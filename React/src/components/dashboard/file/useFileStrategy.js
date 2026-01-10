import { useDashboard } from '../context/DashboardContext';
import FolderView from './renderers/FolderView';
import GenericView from './renderers/GenericView';
import ImageView from './renderers/ImageView';
import UnknownView from './renderers/UnknownView';

export const useFileStrategy = (file) => {
  const { 
    handleFileUpdate, 
    deleteFile, 
    handleFileRename, 
    enterFolder,      // Replaces navigateTo
    handleMoveFile,
    user
  } = useDashboard();

  const handleDirectoryClick = () => {
    enterFolder(file);
  };

  const isOwner = user && file.ownerId === user.id;
  const hasWritePermission = user && file.permissions && file.permissions[user.id] && file.permissions[user.id].includes('write');
  const canEdit = isOwner || hasWritePermission;

  // Helper to conditionally add Rename
  const withRename = (items) => {
    if (canEdit) {
      // Insert Rename after the first item (usually 'Enter' or 'Download')
      // or at the beginning if appropriate. Here we follow the original order.
      // Original order for dir: Enter, Rename, Move, Delete
      // Original order for file: Download, Rename, Move, Delete
      // We can just filter the original list based on permission.
      return items;
    }
    return items.filter(item => item.label !== 'Rename');
  };

  switch (file.type) {
    case 'dir':
      return {
        Component: FolderView,
        onBodyClick: handleDirectoryClick,
        menuItems: withRename([
          { label: 'Enter', action: handleDirectoryClick },
          { label: 'Rename', action: () => handleFileRename(file) },
          { label: 'Move', action: () => handleMoveFile(file) },
          { label: 'Delete', action: () => deleteFile(file.id) },
        ]),
      };
    case 'image':
      return {
        Component: ImageView,
        onBodyClick: () => handleFileUpdate(file),
        menuItems: withRename([
          { label: 'Download', action: () => console.log('Downloading image...') },
          { label: 'Rename', action: () => handleFileRename(file) },
          { label: 'Move', action: () => handleMoveFile(file) },
          { label: 'Delete', action: () => deleteFile(file.id) },
        ]),
      };
    case 'file':
      return {
        Component: GenericView,
        onBodyClick: () => handleFileUpdate(file),
        menuItems: withRename([
          { label: 'Download', action: () => console.log('Downloading file...') },
          { label: 'Rename', action: () => handleFileRename(file) },
          { label: 'Move', action: () => handleMoveFile(file) },
          { label: 'Delete', action: () => deleteFile(file.id) },
        ]),
      };
    default:
      return {
        Component: UnknownView,
        onBodyClick: () => console.log("Unknown file type clicked:", file.name),
        menuItems: [
          { label: 'Move', action: () => handleMoveFile(file) },
          { label: 'Delete', action: () => deleteFile(file.id) },
        ],
      };
  }
};