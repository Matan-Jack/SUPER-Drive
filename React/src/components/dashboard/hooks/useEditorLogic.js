import { useState, useRef } from 'react';

const useEditorLogic = () => {
  const [editorState, setEditorState] = useState({ isOpen: false, data: null, viewMode: 'edit' });
  const editorResolverRef = useRef(null);

  const promptEditor = (options) => {
    const { data, initialMode = 'edit' } = options;
    setEditorState({ isOpen: true, data, viewMode: initialMode });
    return new Promise((resolve) => {
      editorResolverRef.current = resolve;
    });
  };

  const resolveEditor = (result) => {
    if (editorResolverRef.current) {
      editorResolverRef.current(result);
    }
    setEditorState({ isOpen: false, data: null, viewMode: 'edit' });
  };

  const cancelEditor = () => {
    if (editorResolverRef.current) {
      editorResolverRef.current(null);
    }
    setEditorState({ isOpen: false, data: null, viewMode: 'edit' });
  };

  return { editorState, promptEditor, resolveEditor, cancelEditor };
};

export default useEditorLogic;
