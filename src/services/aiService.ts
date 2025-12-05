import type { AISettings } from '../hooks/useSettings';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIResponse {
  content: string;
  error?: string;
}

export interface ModelInfo {
  id: string;
  name: string;
}

export interface FetchModelsResponse {
  models: ModelInfo[];
  error?: string;
}

// Hilfsfunktion um trailing slash zu entfernen
function normalizeBaseUrl(url: string): string {
  return url.replace(/\/+$/, '');
}

// Proxy-Konfiguration für CORS-Umgehung (Entwicklung)
const DEV_PROXY_MAPPINGS: Record<string, string> = {
  'https://api.infomaniak.com': '/api/infomaniak',
  'https://api.openai.com': '/api/openai',
  'https://generativelanguage.googleapis.com': '/api/google',
};

// URL für Proxy umschreiben
function getProxiedUrl(url: string, corsProxy?: string): string {
  // Lokale URLs nicht proxyen
  if (url.includes('localhost') || url.includes('127.0.0.1')) {
    return url;
  }

  // Im Entwicklungsmodus: Vite Dev-Proxy verwenden
  if (import.meta.env.DEV) {
    for (const [originalHost, proxyPath] of Object.entries(DEV_PROXY_MAPPINGS)) {
      if (url.startsWith(originalHost)) {
        return url.replace(originalHost, proxyPath);
      }
    }
  }

  // Im Produktionsmodus: Benutzer-CORS-Proxy verwenden (falls konfiguriert)
  if (corsProxy) {
    // CORS-Proxy-Format: https://proxy.example.com/
    // Ergebnis: https://proxy.example.com/https://api.example.com/...
    const proxyBase = corsProxy.replace(/\/+$/, '');
    return `${proxyBase}/${url}`;
  }

  return url;
}

// Modelle vom API-Endpunkt abrufen
export async function fetchModels(
  apiEndpoint: string,
  apiKey: string,
  corsProxy?: string,
  signal?: AbortSignal
): Promise<FetchModelsResponse> {
  if (!apiEndpoint) {
    return { models: [], error: 'API-Endpunkt nicht konfiguriert' };
  }

  const baseUrl = normalizeBaseUrl(apiEndpoint);
  const modelsUrl = getProxiedUrl(`${baseUrl}/models`, corsProxy);

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // API-Key nur hinzufügen wenn vorhanden (Ollama benötigt keinen)
    if (apiKey) {
      headers['Authorization'] = `Bearer ${apiKey}`;
    }

    const response = await fetch(modelsUrl, {
      method: 'GET',
      headers,
      signal,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;

      if (errorData) {
        const errorObj = Array.isArray(errorData) ? errorData[0] : errorData;
        if (errorObj?.error?.message) {
          errorMessage = `${errorObj.error.message}`;
          if (errorObj.error.code) {
            errorMessage = `[${errorObj.error.code}] ${errorMessage}`;
          }
        } else if (typeof errorObj?.message === 'string') {
          errorMessage = errorObj.message;
        }
      }

      return { models: [], error: errorMessage };
    }

    const data = await response.json();

    // OpenAI-Format: { data: [{ id: "model-name", ... }] }
    // Ollama-Format: { models: [{ name: "model-name", ... }] }
    let models: ModelInfo[] = [];

    if (data.data && Array.isArray(data.data)) {
      // OpenAI-Format
      models = data.data.map((m: { id: string; name?: string }) => ({
        id: m.id,
        name: m.name || m.id,
      }));
    } else if (data.models && Array.isArray(data.models)) {
      // Ollama-Format
      models = data.models.map((m: { name: string; model?: string }) => ({
        id: m.name || m.model,
        name: m.name || m.model,
      }));
    }

    // Sortieren nach Name
    models.sort((a, b) => a.name.localeCompare(b.name));

    return { models };
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return { models: [], error: 'Anfrage abgebrochen' };
      }
      return { models: [], error: error.message };
    }
    return { models: [], error: 'Unbekannter Fehler beim Laden der Modelle' };
  }
}

