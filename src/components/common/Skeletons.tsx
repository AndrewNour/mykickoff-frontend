import React from 'react';

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`skeleton rounded-xl ${className}`} />
);

export const HomeSkeleton: React.FC = () => (
  <div className="space-y-4">
    {/* Featured Hero Card Skeleton */}
    <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
      <div className="flex items-center justify-between">
        <SkeletonBlock className="h-5 w-40" />
        <SkeletonBlock className="h-5 w-20 rounded-full" />
      </div>
      <div className="grid grid-cols-3 items-center gap-4 py-3">
        <div className="flex flex-col items-center gap-2">
          <SkeletonBlock className="h-14 w-14 rounded-full" />
          <SkeletonBlock className="h-4 w-24" />
        </div>
        <div className="flex flex-col items-center gap-2">
          <SkeletonBlock className="h-10 w-24" />
          <SkeletonBlock className="h-4 w-16 rounded-full" />
        </div>
        <div className="flex flex-col items-center gap-2">
          <SkeletonBlock className="h-14 w-14 rounded-full" />
          <SkeletonBlock className="h-4 w-24" />
        </div>
      </div>
      <div className="space-y-2">
        <SkeletonBlock className="h-2.5 w-full rounded-full" />
        <SkeletonBlock className="h-2.5 w-full rounded-full" />
      </div>
    </div>

    {/* League Match List Skeletons */}
    {[1, 2].map((g) => (
      <div key={g} className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <div className="flex items-center gap-3 pb-2 border-b border-border/60">
          <SkeletonBlock className="h-6 w-6 rounded-md" />
          <SkeletonBlock className="h-4 w-44" />
        </div>
        {[1, 2, 3].map((r) => (
          <div key={r} className="flex items-center justify-between py-2.5 px-2">
            <div className="flex items-center gap-2.5 w-2/5">
              <SkeletonBlock className="h-7 w-7 rounded-full" />
              <SkeletonBlock className="h-4 w-28" />
            </div>
            <SkeletonBlock className="h-7 w-16 rounded-lg" />
            <div className="flex items-center justify-end gap-2.5 w-2/5">
              <SkeletonBlock className="h-4 w-28" />
              <SkeletonBlock className="h-7 w-7 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    ))}
  </div>
);

export const MatchDetailsSkeleton: React.FC = () => (
  <div className="space-y-5">
    <div className="rounded-2xl border border-border bg-card p-6 space-y-6">
      <div className="flex justify-between">
        <SkeletonBlock className="h-5 w-48" />
        <SkeletonBlock className="h-5 w-28" />
      </div>
      <div className="grid grid-cols-3 items-center gap-4">
        <div className="flex flex-col items-center gap-3">
          <SkeletonBlock className="h-16 w-16 rounded-full" />
          <SkeletonBlock className="h-5 w-28" />
        </div>
        <div className="flex flex-col items-center gap-2">
          <SkeletonBlock className="h-12 w-28" />
          <SkeletonBlock className="h-5 w-20 rounded-full" />
        </div>
        <div className="flex flex-col items-center gap-3">
          <SkeletonBlock className="h-16 w-16 rounded-full" />
          <SkeletonBlock className="h-5 w-28" />
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-border">
        {[1, 2, 3, 4].map((i) => (
          <SkeletonBlock key={i} className="h-12 w-full" />
        ))}
      </div>
    </div>
    <div className="flex gap-2">
      {[1, 2, 3, 4].map((t) => (
        <SkeletonBlock key={t} className="h-10 w-32" />
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <SkeletonBlock className="h-72 lg:col-span-2" />
      <SkeletonBlock className="h-72" />
    </div>
  </div>
);

export const PlayerProfileSkeleton: React.FC = () => (
  <div className="space-y-5">
    <div className="rounded-2xl border border-border bg-card p-6 flex flex-col md:flex-row gap-6 items-center">
      <SkeletonBlock className="h-28 w-28 rounded-full" />
      <div className="flex-1 space-y-3 w-full">
        <SkeletonBlock className="h-7 w-56" />
        <div className="flex flex-wrap gap-2">
          <SkeletonBlock className="h-6 w-28" />
          <SkeletonBlock className="h-6 w-28" />
          <SkeletonBlock className="h-6 w-24" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonBlock key={i} className="h-14" />
          ))}
        </div>
      </div>
    </div>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <SkeletonBlock key={i} className="h-24" />
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <SkeletonBlock className="h-64" />
      <SkeletonBlock className="h-64" />
    </div>
  </div>
);

export const ClubProfileSkeleton: React.FC = () => (
  <div className="space-y-5">
    <div className="rounded-2xl border border-border bg-card p-6 flex items-center gap-5">
      <SkeletonBlock className="h-20 w-20 rounded-2xl" />
      <div className="space-y-2.5 flex-1">
        <SkeletonBlock className="h-7 w-52" />
        <SkeletonBlock className="h-4 w-72" />
      </div>
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <SkeletonBlock className="h-80 lg:col-span-2" />
      <SkeletonBlock className="h-80" />
    </div>
  </div>
);

export const LeagueSkeleton: React.FC = () => (
  <div className="space-y-4">
    <div className="rounded-2xl border border-border bg-card p-5 flex items-center gap-4">
      <SkeletonBlock className="h-14 w-14 rounded-xl" />
      <div className="space-y-2">
        <SkeletonBlock className="h-6 w-48" />
        <SkeletonBlock className="h-4 w-32" />
      </div>
    </div>
    <div className="rounded-2xl border border-border bg-card p-4 space-y-2.5">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((r) => (
        <SkeletonBlock key={r} className="h-11 w-full" />
      ))}
    </div>
  </div>
);

export const CardsGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <SkeletonBlock className="h-40 w-full" />
        <SkeletonBlock className="h-5 w-3/4" />
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-4 w-2/3" />
      </div>
    ))}
  </div>
);

export const SearchDropdownSkeleton: React.FC = () => (
  <div className="p-3 space-y-2.5">
    {[1, 2, 3, 4].map((i) => (
      <div key={i} className="flex items-center gap-3">
        <SkeletonBlock className="h-8 w-8 rounded-full" />
        <div className="space-y-1.5 flex-1">
          <SkeletonBlock className="h-3.5 w-36" />
          <SkeletonBlock className="h-2.5 w-24" />
        </div>
      </div>
    ))}
  </div>
);
