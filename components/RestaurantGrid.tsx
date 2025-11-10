'use client';

import { Restaurant } from '@/lib/types';
import RestaurantCard from './RestaurantCard';
import LoadingState from './LoadingState';
import ErrorMessage from './ErrorMessage';

interface RestaurantGridProps {
  restaurants: Restaurant[];
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
}

export default function RestaurantGrid({
  restaurants,
  loading = false,
  error,
  onRetry,
}: RestaurantGridProps) {
  if (loading) {
    return <LoadingState type="skeleton" />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={onRetry} />;
  }

  if (restaurants.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-4 py-12">
        <div className="text-6xl mb-4">🍽️</div>
        <h3 className="text-xl font-semibold text-text-primary mb-2">
          No Restaurants Yet
        </h3>
        <p className="text-text-secondary max-w-md">
          Answer the questions on the left to get personalized restaurant
          recommendations for your trip!
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 md:p-6">
      {restaurants.map((restaurant, index) => (
        <RestaurantCard key={`${restaurant.name}-${index}`} restaurant={restaurant} />
      ))}
    </div>
  );
}
