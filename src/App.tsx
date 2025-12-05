import { JSX } from 'preact';
import { useState, useCallback, useRef } from 'preact/hooks';
import { useStandardNotes } from './hooks/useStandardNotes';
import { useSettings } from './hooks/useSettings';
import { callAI, PROMPTS, type PromptKey } from './services/aiService';
import { Icon } from './components/Icon';
import { SettingsPanel } from './components/SettingsPanel';
import { ActionButton, ActionGrid } from './components/ActionButton';
import { OutputPanel } from './components/OutputPanel';
import { CustomPrompt } from './components/CustomPrompt';

export function App(): JSX.Element {
  const { noteText, setNoteText, isLocked, isInitialized, isStandalone, error: snError } = useStandardNotes();
  const { settings, setSettings, isConfigured, isLoaded } = useSettings();

  const [showSettings, setShowSettings] = useState(false);
  const [output, setOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const executePrompt = useCallback(async (
    promptKey: PromptKey,
    extraArg?: string
  ) => {
    if (!noteText.trim()) {
      setError('Kein Text zum Verarbeiten vorhanden');
      return;
    }

    if (!isConfigured) {
      setShowSettings(true);
      setError('Bitte konfiguriere zuerst die API-Einstellungen');
      return;
    }

    // Cancel any ongoing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setIsLoading(true);
    setError(null);
    setOutput('');

    const prompt = PROMPTS[promptKey];
    const userPrompt = extraArg
      ? (prompt.userPrompt as (text: string, arg: string) => string)(noteText, extraArg)
      : (prompt.userPrompt as (text: string) => string)(noteText);

    const result = await callAI(
      settings,
      [
        { role: 'system', content: prompt.systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      abortControllerRef.current.signal
    );

    setIsLoading(false);

    if (result.error) {
      setError(result.error);
    } else {
      setOutput(result.content);
    }
  }, [noteText, settings, isConfigured]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(output).then(() => {
      // Could show a toast here
    }).catch((err) => {
      setError('Kopieren fehlgeschlagen: ' + err.message);
    });
  }, [output]);

  const handleReplace = useCallback(() => {
    if (!isLocked && output) {
      setNoteText(output);
      setOutput('');
    }
  }, [output, isLocked, setNoteText]);

  const handleAppend = useCallback(() => {
    if (!isLocked && output) {
      const separator = noteText.endsWith('\n') ? '\n' : '\n\n';
      setNoteText(noteText + separator + output);
      setOutput('');
    }
  }, [output, noteText, isLocked, setNoteText]);

  const handleClear = useCallback(() => {
    setOutput('');
    setError(null);
  }, []);

  const handleCustomPrompt = useCallback((customPrompt: string) => {
    executePrompt('custom', customPrompt);
  }, [executePrompt]);

  // Show loading state
  if (!isLoaded || !isInitialized) {
    return (
      <div className="ai-assistant" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div className="spinner" />
        <span style={{ marginTop: '8px', opacity: 0.7 }}>Initialisiere...</span>
      </div>
    );
  }

  // Show setup prompt if not configured
  const needsSetup = !isConfigured && !showSettings;

  return (
    <div className="ai-assistant">
      <header className="ai-assistant__header">
        <div className="ai-assistant__title">
          <Icon name="sparkles" className="ai-assistant__title-icon" />
          <span>AI Assistant</span>
          {isStandalone && <span className="badge">Standalone</span>}
        </div>
        <button
          className="settings-toggle"
          onClick={() => setShowSettings(!showSettings)}
        >
          <Icon name="settings" />
          <span>Einstellungen</span>
        </button>
      </header>

      <div className="ai-assistant__content">
        {showSettings && (
          <SettingsPanel
            settings={settings}
            onSettingsChange={setSettings}
            onClose={() => setShowSettings(false)}
          />
        )}

        {needsSetup ? (
          <div className="status-message status-message--warning">
            <Icon name="alert" />
            <span>Klicke auf "Einstellungen" um die API zu konfigurieren</span>
          </div>
        ) : (
          <>
            {snError && (
              <div className="status-message status-message--error" style={{ marginBottom: '8px' }}>
                <Icon name="alert" />
                <span>{snError}</span>
              </div>
            )}

            {/* Notiz-Editor - immer sichtbar */}
            <div className="note-editor">
              <textarea
                id="note-text"
                className="note-editor__textarea"
                value={noteText}
                onChange={(e) => setNoteText((e.target as HTMLTextAreaElement).value)}
                placeholder="Notiz hier schreiben..."
                disabled={isLocked}
              />
              {isLocked && (
                <div className="note-editor__locked">
                  <Icon name="lock" />
                  <span>Notiz ist gesperrt</span>
                </div>
              )}
            </div>

            <ActionGrid>
              <ActionButton
                icon="compress"
                label="Zusammenfassen"
                onClick={() => executePrompt('summarize')}
                disabled={isLoading || !noteText.trim()}
              />
              <ActionButton
                icon="expand"
                label="Erweitern"
                onClick={() => executePrompt('expand')}
                disabled={isLoading || !noteText.trim()}
              />
              <ActionButton
                icon="sparkles"
                label="Verbessern"
                onClick={() => executePrompt('improve')}
                disabled={isLoading || !noteText.trim()}
              />
              <ActionButton
                icon="check"
                label="Korrigieren"
                onClick={() => executePrompt('fixGrammar')}
                disabled={isLoading || !noteText.trim()}
              />
              <ActionButton
                icon="globe"
                label="→ Englisch"
                onClick={() => executePrompt('translate', 'Englisch')}
                disabled={isLoading || !noteText.trim()}
              />
              <ActionButton
                icon="list"
                label="Stichpunkte"
                onClick={() => executePrompt('bulletPoints')}
                disabled={isLoading || !noteText.trim()}
              />
            </ActionGrid>

            <CustomPrompt
              onSubmit={handleCustomPrompt}
              disabled={isLoading || !noteText.trim()}
            />

            <OutputPanel
              content={output}
              isLoading={isLoading}
              error={error}
              onCopy={handleCopy}
              onReplace={handleReplace}
              onAppend={handleAppend}
              onClear={handleClear}
              isLocked={isLocked}
            />
          </>
        )}
      </div>
    </div>
  );
}
