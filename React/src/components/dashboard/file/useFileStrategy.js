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
    handleShareClick,
    user
  } = useDashboard();

  const handleDirectoryClick = () => {
    enterFolder(file);
  };

  const isOwner = user && file.ownerId === user.id;
  const canEdit = isOwner || (file.canWrite === true) || (user && file.permissions && file.permissions[user.id] && file.permissions[user.id].includes('write'));

  // Helper to conditionally add Rename and Share
  const withActions = (items) => {
    return items.filter(item => {
      if (item.label === 'Rename' && !canEdit) return false;
      if (item.label === 'Share' && !canEdit) return false;
      return true;
    });
  };

  switch (file.type) {
    case 'dir':
      return {
        Component: FolderView,
        onBodyClick: handleDirectoryClick,
        menuItems: withActions([
          { label: 'Enter', action: handleDirectoryClick },
          { label: 'Rename', action: () => handleFileRename(file) },
          { label: 'Share', action: () => handleShareClick(file) },
          { label: 'Move', action: () => handleMoveFile(file) },
        ]),
      };
    case 'image':
      return {
        Component: ImageView,
        onBodyClick: () => handleFileUpdate(file),
        menuItems: withActions([
          { label: 'Rename', action: () => handleFileRename(file) },
          { label: 'Share', action: () => handleShareClick(file) },
          { label: 'Move', action: () => handleMoveFile(file) },
        ]),
      };
    case 'file':
      return {
        Component: GenericView,
        onBodyClick: () => handleFileUpdate(file),
        menuItems: withActions([
          { label: 'Rename', action: () => handleFileRename(file) },
          { label: 'Share', action: () => handleShareClick(file) },
          { label: 'Move', action: () => handleMoveFile(file) },
        ]),
      };
    default:
      return {
        Component: UnknownView,
        onBodyClick: () => console.log("Unknown file type clicked:", file.name),
        menuItems: [
          { label: 'Move', action: () => handleMoveFile(file) },
        ],
      };
  }
};