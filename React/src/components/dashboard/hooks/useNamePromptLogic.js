import { useState, useRef } from 'react';

const useNamePromptLogic = () => {
  const [namePromptState, setNamePromptState] = useState({ isOpen: false, data: null });
  const namePromptResolverRef = useRef(null);

  const promptForName = (options) => {
    setNamePromptState({ isOpen: true, data: options });
    return new Promise((resolve) => {
      namePromptResolverRef.current = resolve;
    });
  };

  const resolveNamePrompt = (result) => {
    if (namePromptResolverRef.current) {
      namePromptResolverRef.current(result);
    }
    setNamePromptState({ isOpen: false, data: null });
  };

  const cancelNamePrompt = () => {
    if (namePromptResolverRef.current) {
      namePromptResolverRef.current(null);
    }
    setNamePromptState({ isOpen: false, data: null });
  };

  return { namePromptState, promptForName, resolveNamePrompt, cancelNamePrompt };
};

export default useNamePromptLogic;
