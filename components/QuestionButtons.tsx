'use client';

import { ButtonOption } from '@/lib/types';
import { useState } from 'react';

interface QuestionButtonsProps {
  options: ButtonOption[];
  onSelect: (values: string[]) => void;
  allowMultiple?: boolean;
}

export default function QuestionButtons({
  options,
  onSelect,
  allowMultiple = false,
}: QuestionButtonsProps) {
  const [selected, setSelected] = useState<string[]>([]);

  const handleClick = (value: string) => {
    if (allowMultiple) {
      const newSelected = selected.includes(value)
        ? selected.filter(v => v !== value)
        : [...selected, value];

      setSelected(newSelected);
    } else {
      setSelected([value]);
      onSelect([value]);
    }
  };

  const handleSubmit = () => {
    if (allowMultiple && selected.length > 0) {
      onSelect(selected);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {options.map(option => (
          <button
            key={option.value}
            onClick={() => handleClick(option.value)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selected.includes(option.value)
                ? 'bg-primary text-white shadow-md scale-105'
                : 'bg-white text-text-primary border-2 border-gray-200 hover:border-primary hover:text-primary'
            }`}
            title={option.description}
          >
            {option.label}
          </button>
        ))}
      </div>

      {allowMultiple && selected.length > 0 && (
        <button
          onClick={handleSubmit}
          className="w-full px-4 py-3 bg-primary text-white rounded-full font-medium hover:bg-primary-hover transition-colors"
        >
          Continue ({selected.length} selected)
        </button>
      )}
    </div>
  );
}
