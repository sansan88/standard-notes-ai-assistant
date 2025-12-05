# AI Assistant for Standard Notes

Ein leistungsstarkes Standard Notes Plugin, das OpenAI-kompatible APIs nutzt, um deine Notizen mit KI-Funktionen zu erweitern.

## Features

- **Zusammenfassen** - Fasse lange Texte präzise zusammen
- **Erweitern** - Ergänze deine Notizen mit mehr Details
- **Verbessern** - Optimiere Stil, Klarheit und Fluss
- **Korrigieren** - Behebe Rechtschreibung und Grammatik
- **Übersetzen** - Übersetze in verschiedene Sprachen
- **Stichpunkte** - Wandle Text in übersichtliche Listen um
- **Eigene Prompts** - Verwende beliebige Anweisungen
- **Dynamische Modellauswahl** - Lade verfügbare Modelle direkt vom API-Anbieter

## Unterstützte APIs

- **Ollama** (lokal, kein API-Key erforderlich)
- **Infomaniak AI** (OpenAI-kompatibel)
- **OpenAI** (GPT-4, GPT-4o, etc.)
- **Google AI** (Gemini, OpenAI-Format)
- Jede OpenAI-kompatible API

## Installation

### Option 1: GitHub Pages (empfohlen)

Installiere das Plugin direkt in Standard Notes:

1. Standard Notes öffnen
2. **Extensions** → **Import Extension**
3. URL eingeben:
   ```
   https://sansan88.github.io/standard-notes-ai-assistant/ext.json
   ```
4. Install klicken

### Option 2: Lokale Entwicklung

1. Repository klonen:
   ```bash
   git clone https://github.com/sansan88/standard-notes-ai-assistant.git
   cd standard-notes-ai-assistant
   ```

2. Dependencies installieren:
   ```bash
   npm install
   ```

3. Development Server starten:
   ```bash
   npm run dev
   ```
   Oder mit dem Start-Script:
   ```bash
   ./start.sh
   ```

4. In Standard Notes:
   - **Extensions** → **Import Extension**
   - URL eingeben: `http://localhost:5173/local.json`

## Verwendung

1. Eine Notiz öffnen
2. Rechtsklick → **Change note type** → **AI Assistant**
3. **Einstellungen** klicken und API konfigurieren:
   - API-Anbieter auswählen
   - API-Schlüssel eingeben (außer bei Ollama)
   - **Modelle laden** klicken
   - Modell auswählen
4. Text eingeben und AI-Funktionen nutzen

## API-Konfiguration

### Ollama (lokal, kostenlos)

1. [Ollama](https://ollama.ai) installieren
2. Modell herunterladen: `ollama pull llama3.2`
3. Im Plugin:
   - API-Anbieter: **Ollama (lokal)**
   - Kein API-Key erforderlich
   - "Modelle laden" klicken

### OpenAI

1. API-Key von [OpenAI](https://platform.openai.com/api-keys) holen
2. Im Plugin:
   - API-Anbieter: **OpenAI**
   - API-Schlüssel eingeben
   - "Modelle laden" klicken

### Google AI (Gemini)

1. API-Key von [Google AI Studio](https://aistudio.google.com/apikey) holen
2. Im Plugin:
   - API-Anbieter: **Google AI (OpenAI-Format)**
   - API-Schlüssel eingeben
   - "Modelle laden" klicken

### Infomaniak AI

1. API-Token von Infomaniak holen
2. Im Plugin:
   - API-Anbieter: **Infomaniak AI**
   - API-Schlüssel eingeben
   - "Modelle laden" klicken

## Datenschutz

- Der API-Schlüssel wird **lokal** in Standard Notes gespeichert
- Keine Daten werden an Dritte gesendet (außer an den konfigurierten API-Anbieter)
- Bei lokaler Nutzung (Ollama) verlassen keine Daten Ihren Computer

## Entwicklung

```bash
npm run dev      # Development Server starten
npm run build    # Produktions-Build erstellen
npm run preview  # Build lokal testen
```

## Lizenz

MIT

---

Made with Claude Code for the Standard Notes community
