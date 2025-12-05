import { useState, useEffect, useCallback, useRef } from 'preact/hooks';
import snApi from 'sn-extension-api';

export interface AISettings {
  apiEndpoint: string;  // Basis-URL des API-Anbieters (z.B. https://api.openai.com/v1)
  apiKey: string;
  model: string;
  temperature: number;
  maxTokens: number;
  corsProxy: string;    // Optionaler CORS-Proxy für APIs ohne CORS-Support (z.B. Infomaniak)
}

const DEFAULT_SETTINGS: AISettings = {
  apiEndpoint: '',
  apiKey: '',
  model: '',
  temperature: 0.7,
  maxTokens: 2048,
  corsProxy: '',
};

const STORAGE_KEY = 'ai-assistant-settings';

// Hilfsfunktion zum Laden der Einstellungen
function loadSettings(): AISettings {
  // 1. Versuche aus snApi.extensionMeta zu laden
  try {
    const stored = snApi.extensionMeta;
    if (stored && stored[STORAGE_KEY]) {
      console.log('AI Assistant: Settings loaded from extensionMeta');
      return { ...DEFAULT_SETTINGS, ...stored[STORAGE_KEY] };
    }
  } catch (e) {
    console.warn('Could not load settings from extensionMeta:', e);
  }

  // 2. Fallback zu localStorage
  try {
    const localStored = localStorage.getItem(STORAGE_KEY);
    if (localStored) {
      console.log('AI Assistant: Settings loaded from localStorage');
      return { ...DEFAULT_SETTINGS, ...JSON.parse(localStored) };
    }
  } catch (e) {
    console.warn('Could not load settings from localStorage:', e);
  }

  return DEFAULT_SETTINGS;
}

// Hilfsfunktion zum Speichern der Einstellungen
function saveSettings(settings: AISettings): void {
  // 1. In extensionMeta speichern
  try {
    snApi.extensionMeta = {
      ...snApi.extensionMeta,
      [STORAGE_KEY]: settings,
    };
    console.log('AI Assistant: Settings saved to extensionMeta');
  } catch (e) {
    console.warn('Could not save settings to extensionMeta:', e);
  }

  // 2. Immer auch in localStorage speichern (als Backup)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    console.log('AI Assistant: Settings saved to localStorage');
  } catch (e) {
    console.warn('Could not save settings to localStorage:', e);
  }
}

export function useSettings() {
  const [settings, setSettingsState] = useState<AISettings>(() => loadSettings());
  const [isLoaded, setIsLoaded] = useState(false);
  const initialLoadDone = useRef(false);

  // Bei snApi-Änderungen (z.B. Notizwechsel) Einstellungen neu laden
  useEffect(() => {
    // Initiales Laden
    if (!initialLoadDone.current) {
      const loaded = loadSettings();
      setSettingsState(loaded);
      initialLoadDone.current = true;
      setIsLoaded(true);
    }

    // Auf snApi-Änderungen reagieren (Notizwechsel)
    const unsubscribe = snApi.subscribe(() => {
      // Einstellungen bei jedem Callback neu laden, falls sie sich geändert haben
      const loaded = loadSettings();
      setSettingsState(loaded);
      setIsLoaded(true);
    });

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, []);

  const setSettings = useCallback((newSettings: Partial<AISettings>) => {
    setSettingsState((prev) => {
      const updated = { ...prev, ...newSettings };
      saveSettings(updated);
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
