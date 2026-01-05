import React from 'react';
import { useDashboard } from '../context/DashboardContext';
import DashboardLayout from './DashboardLayout';
import FileList from './FileList';
import FileViewerModal from '../../editor/FileViewerModal';
import NamePrompt from '../../editor/NamePrompt';
import FolderPickerModal from '../../editor/FolderPickerModal';

const Dashboard = () => {
    const { navigationState, isLoading, isPickerOpen, fileToMove, confirmMove, cancelMove } = useDashboard();
    return (
        <>
            <FileViewerModal />
            <NamePrompt />
            {isPickerOpen && fileToMove && (
                <FolderPickerModal
                    fileToMove={fileToMove}
                    onConfirm={confirmMove}
                    onCancel={cancelMove}
                />
            )}
            <DashboardLayout>
                <FileList files={navigationState.files} isLoading={isLoading} />
            </DashboardLayout>
        </>
    );
}

export default Dashboard;