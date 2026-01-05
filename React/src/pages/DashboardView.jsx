import React from 'react';
import { DashboardProvider, useDashboard } from '../components/dashboard/context/DashboardContext';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import FileList from '../components/dashboard/FileList';
import FileViewerModal from '../components/editor/FileViewerModal';
import NamePrompt from '../components/editor/NamePrompt';
import FolderPickerModal from '../components/editor/FolderPickerModal';

// New component to safely access the context
const MoveFileModal = () => {
    const { isPickerOpen, fileToMove, confirmMove, cancelMove } = useDashboard();
    if (!isPickerOpen || !fileToMove) {
        return null;
    }
    return (
        <FolderPickerModal
            fileToMove={fileToMove}
            onConfirm={confirmMove}
            onCancel={cancelMove}
        />
    );
};

const DashboardView = ({ user }) => {
    return (
        <DashboardProvider user={user}>
            <FileViewerModal />
            <NamePrompt />
            <MoveFileModal /> {/* This is now safely inside the provider */}
            <DashboardLayout>
                <FileList />
            </DashboardLayout>
        </DashboardProvider>
    );
};

export default DashboardView;