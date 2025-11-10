'use client';

import Image from 'next/image';
import { Restaurant } from '@/lib/types';
import { useState } from 'react';
import { PLACEHOLDER_IMAGE } from '@/lib/constants';

interface RestaurantCardProps {
  restaurant: Restaurant;
}

export default function RestaurantCard({ restaurant }: RestaurantCardProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="bg-white rounded-card shadow-card overflow-hidden hover:shadow-card-hover transition-all duration-300 hover:scale-[1.02] cursor-pointer group">
      <div className="relative w-full h-48 bg-gray-200 overflow-hidden">
        <Image
          src={imageError ? PLACEHOLDER_IMAGE : restaurant.imageUrl}
          alt={restaurant.name}
          fill
          className="object-cover group-hover:scale-110 transition-transform duration-300"
          onError={() => setImageError(true)}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      </div>

      <div className="p-4">
        <h3 className="font-bold text-lg text-text-primary mb-1 line-clamp-2">
          {restaurant.name}
        </h3>

        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm text-text-secondary">{restaurant.cuisine}</span>
          <span className="text-text-secondary">•</span>
          <span className="text-sm font-medium text-primary">{restaurant.price}</span>
        </div>

        <p className="text-xs text-text-secondary mb-3">
          📍 {restaurant.neighborhood}
        </p>

        <p className="text-sm text-text-primary line-clamp-2">
          {restaurant.description}
        </p>
      </div>
    </div>
  );
}
