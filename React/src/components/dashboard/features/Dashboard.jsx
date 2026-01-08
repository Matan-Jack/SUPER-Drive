import React from 'react';
import { useDashboard } from '../context/DashboardContext';
import DashboardLayout from './DashboardLayout';
import FileList from './FileList';
import FileViewerModal from '../../editor/FileViewerModal';
import NamePrompt from '../../editor/NamePrompt';
import FolderPickerModal from '../../editor/FolderPickerModal';

const Dashboard = () => {
    const { files, isLoading, isPickerOpen, fileToMove, confirmMove, cancelMove, viewTitle } = useDashboard();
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
                <FileList files={files} isLoading={isLoading} title={viewTitle} />
            </DashboardLayout>
        </>
    );
}

export default Dashboard;