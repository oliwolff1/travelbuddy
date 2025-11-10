'use client';

import { useReducer, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import ChatInterface from '@/components/ChatInterface';
import RestaurantGrid from '@/components/RestaurantGrid';
import ViewToggle from '@/components/ViewToggle';
import { Message, Restaurant, Preferences, ConversationStage, ChatResponse, ViewMode } from '@/lib/types';
import { generateId } from '@/lib/utils';
import { GREETING_MESSAGE } from '@/lib/constants';
import { determineStage, getNextQuestion } from '@/lib/conversationManager';

// Dynamically import RestaurantMap (client-side only, Leaflet requires window)
const RestaurantMap = dynamic(() => import('@/components/RestaurantMap'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full min-h-[600px] bg-gray-50 rounded-lg">
      <div className="text-gray-500">Loading map...</div>
    </div>
  ),
});

// State type
interface AppState {
  messages: Message[];
  restaurants: Restaurant[];
  preferences: Preferences;
  stage: ConversationStage;
  loading: boolean;
  error: string | null;
}

// Action types
type AppAction =
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'SET_RESTAURANTS'; payload: Restaurant[] }
  | { type: 'UPDATE_PREFERENCES'; payload: Partial<Preferences> }
  | { type: 'SET_STAGE'; payload: ConversationStage }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'RESET' };

// Initial state
const initialState: AppState = {
  messages: [
    {
      id: generateId(),
      role: 'assistant',
      content: GREETING_MESSAGE,
      timestamp: new Date(),
    },
  ],
  restaurants: [],
  preferences: {},
  stage: ConversationStage.ASKING_CITY,
  loading: false,
  error: null,
};

// Reducer
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload] };
    case 'SET_RESTAURANTS':
      return { ...state, restaurants: action.payload };
    case 'UPDATE_PREFERENCES':
      return { ...state, preferences: { ...state.preferences, ...action.payload } };
    case 'SET_STAGE':
      return { ...state, stage: action.payload };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

