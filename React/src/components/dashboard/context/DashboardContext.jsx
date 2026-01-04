import React, { createContext, useContext } from 'react';
import useFileLogic from '../hooks/useFileLogic';
import useEditorLogic from '../hooks/useEditorLogic';
import useNamePromptLogic from '../hooks/useNamePromptLogic';

const DashboardContext = createContext(null);

export const useDashboard = () => useContext(DashboardContext);

export const DashboardProvider = ({ children, user }) => {
  const fileLogic = useFileLogic();
  const editorLogic = useEditorLogic();
  const namePromptLogic = useNamePromptLogic();

  const contextValue = {
    user,
    ...fileLogic,
    ...editorLogic,
    ...namePromptLogic,
  };

  return (
    <DashboardContext.Provider value={contextValue}>
      {children}
    </DashboardContext.Provider>
  );
};
