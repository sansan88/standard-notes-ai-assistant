import { JSX } from 'preact';
import { useState } from 'preact/hooks';
import { Icon } from './Icon';

interface CustomPromptProps {
  onSubmit: (prompt: string) => void;
  disabled: boolean;
}

export function CustomPrompt({ onSubmit, disabled }: CustomPromptProps): JSX.Element {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = () => {
    if (prompt.trim()) {
      onSubmit(prompt.trim());
      setPrompt('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="custom-prompt">
      <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--sn-stylekit-secondary-foreground-color)' }}>
        Eigene Anweisung
      </label>
      <div className="custom-prompt__input">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt((e.target as HTMLInputElement).value)}
          onKeyDown={handleKeyDown}
          placeholder="z.B. Schreibe formeller, Kürze auf 100 Wörter..."
          disabled={disabled}
        />
        <button
          className="action-btn action-btn--primary"
          onClick={handleSubmit}
          disabled={disabled || !prompt.trim()}
          style={{ padding: '8px 16px' }}
        >
          <Icon name="send" />
        </button>
      </div>
    </div>
  );
}
