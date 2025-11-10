# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

TravelBuddy is a Next.js 14 application that provides personalized restaurant recommendations for travelers through a conversational AI interface powered by Claude API.

### Tech Stack
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Anthropic Claude API (with web_search tool)
- React (with hooks: useState, useReducer, useEffect)

## Development Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## Architecture

### Directory Structure
```
/app
  /api/chat/route.ts       # API endpoint for chat interactions
  layout.tsx               # Root layout with fonts and metadata
  page.tsx                 # Main page with split-screen UI
  globals.css              # Global styles and Tailwind config

/components
  ChatInterface.tsx        # Left panel: conversation UI
  MessageBubble.tsx        # Individual chat message component
  QuestionButtons.tsx      # Button options for questions
  UserInput.tsx            # Text input field
  RestaurantGrid.tsx       # Right panel: grid container
  RestaurantCard.tsx       # Individual restaurant card
  LoadingState.tsx         # Loading spinner/skeleton
  ErrorMessage.tsx         # Error display component

/lib
  types.ts                 # TypeScript interfaces
  claudeApi.ts             # Claude API client wrapper
  searchParser.ts          # Parse web search results into Restaurant objects
  conversationManager.ts   # Conversation flow logic
  cache.ts                 # In-memory session cache
  constants.ts             # App constants (questions, options)
  utils.ts                 # Helper functions

/public
  placeholder-restaurant.svg  # Fallback restaurant image
```

### Key Design Patterns

1. **State Management**: Uses React useReducer for complex state (messages, preferences, restaurants)
2. **API Architecture**: Server-side Claude API calls via Next.js API routes (never client-side)
3. **Caching**: In-memory Map for session-based caching (30-minute TTL)
4. **Conversation Flow**: Stage-based progression through preference collection
5. **Responsive Design**: Split-screen (desktop) vs stacked (mobile) layouts

### Environment Variables

Required:
- `ANTHROPIC_API_KEY`: Your Claude API key from console.anthropic.com

### Conversation Flow

1. Greeting
2. Ask city
3. Ask trip duration
4. Ask cuisine preferences
5. Ask budget
6. Ask dietary restrictions
7. Ask meal times
8. Ask vibe preference
9. Search and display results
10. Accept feedback and refine

### API Endpoint

**POST /api/chat**
- Request: `{ messages, preferences, stage }`
- Response: `{ message, restaurants?, stage, error? }`

### Important Notes

- All Claude API calls happen server-side only
- Images are extracted from web search results with SVG placeholder fallback
- Search results are cached per session to reduce API costs
- Error handling for rate limits, network errors, and invalid inputs
