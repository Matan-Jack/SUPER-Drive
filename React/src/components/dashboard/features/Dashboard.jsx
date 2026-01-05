import React from 'react';
import { useDashboard } from '../context/DashboardContext';
import DashboardLayout from './DashboardLayout';
import FileList from './FileList';
import FileViewerModal from '../../editor/FileViewerModal';
import NamePrompt from '../../editor/NamePrompt';
import FolderPickerModal from '../../editor/FolderPickerModal';

const Dashboard = () => {
    const { isPickerOpen, fileToMove, confirmMove, cancelMove } = useDashboard();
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
                <FileList />
            </DashboardLayout>
        </>
    );
}

export default Dashboard;
