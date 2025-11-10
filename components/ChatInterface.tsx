'use client';

import { Message, ConversationStage, Question } from '@/lib/types';
import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import QuestionButtons from './QuestionButtons';
import UserInput from './UserInput';
import LoadingState from './LoadingState';
import ErrorMessage from './ErrorMessage';

interface ChatInterfaceProps {
  messages: Message[];
  onSendMessage: (message: string) => void;
  onSelectOption: (values: string[]) => void;
  loading?: boolean;
  error?: string;
  currentQuestion?: Question | null;
  stage: ConversationStage;
}

export default function ChatInterface({
  messages,
  onSendMessage,
  onSelectOption,
  loading = false,
  error,
  currentQuestion,
  stage,
}: ChatInterfaceProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const showButtons =
    currentQuestion &&
    currentQuestion.options &&
    !loading &&
    messages.length > 0 &&
    messages[messages.length - 1].role === 'assistant';

  const allowTextInput =
    !loading &&
    (currentQuestion?.allowFreeText !== false || !currentQuestion);

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
        <h2 className="text-xl font-bold text-text-primary">TravelBuddy</h2>
        <p className="text-sm text-text-secondary">
          Your personalized restaurant finder
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.map(message => (
          <MessageBubble key={message.id} message={message} />
        ))}

        {loading && <LoadingState type="typing" />}

        {error && (
          <ErrorMessage message={error} onDismiss={() => window.location.reload()} />
        )}

        {/* Question buttons */}
        {showButtons && currentQuestion?.options && (
          <div className="flex justify-start">
            <div className="max-w-[80%]">
              <QuestionButtons
                options={currentQuestion.options}
                onSelect={onSelectOption}
                allowMultiple={currentQuestion.allowMultiple}
              />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      {allowTextInput && (
        <UserInput
          onSend={onSendMessage}
          disabled={loading}
          placeholder={
            currentQuestion?.options
              ? 'Or type your own answer...'
              : 'Type your answer...'
          }
        />
      )}
    </div>
  );
}
