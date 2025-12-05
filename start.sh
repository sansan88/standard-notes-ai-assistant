#!/bin/bash
# AI Assistant for Standard Notes - Start Script
# Startet den Entwicklungsserver

cd "$(dirname "$0")"
echo "🚀 Starting AI Assistant Development Server..."
echo "📍 URL: http://localhost:5173"
echo "📋 Import in Standard Notes: http://localhost:5173/local.json"
echo ""
echo "Press Ctrl+C to stop"
echo ""
npm run dev
