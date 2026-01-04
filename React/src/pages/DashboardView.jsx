import React from 'react';
import { DashboardProvider } from '../components/dashboard/context/DashboardContext';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import FileList from '../components/dashboard/FileList';
import EditorModal from '../components/editor/EditorModal';
import NamePrompt from '../components/editor/NamePrompt';

const DashboardView = ({ user }) => {
  return (
    <DashboardProvider user={user}>
      <EditorModal />
      <NamePrompt />
      <DashboardLayout>
        <FileList />
      </DashboardLayout>
    </DashboardProvider>
  );
};

export default DashboardView;