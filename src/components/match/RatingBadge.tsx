import React from 'react';

interface RatingBadgeProps {
  rating?: number | null;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isMotm?: boolean;
  className?: string;
}

export function getRatingColorClasses(rating: number): string {
  if (rating >= 8.0) return 'bg-[#84cc16] text-[#0b0e14]';
  if (rating >= 7.0) return 'bg-[#22c55e] text-[#0b0e14]';
  if (rating >= 6.0) return 'bg-[#f59e0b] text-[#0b0e14]';
  return 'bg-[#ef4444] text-white';
}

export const RatingBadge: React.FC<RatingBadgeProps> = ({
  rating,
  size = 'sm',
  isMotm = false,
  className = '',
}) => {
  if (rating === undefined || rating === null || Number.isNaN(rating)) return null;
  const val = Number(rating);
  const sizeClass =
    size === 'xs'
      ? 'text-[10px] px-1.5 py-0.5 rounded'
      : size === 'sm'
      ? 'text-xs px-2 py-0.5 rounded-md'
      : size === 'md'
      ? 'text-sm px-2.5 py-1 rounded-lg'
      : 'text-base px-3 py-1 rounded-lg';

  return (
    <span
      className={`inline-flex items-center gap-1 font-extrabold tabular-nums shadow-sm ${getRatingColorClasses(
        val
      )} ${sizeClass} ${isMotm ? 'ring-2 ring-amber-400/90' : ''} ${className}`}
    >
      {isMotm && <span>★</span>}
      {val.toFixed(1)}
    </span>
  );
};
