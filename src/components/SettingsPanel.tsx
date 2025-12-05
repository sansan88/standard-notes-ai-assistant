import { JSX } from 'preact';
import { useState, useEffect } from 'preact/hooks';
import { Icon } from './Icon';
import type { AISettings } from '../hooks/useSettings';
import { fetchModels, type ModelInfo } from '../services/aiService';

interface SettingsPanelProps {
  settings: AISettings;
  onSettingsChange: (settings: Partial<AISettings>) => void;
  onClose: () => void;
}

const PRESET_ENDPOINTS = [
  { label: 'Ollama (lokal)', value: 'http://localhost:11434/v1', requiresKey: false },
  { label: 'Infomaniak AI', value: 'https://api.infomaniak.com/2/ai/106472/openai/v1', requiresKey: true },
  { label: 'OpenAI', value: 'https://api.openai.com/v1', requiresKey: true },
  { label: 'Google AI (OpenAI-Format)', value: 'https://generativelanguage.googleapis.com/v1beta/openai', requiresKey: true },
  { label: 'Eigener Endpunkt', value: 'custom', requiresKey: true },
];

export function SettingsPanel({ settings, onSettingsChange, onClose }: SettingsPanelProps): JSX.Element {
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [modelsLoading, setModelsLoading] = useState(false);
  const [modelsError, setModelsError] = useState<string | null>(null);
  const [customModel, setCustomModel] = useState('');

  const isCustomEndpoint = !PRESET_ENDPOINTS.some(e => e.value === settings.apiEndpoint);
  const currentEndpoint = PRESET_ENDPOINTS.find(e => e.value === settings.apiEndpoint);
  const requiresKey = currentEndpoint?.requiresKey ?? true;

  // Modelle laden wenn Endpoint oder API-Key sich ändern
  useEffect(() => {
    // Reset Modelle wenn Endpoint sich ändert
    setModels([]);
    setModelsError(null);
  }, [settings.apiEndpoint]);

  const handleLoadModels = async () => {
    if (!settings.apiEndpoint) return;
    if (requiresKey && !settings.apiKey) {
      setModelsError('Bitte geben Sie zuerst einen API-Schlüssel ein');
      return;
    }

    setModelsLoading(true);
    setModelsError(null);

    const result = await fetchModels(settings.apiEndpoint, settings.apiKey);

    setModelsLoading(false);

    if (result.error) {
      setModelsError(result.error);
      setModels([]);
    } else {
      setModels(result.models);
      // Wähle das erste Modell wenn keines ausgewählt ist
      if (result.models.length > 0 && !settings.model) {
        onSettingsChange({ model: result.models[0].id });
      }
    }
  };

  return (
    <div className="settings-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 className="settings-panel__title">⚙️ API-Einstellungen</h3>
        <button className="icon-btn" onClick={onClose} title="Schließen">
          <Icon name="x" />
        </button>
      </div>

      <div className="form-group">
        <label htmlFor="endpoint-preset">API-Anbieter</label>
        <select
          id="endpoint-preset"
          value={isCustomEndpoint ? 'custom' : settings.apiEndpoint}
          onChange={(e) => {
            const value = (e.target as HTMLSelectElement).value;
            if (value !== 'custom') {
              onSettingsChange({ apiEndpoint: value, model: '' });
              setModels([]);
              setModelsError(null);
            }
          }}
        >
          {PRESET_ENDPOINTS.map((preset) => (
            <option key={preset.value} value={preset.value}>
              {preset.label}
            </option>
          ))}
        </select>
      </div>

      {(isCustomEndpoint || PRESET_ENDPOINTS.find(e => e.value === settings.apiEndpoint)?.value === 'custom') && (
        <div className="form-group">
          <label htmlFor="api-endpoint">API-Endpunkt URL</label>
          <input
            id="api-endpoint"
            type="url"
            value={settings.apiEndpoint}
            onChange={(e) => {
              onSettingsChange({ apiEndpoint: (e.target as HTMLInputElement).value, model: '' });
              setModels([]);
              setModelsError(null);
            }}
            placeholder="https://api.example.com/v1"
          />
          <span className="hint-text">Basis-URL ohne /chat/completions</span>
        </div>
      )}

      {requiresKey && (
        <div className="form-group">
          <label htmlFor="api-key">API-Schlüssel</label>
          <input
            id="api-key"
            type="password"
            value={settings.apiKey}
            onChange={(e) => onSettingsChange({ apiKey: (e.target as HTMLInputElement).value })}
            placeholder="sk-... oder API-Token"
          />
          <span className="hint-text">Wird lokal im Plugin gespeichert, nicht an Standard Notes gesendet.</span>
        </div>
      )}

      {!requiresKey && (
        <div className="form-group">
          <span className="hint-text" style={{ color: 'var(--success-color, green)' }}>
            ✓ Dieser Anbieter benötigt keinen API-Schlüssel
          </span>
        </div>
      )}

      <div className="form-group">
        <label htmlFor="model">Modell</label>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>
            {models.length > 0 ? (
              <select
                id="model"
                value={settings.model}
                onChange={(e) => onSettingsChange({ model: (e.target as HTMLSelectElement).value })}
              >
                <option value="">-- Modell wählen --</option>
                {models.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="model"
                type="text"
                value={customModel || settings.model}
                onChange={(e) => {
                  const value = (e.target as HTMLInputElement).value;
                  setCustomModel(value);
                  onSettingsChange({ model: value });
                }}
                placeholder="Modellname eingeben oder Modelle laden"
              />
            )}
          </div>
          <button
            className="btn btn--secondary"
            onClick={handleLoadModels}
            disabled={modelsLoading || (!settings.apiKey && requiresKey)}
            title="Verfügbare Modelle vom Server laden"
            style={{ whiteSpace: 'nowrap' }}
          >
            {modelsLoading ? '...' : 'Modelle laden'}
          </button>
        </div>
        {modelsError && (
          <span className="hint-text" style={{ color: 'var(--danger-color, red)' }}>
            ⚠️ {modelsError}
          </span>
        )}
        {models.length > 0 && (
          <span className="hint-text" style={{ color: 'var(--success-color, green)' }}>
            ✓ {models.length} Modelle verfügbar
          </span>
        )}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="temperature">
            Temperatur: {settings.temperature.toFixed(1)}
          </label>
          <input
            id="temperature"
            type="range"
            min="0"
            max="2"
            step="0.1"
            value={settings.temperature}
            onChange={(e) => onSettingsChange({ temperature: parseFloat((e.target as HTMLInputElement).value) })}
          />
          <span className="hint-text">0 = präzise, 2 = kreativ</span>
        </div>

        <div className="form-group">
          <label htmlFor="max-tokens">Max. Tokens</label>
          <input
            id="max-tokens"
            type="number"
            min="100"
            max="16000"
            step="100"
            value={settings.maxTokens}
            onChange={(e) => onSettingsChange({ maxTokens: parseInt((e.target as HTMLInputElement).value, 10) })}
          />
        </div>
      </div>
    </div>
  );
}
