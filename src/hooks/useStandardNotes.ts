import { useState, useEffect, useCallback } from 'preact/hooks';
import snApi from 'sn-extension-api';

interface UseStandardNotesReturn {
  noteText: string;
  setNoteText: (text: string) => void;
  isLocked: boolean;
  isInitialized: boolean;
  isStandalone: boolean;
  error: string | null;
}

export function useStandardNotes(): UseStandardNotesReturn {
  const [noteText, setNoteTextState] = useState<string>('');
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [isStandalone, setIsStandalone] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let initTimeout: ReturnType<typeof setTimeout>;
    let hasInitialized = false;

    try {
      // Initialize the Standard Notes API
      snApi.initialize({
        debounceSave: 300,
      });

      // Subscribe to note changes
      snApi.subscribe(() => {
        try {
          hasInitialized = true;
          clearTimeout(initTimeout);

          // Text von Standard Notes holen
          let text = snApi.text;

          // Falls snApi.note existiert, versuche den Text daraus zu holen
          const note = (snApi as any).note;
          if (!text && note) {
            text = note.text || note.content?.text || '';
          }

          const locked = snApi.locked;

          setNoteTextState(typeof text === 'string' ? text : '');
          setIsLocked(Boolean(locked));
          setIsInitialized(true);
          setIsStandalone(false);
          setError(null);
        } catch (err) {
          console.error('AI Assistant: Error loading note', err);
          setError('Fehler beim Laden der Notiz');
          setIsInitialized(true);
          setIsStandalone(true);
        }
      });
    } catch (err) {
      console.error('AI Assistant: Initialization error', err);
      setError('Standard Notes API Fehler');
      setIsInitialized(true);
      setIsStandalone(true);
    }

    // Fallback: Nach 2 Sekunden als Standalone-Modus starten
    initTimeout = setTimeout(() => {
      if (!hasInitialized) {
        setIsInitialized(true);
        setIsStandalone(true);
      }
    }, 2000);

    return () => {
      clearTimeout(initTimeout);
    };
  }, []);

  const setNoteText = useCallback((text: string) => {
    if (!isLocked) {
      try {
        if (!isStandalone && snApi) {
          snApi.text = text;
        }
        setNoteTextState(text);
      } catch (err) {
        console.error('Fehler beim Setzen des Textes:', err);
        setNoteTextState(text);
      }
    }
  }, [isLocked, isStandalone]);

  return {
    noteText,
    setNoteText,
    isLocked,
    isInitialized,
    isStandalone,
    error,
  };
}
