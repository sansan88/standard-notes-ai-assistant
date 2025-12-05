# AI Assistant for Standard Notes - Developer Guide

## Project Overview

This is a Standard Notes editor plugin built with Preact and TypeScript. It provides AI-powered text manipulation features using OpenAI-compatible APIs.

## Tech Stack

- **Framework**: Preact (lightweight React alternative)
- **Build Tool**: Vite
- **Language**: TypeScript
- **Styling**: CSS with CSS Variables
- **Standard Notes Integration**: sn-extension-api

## Project Structure

```
src/
├── main.tsx              # Entry point
├── App.tsx               # Main application component
├── components/
│   ├── ActionButton.tsx  # Reusable button component
│   ├── CustomPrompt.tsx  # Custom prompt input
│   ├── Icon.tsx          # SVG icon library
│   ├── OutputPanel.tsx   # AI response display
│   └── SettingsPanel.tsx # API configuration UI
├── hooks/
│   ├── useSettings.ts    # Settings management
│   └── useStandardNotes.ts # Standard Notes API integration
├── services/
│   └── aiService.ts      # API calls and prompt definitions
└── styles/
    └── index.css         # All styling

public/
├── ext.json              # Production extension manifest
└── local.json            # Development extension manifest
```

## Key Concepts

### Standard Notes Integration

The plugin uses `sn-extension-api` to communicate with Standard Notes:
- `snApi.text` - Get/set note content
- `snApi.locked` - Check if note is locked
- `snApi.extensionMeta` - Store plugin settings
- `snApi.subscribe()` - Listen for note changes

### API Configuration

Supported endpoints (all OpenAI-compatible):
- Ollama: `http://localhost:11434/v1` (no API key required)
- OpenAI: `https://api.openai.com/v1`
- Google AI: `https://generativelanguage.googleapis.com/v1beta/openai`
- Infomaniak: `https://api.infomaniak.com/2/ai/106472/openai/v1`

### Dynamic Model Loading

The `fetchModels()` function supports both:
- OpenAI format: `{ data: [{ id: "model-name" }] }`
- Ollama format: `{ models: [{ name: "model-name" }] }`

## Development Commands

```bash
npm run dev      # Start dev server with CORS enabled
npm run build    # Production build
npm run preview  # Preview production build
```

## Deployment

The project uses GitHub Actions for automatic deployment to GitHub Pages:
1. Push to `main` branch
2. Action builds and deploys to `gh-pages`
3. Plugin available at: `https://sansan88.github.io/standard-notes-ai-assistant/`

## Known Issues

- CORS: Dev server requires CORS headers for Standard Notes iframe
- Standard Notes integration may timeout after 2 seconds if no response

## Extension Manifest

The `ext.json` file defines:
- `area: "editor-editor"` - Plugin replaces the note editor
- `content_type: "SN|Component"` - Standard Notes component type
