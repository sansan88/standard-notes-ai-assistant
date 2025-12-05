import { useState, useEffect, useCallback } from 'preact/hooks';
import snApi from 'sn-extension-api';

export interface AISettings {
  apiEndpoint: string;  // Basis-URL des API-Anbieters (z.B. https://api.openai.com/v1)
  apiKey: string;
  model: string;
  temperature: number;
  maxTokens: number;
}

const DEFAULT_SETTINGS: AISettings = {
  apiEndpoint: '',
  apiKey: '',
  model: '',
  temperature: 0.7,
  maxTokens: 2048,
};

const STORAGE_KEY = 'ai-assistant-settings';

export function useSettings() {
  const [settings, setSettingsState] = useState<AISettings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load settings on mount
  useEffect(() => {
    // Try to get settings from extension metadata
    const stored = snApi.extensionMeta;
    if (stored && stored[STORAGE_KEY]) {
      setSettingsState({ ...DEFAULT_SETTINGS, ...stored[STORAGE_KEY] });
    } else {
      // Fallback to localStorage for demo mode
      try {
        const localStored = localStorage.getItem(STORAGE_KEY);
        if (localStored) {
          setSettingsState({ ...DEFAULT_SETTINGS, ...JSON.parse(localStored) });
        }
      } catch (e) {
        console.warn('Could not load settings from localStorage:', e);
      }
    }
    setIsLoaded(true);
  }, []);

  const setSettings = useCallback((newSettings: Partial<AISettings>) => {
    setSettingsState((prev) => {
      const updated = { ...prev, ...newSettings };
      
      // Save to extension metadata
      snApi.extensionMeta = {
        ...snApi.extensionMeta,
        [STORAGE_KEY]: updated,
      };
      
      // Also save to localStorage as backup
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.warn('Could not save settings to localStorage:', e);
      }
      
      return updated;
    });
  }, []);

  // Lokale Server (localhost/127.0.0.1) benötigen keinen API-Key
  const isLocalServer = settings.apiEndpoint.includes('localhost') || settings.apiEndpoint.includes('127.0.0.1');
  const isConfigured = Boolean(settings.apiEndpoint && settings.model && (isLocalServer || settings.apiKey));

  return {
    settings,
    setSettings,
    isConfigured,
    isLoaded,
  };
}