export async function callAI(
  settings: AISettings,
  messages: ChatMessage[],
  signal?: AbortSignal
): Promise<AIResponse> {
  if (!settings.apiEndpoint) {
    return { content: '', error: 'API-Endpunkt nicht konfiguriert' };
  }

  const baseUrl = normalizeBaseUrl(settings.apiEndpoint);
  const chatUrl = getProxiedUrl(`${baseUrl}/chat/completions`, settings.corsProxy);

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // API-Key nur hinzufügen wenn vorhanden (Ollama benötigt keinen)
    if (settings.apiKey) {
      headers['Authorization'] = `Bearer ${settings.apiKey}`;
    }

    const response = await fetch(chatUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: settings.model,
        messages,
        temperature: settings.temperature,
        max_tokens: settings.maxTokens,
      }),
      signal,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;

      if (errorData) {
        // Handle array format: [{ error: { message: "..." } }]
        const errorObj = Array.isArray(errorData) ? errorData[0] : errorData;

        if (errorObj?.error?.message) {
          errorMessage = `${errorObj.error.message}`;
          if (errorObj.error.code) {
            errorMessage = `[${errorObj.error.code}] ${errorMessage}`;
          }
        } else if (typeof errorObj?.message === 'string') {
          errorMessage = errorObj.message;
        }
      }

      return { content: '', error: errorMessage };
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    
    return { content };
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return { content: '', error: 'Anfrage abgebrochen' };
      }
      return { content: '', error: error.message };
    }
    return { content: '', error: 'Unbekannter Fehler' };
  }
}

// Predefined prompts for common actions
export const PROMPTS = {
  summarize: {
    name: 'Zusammenfassen',
    icon: 'compress',
    systemPrompt: 'Du bist ein hilfreicher Assistent, der Texte präzise und klar zusammenfasst. Behalte die wichtigsten Informationen bei.',
    userPrompt: (text: string) => `Fasse den folgenden Text zusammen:\n\n${text}`,
  },
  expand: {
    name: 'Erweitern',
    icon: 'expand',
    systemPrompt: 'Du bist ein kreativer Schreibassistent, der Texte sinnvoll erweitert und ausführlicher gestaltet.',
    userPrompt: (text: string) => `Erweitere den folgenden Text mit mehr Details und Erklärungen:\n\n${text}`,
  },
  improve: {
    name: 'Verbessern',
    icon: 'sparkles',
    systemPrompt: 'Du bist ein erfahrener Lektor. Verbessere Texte in Bezug auf Klarheit, Fluss und Ausdrucksweise, ohne den Inhalt zu ändern.',
    userPrompt: (text: string) => `Verbessere den folgenden Text:\n\n${text}`,
  },
  fixGrammar: {
    name: 'Korrigieren',
    icon: 'check',
    systemPrompt: 'Du bist ein Korrekturleser. Korrigiere Rechtschreibung, Grammatik und Zeichensetzung, ohne den Stil zu ändern.',
    userPrompt: (text: string) => `Korrigiere Rechtschreibung und Grammatik im folgenden Text:\n\n${text}`,
  },
  translate: {
    name: 'Übersetzen',
    icon: 'globe',
    systemPrompt: 'Du bist ein professioneller Übersetzer. Übersetze Texte natürlich und kontextgerecht.',
    userPrompt: (text: string, targetLang: string = 'Englisch') => 
      `Übersetze den folgenden Text ins ${targetLang}:\n\n${text}`,
  },
  bulletPoints: {
    name: 'Stichpunkte',
    icon: 'list',
    systemPrompt: 'Du bist ein Assistent, der Informationen klar und strukturiert in Stichpunkte umwandelt.',
    userPrompt: (text: string) => `Wandle den folgenden Text in übersichtliche Stichpunkte um:\n\n${text}`,
  },
  askQuestion: {
    name: 'Frage stellen',
    icon: 'question',
    systemPrompt: 'Du bist ein hilfreicher Assistent, der Fragen basierend auf dem gegebenen Kontext beantwortet.',
    userPrompt: (text: string, question: string) => 
      `Basierend auf folgendem Text:\n\n${text}\n\nBeantworte folgende Frage: ${question}`,
  },
  custom: {
    name: 'Eigener Prompt',
    icon: 'edit',
    systemPrompt: 'Du bist ein hilfreicher Assistent.',
    userPrompt: (text: string, customPrompt: string) => 
      `${customPrompt}\n\nText:\n${text}`,
  },
} as const;

export type PromptKey = keyof typeof PROMPTS;
