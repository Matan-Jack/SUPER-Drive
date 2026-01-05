import { useDashboard } from '../context/DashboardContext';
import FolderView from './renderers/FolderView';
import GenericView from './renderers/GenericView';
import ImageView from './renderers/ImageView';
import UnknownView from './renderers/UnknownView';

export const useFileStrategy = (file) => {
  const { handleFileUpdate, deleteFile, handleFileRename, navigateTo, handleMoveFile, navigationState } = useDashboard();

  const handleDirectoryClick = () => {
    const currentPath = navigationState.path;
    const newPath = currentPath.length === 0
      ? [{ id: file.id, name: file.name }]
      : [...currentPath, { id: file.id, name: file.name }];
    navigateTo(newPath);
  };

  switch (file.type) {
    case 'dir':
      return {
        Component: FolderView,
        onBodyClick: handleDirectoryClick,
        menuItems: [
          { label: 'Enter', action: handleDirectoryClick },
          { label: 'Rename', action: () => handleFileRename(file) },
          { label: 'Move', action: () => handleMoveFile(file) },
          { label: 'Delete', action: () => deleteFile(file.id) },
        ],
      };
    case 'image':
      return {
        Component: ImageView,
        onBodyClick: () => handleFileUpdate(file),
        menuItems: [
          { label: 'Download', action: () => console.log('Downloading image...') },
          { label: 'Rename', action: () => handleFileRename(file) },
          { label: 'Move', action: () => handleMoveFile(file) },
          { label: 'Delete', action: () => deleteFile(file.id) },
        ],
      };
    case 'file':
      return {
        Component: GenericView,
        onBodyClick: () => handleFileUpdate(file),
        menuItems: [
          { label: 'Download', action: () => console.log('Downloading file...') },
          { label: 'Rename', action: () => handleFileRename(file) },
          { label: 'Move', action: () => handleMoveFile(file) },
          { label: 'Delete', action: () => deleteFile(file.id) },
        ],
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
