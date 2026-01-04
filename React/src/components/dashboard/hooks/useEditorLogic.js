import { useState, useRef } from 'react';

const useEditorLogic = () => {
  const [editorState, setEditorState] = useState({ isOpen: false, data: null });
  const editorResolverRef = useRef(null);

  const promptEditor = (options) => {
    setEditorState({ isOpen: true, ...options });
    return new Promise((resolve) => {
      editorResolverRef.current = resolve;
    });
  };

  const resolveEditor = (result) => {
    if (editorResolverRef.current) {
      editorResolverRef.current(result);
    }
    setEditorState({ isOpen: false, data: null, mode: null });
  };

  const cancelEditor = () => {
    if (editorResolverRef.current) {
      editorResolverRef.current(null);
    }
    setEditorState({ isOpen: false, data: null, mode: null });
  };

  return { editorState, promptEditor, resolveEditor, cancelEditor };
};

export default useEditorLogic;
