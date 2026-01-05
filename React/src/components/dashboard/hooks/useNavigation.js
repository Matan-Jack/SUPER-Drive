import { useState, useCallback, useEffect } from 'react';
import { getRootFiles, getFile } from '../../../services/fileService';

const useNavigation = () => {
    const [navigationState, setNavigationState] = useState({
        path: [],
        files: [],
    });
    const [isLoading, setIsLoading] = useState(true);

    const displayFiles = useCallback((files, path) => {
        setNavigationState({ files, path });
    }, []);

    const navigateTo = useCallback(async (path) => {
        setIsLoading(true);
        try {
            let files;
            if (path.length === 0) {
                files = await getRootFiles();
            } else {
                const folderId = path[path.length - 1].id;
                const folder = await getFile(folderId);
                files = folder.children || [];
            }
            displayFiles(files, path);
        } catch (error) {
            console.error('Failed to fetch files:', error);
            displayFiles([], path);
        } finally {
            setIsLoading(false);
        }
    }, [displayFiles]);

    const handleNavigate = useCallback((index) => {
        const newPath = navigationState.path.slice(0, index + 1);
        navigateTo(newPath);
    }, [navigationState.path, navigateTo]);

    useEffect(() => {
        navigateTo([]);
    }, [navigateTo]);

    return {
        navigationState,
        isLoading,
        navigateTo,
        displayFiles,
        handleNavigate,
    };
};

export default useNavigation;