export default function Home() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  const { messages, restaurants, preferences, stage, loading, error } = state;

  // Get current question
  const currentQuestion = getNextQuestion(stage);

  /**
   * Send message to API
   */
  const sendToApi = async (userMessage: string, updatedPrefs?: Preferences) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    // Use provided preferences or fall back to state
    const prefsToUse = updatedPrefs || preferences;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            ...messages,
            {
              id: generateId(),
              role: 'user',
              content: userMessage,
              timestamp: new Date().toISOString(),
            },
          ],
          preferences: prefsToUse,
          stage,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response from server');
      }

      const data: ChatResponse = await response.json();

      // Add assistant message
      const assistantMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content: data.message,
        timestamp: new Date(),
      };
      dispatch({ type: 'ADD_MESSAGE', payload: assistantMessage });

      // Update stage
      dispatch({ type: 'SET_STAGE', payload: data.stage });

      // Update restaurants if provided
      if (data.restaurants) {
        dispatch({ type: 'SET_RESTAURANTS', payload: data.restaurants });
      }

      // Show error if provided
      if (data.error) {
        dispatch({ type: 'SET_ERROR', payload: data.error });
      }

      // Auto-trigger search if we just transitioned to SEARCHING stage
      if (data.stage === ConversationStage.SEARCHING && !data.restaurants) {
        console.log('🚀 Auto-triggering restaurant search with preferences:', JSON.stringify(prefsToUse));

        // Give UI a moment to update
        setTimeout(async () => {
          dispatch({ type: 'SET_LOADING', payload: true });
          try {
            const searchResponse = await fetch('/api/chat', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                messages: [...messages, assistantMessage],
                preferences: prefsToUse,
                stage: ConversationStage.SEARCHING,
              }),
            });

            if (!searchResponse.ok) {
              throw new Error('Failed to search restaurants');
            }

            const searchData: ChatResponse = await searchResponse.json();

            // Update with search results
            if (searchData.restaurants) {
              dispatch({ type: 'SET_RESTAURANTS', payload: searchData.restaurants });
              const resultMessage: Message = {
                id: generateId(),
                role: 'assistant',
                content: searchData.message,
                timestamp: new Date(),
              };
              dispatch({ type: 'ADD_MESSAGE', payload: resultMessage });
            }

            dispatch({ type: 'SET_STAGE', payload: searchData.stage });

            if (searchData.error) {
              dispatch({ type: 'SET_ERROR', payload: searchData.error });
            }
          } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Search failed';
            dispatch({ type: 'SET_ERROR', payload: errorMessage });
          } finally {
            dispatch({ type: 'SET_LOADING', payload: false });
          }
        }, 500);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      dispatch({ type: 'SET_LOADING', payload: false });
    } finally {
      // Only set loading to false if we're not about to trigger a search
      if (stage !== ConversationStage.SEARCHING) {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    }
  };

  /**
   * Handle user text message
   */
  const handleSendMessage = (message: string) => {
    // Add user message
    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: message,
      timestamp: new Date(),
    };
    dispatch({ type: 'ADD_MESSAGE', payload: userMessage });

    // Update preferences based on current stage
    const question = getNextQuestion(stage);
    let updatedValue: Partial<Preferences> = {};

    if (question) {
      const key = question.preferenceKey;
      if (key === 'days') {
        const days = parseInt(message, 10);
        if (!isNaN(days)) {
          updatedValue = { [key]: days };
          dispatch({ type: 'UPDATE_PREFERENCES', payload: updatedValue });
        }
      } else if (key === 'cuisines' || key === 'dietary' || key === 'meals') {
        const values = message.split(/[,;]|\\band\\b/i).map(v => v.trim()).filter(v => v.length > 0);
        updatedValue = { [key]: values };
        dispatch({ type: 'UPDATE_PREFERENCES', payload: updatedValue });
      } else {
        updatedValue = { [key]: message };
        dispatch({ type: 'UPDATE_PREFERENCES', payload: updatedValue });
      }
    }

    // Send to API with updated preferences
    const updatedPrefs = { ...preferences, ...updatedValue };
    sendToApi(message, updatedPrefs);
  };

  /**
   * Handle button option selection
   */
  const handleSelectOption = (values: string[]) => {
    const question = getNextQuestion(stage);
    if (!question) return;

    const selectedText = values.join(', ');

    // Add user message
    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: selectedText,
      timestamp: new Date(),
    };
    dispatch({ type: 'ADD_MESSAGE', payload: userMessage });

    // Update preferences
    const key = question.preferenceKey;
    const updatedValue = question.allowMultiple ? { [key]: values } : { [key]: values[0] };
    dispatch({ type: 'UPDATE_PREFERENCES', payload: updatedValue });

    // Send to API with updated preferences
    const updatedPrefs = { ...preferences, ...updatedValue };
    sendToApi(selectedText, updatedPrefs);
  };

  /**
   * Retry search
   */
  const handleRetry = () => {
    if (messages.length > 0) {
      const lastUserMessage = [...messages].reverse().find(m => m.role === 'user');
      if (lastUserMessage) {
        sendToApi(lastUserMessage.content);
      }
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-background">
      {/* Desktop: Split Screen */}
      <div className="hidden md:flex h-full">
        {/* Chat Interface - Left 40% */}
        <div className="w-[40%] border-r border-gray-200 flex flex-col h-full">
          <ChatInterface
            messages={messages}
            onSendMessage={handleSendMessage}
            onSelectOption={handleSelectOption}
            loading={loading}
            error={error || undefined}
            currentQuestion={currentQuestion}
            stage={stage}
          />
        </div>

        {/* Restaurant Display - Right 60% */}
        <div className="w-[60%] flex flex-col bg-gray-50">
          {/* View Toggle - Only show when there are restaurants */}
          {restaurants.length > 0 && (
            <div className="p-4 border-b border-gray-200 bg-white flex justify-end">
              <ViewToggle currentView={viewMode} onViewChange={setViewMode} />
            </div>
          )}

          {/* Restaurant Grid or Map */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {viewMode === 'grid' ? (
              <RestaurantGrid
                restaurants={restaurants}
                loading={loading && stage === ConversationStage.SEARCHING}
                error={error || undefined}
                onRetry={handleRetry}
              />
            ) : (
              <div className="h-full p-4">
                <RestaurantMap restaurants={restaurants} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile: Stacked Layout */}
      <div className="flex md:hidden flex-col h-full">
        {/* Chat Interface */}
        <div className="h-[50vh] border-b-2 border-gray-200">
          <ChatInterface
            messages={messages}
            onSendMessage={handleSendMessage}
            onSelectOption={handleSelectOption}
            loading={loading}
            error={error || undefined}
            currentQuestion={currentQuestion}
            stage={stage}
          />
        </div>

        {/* Restaurant Display */}
        <div className="h-[50vh] flex flex-col bg-gray-50">
          {/* View Toggle - Only show when there are restaurants */}
          {restaurants.length > 0 && (
            <div className="p-3 border-b border-gray-200 bg-white flex justify-center">
              <ViewToggle currentView={viewMode} onViewChange={setViewMode} />
            </div>
          )}

          {/* Restaurant Grid or Map */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {viewMode === 'grid' ? (
              <RestaurantGrid
                restaurants={restaurants}
                loading={loading && stage === ConversationStage.SEARCHING}
                error={error || undefined}
                onRetry={handleRetry}
              />
            ) : (
              <div className="h-full p-2">
                <RestaurantMap restaurants={restaurants} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
