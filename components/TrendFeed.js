'use client';

import { useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import TrendCard from './TrendCard.js';

export default function TrendFeed({ trends, onOpen, onToggleWatchlist, watchlist, plan }) {
  const parentRef = useRef(null);
  const virtualizer = useVirtualizer({
    count: trends.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 460,
    overscan: 6
  });

  if (trends.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-700 p-10 text-center text-slate-400">
        Brak trendów spełniających wybrane filtry.
      </div>
    );
  }

  return (
    <div ref={parentRef} className="h-[75vh] overflow-y-auto pr-2">
      <div className="relative w-full" style={{ height: virtualizer.getTotalSize() }}>
        {virtualizer.getVirtualItems().map((virtualRow) => {
          const trend = trends[virtualRow.index];
          return (
            <div
              key={trend.id}
              data-index={virtualRow.index}
              ref={virtualizer.measureElement}
              className="absolute left-0 top-0 w-full pb-4"
              style={{ transform: `translateY(${virtualRow.start}px)` }}
            >
              <TrendCard
                trend={trend}
                onOpen={onOpen}
                onToggleWatchlist={onToggleWatchlist}
                isWatchlisted={watchlist.includes(trend.id)}
                plan={plan}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
