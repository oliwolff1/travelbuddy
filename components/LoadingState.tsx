'use client';

import { randomItem } from '@/lib/utils';
import { LOADING_MESSAGES } from '@/lib/constants';
import { useEffect, useState } from 'react';

interface LoadingStateProps {
  type?: 'spinner' | 'skeleton' | 'typing';
  message?: string;
}

export default function LoadingState({
  type = 'spinner',
  message,
}: LoadingStateProps) {
  const [displayMessage, setDisplayMessage] = useState(
    message || randomItem(LOADING_MESSAGES)
  );

  useEffect(() => {
    if (!message) {
      const interval = setInterval(() => {
        setDisplayMessage(randomItem(LOADING_MESSAGES));
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [message]);

  if (type === 'typing') {
    return (
      <div className="flex items-center gap-2 px-4 py-3 bg-gray-100 rounded-2xl rounded-bl-sm max-w-fit">
        <div className="flex gap-1">
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
          <div
            className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
            style={{ animationDelay: '0.2s' }}
          />
          <div
            className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
            style={{ animationDelay: '0.4s' }}
          />
        </div>
      </div>
    );
  }

  if (type === 'skeleton') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
          <div
            key={i}
            className="bg-white rounded-card shadow-card overflow-hidden animate-pulse"
          >
            <div className="w-full h-48 bg-gray-200" />
            <div className="p-4 space-y-3">
              <div className="h-6 bg-gray-200 rounded w-3/4" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
              <div className="h-4 bg-gray-200 rounded w-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 border-4 border-gray-200 rounded-full" />
        <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
      <p className="mt-4 text-text-secondary text-sm animate-pulse">
        {displayMessage}
      </p>
    </div>
  );
}
