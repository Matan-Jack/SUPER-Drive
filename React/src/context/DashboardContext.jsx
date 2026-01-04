import { createContext, useContext } from 'react';

// Create the context
const DashboardContext = createContext(null);

// Hook for children to access the functions
export const useDashboard = () => useContext(DashboardContext);

export default DashboardContext;