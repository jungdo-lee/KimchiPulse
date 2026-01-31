'use client';

import { cn } from '@/lib/utils';
import { TIME_RANGES, type TimeRange } from '@/lib/constants';

interface TimeRangeSelectorProps {
  selected: TimeRange;
  onSelect: (range: TimeRange) => void;
}

const labels: Record<TimeRange, string> = {
  '1h': '1시간',
  '6h': '6시간',
  '24h': '24시간',
  '7d': '7일',
};

export function TimeRangeSelector({ selected, onSelect }: TimeRangeSelectorProps) {
  return (
    <div className="flex gap-1 bg-dark-surface rounded-lg p-1">
      {(Object.keys(TIME_RANGES) as TimeRange[]).map((range) => (
        <button
          key={range}
          onClick={() => onSelect(range)}
          className={cn(
            'px-3 py-1 text-sm rounded-md transition-colors',
            selected === range
              ? 'bg-dark-elevated text-white'
              : 'text-gray-400 hover:text-white'
          )}
        >
          {labels[range]}
        </button>
      ))}
    </div>
  );
}
