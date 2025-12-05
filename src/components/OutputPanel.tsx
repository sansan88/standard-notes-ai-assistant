import { JSX } from 'preact';
import { Icon } from './Icon';

interface OutputPanelProps {
  content: string;
  isLoading: boolean;
  error: string | null;
  onCopy: () => void;
  onReplace: () => void;
  onAppend: () => void;
  onClear: () => void;
  isLocked: boolean;
}

export function OutputPanel({
  content,
  isLoading,
  error,
  onCopy,
  onReplace,
  onAppend,
  onClear,
  isLocked,
}: OutputPanelProps): JSX.Element {
  const hasContent = content.length > 0;

  return (
    <div className="output-section">
      <div className="output-section__header">
        <span className="output-section__title">Ergebnis</span>
        {hasContent && !isLoading && (
          <div className="output-section__actions">
            <button className="icon-btn" onClick={onCopy} title="In Zwischenablage kopieren">
              <Icon name="copy" />
            </button>
            <button 
              className="icon-btn" 
              onClick={onReplace} 
              disabled={isLocked}
              title={isLocked ? 'Notiz ist gesperrt' : 'Notiz ersetzen'}
            >
              <Icon name="replace" />
            </button>
            <button 
              className="icon-btn" 
              onClick={onAppend} 
              disabled={isLocked}
              title={isLocked ? 'Notiz ist gesperrt' : 'An Notiz anhängen'}
            >
              <Icon name="append" />
            </button>
            <button className="icon-btn" onClick={onClear} title="Ergebnis löschen">
              <Icon name="x" />
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="status-message status-message--error">
          <Icon name="alert" />
          <span>{error}</span>
        </div>
      )}

      <div 
        className={`output-section__content ${
          !hasContent && !isLoading ? 'output-section__content--empty' : ''
        } ${isLoading ? 'output-section__content--loading' : ''}`}
      >
        {isLoading ? (
          <>
            <div className="spinner" />
            <span>Verarbeite...</span>
          </>
        ) : hasContent ? (
          content
        ) : (
          'Wähle eine Aktion, um deine Notiz zu verarbeiten'
        )}
      </div>

      {isLocked && hasContent && (
        <div className="status-message status-message--warning">
          <Icon name="lock" />
          <span>Notiz ist schreibgeschützt</span>
        </div>
      )}
    </div>
  );
}
