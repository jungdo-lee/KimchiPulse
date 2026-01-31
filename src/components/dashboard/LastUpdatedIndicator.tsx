'use client';

import { formatRelativeTime } from '@/lib/utils';

interface LastUpdatedIndicatorProps {
  timestamp: string;
}

export function LastUpdatedIndicator({ timestamp }: LastUpdatedIndicatorProps) {
  return (
    <div className="flex items-center gap-2 text-sm text-gray-400">
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
      </span>
      <span>실시간 · {formatRelativeTime(timestamp)}</span>
    </div>
  );
}
