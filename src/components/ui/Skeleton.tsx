import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
  variant?: 'table-row' | 'chart' | 'text' | 'default';
}

export default function Skeleton({ className, variant = 'default' }: SkeletonProps) {
  if (variant === 'table-row') {
    return (
      <tr className="border-b border-dark-border animate-pulse">
        <td className="px-6 py-4">
          <div className="h-4 w-16 rounded bg-dark-elevated"></div>
        </td>
        <td className="px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-full bg-dark-elevated"></div>
            <div className="h-4 w-20 rounded bg-dark-elevated"></div>
          </div>
        </td>
        <td className="px-6 py-4">
          <div className="h-4 w-24 rounded bg-dark-elevated"></div>
        </td>
        <td className="px-6 py-4">
          <div className="h-4 w-24 rounded bg-dark-elevated"></div>
        </td>
        <td className="px-6 py-4">
          <div className="h-6 w-16 rounded-full bg-dark-elevated"></div>
        </td>
        <td className="px-6 py-4">
          <div className="h-4 w-20 rounded bg-dark-elevated"></div>
        </td>
      </tr>
    );
  }

  if (variant === 'chart') {
    return (
      <div className="w-full h-full flex items-end justify-around gap-2 p-4 animate-pulse">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="flex-1 rounded-t bg-dark-elevated"
            style={{ height: `${Math.random() * 60 + 40}%` }}
          ></div>
        ))}
      </div>
    );
  }

  if (variant === 'text') {
    return (
      <div className="space-y-2 animate-pulse">
        <div className="h-4 w-full rounded bg-dark-elevated"></div>
        <div className="h-4 w-4/5 rounded bg-dark-elevated"></div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'animate-pulse rounded-lg bg-dark-elevated',
        className
      )}
    ></div>
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-xl border border-dark-border bg-card p-6 animate-pulse">
      <div className="space-y-4">
        <div className="h-5 w-1/3 rounded bg-dark-elevated"></div>
        <div className="h-8 w-1/2 rounded bg-dark-elevated"></div>
        <div className="h-4 w-2/3 rounded bg-dark-elevated"></div>
      </div>
    </div>
  );
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="w-full overflow-hidden rounded-xl border border-dark-border">
      <table className="w-full">
        <thead className="border-b border-dark-border bg-dark-elevated">
          <tr>
            {[...Array(6)].map((_, i) => (
              <th key={i} className="px-6 py-3 text-left">
                <div className="h-4 w-20 rounded bg-dark-border animate-pulse"></div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-card">
          {[...Array(rows)].map((_, i) => (
            <Skeleton key={i} variant="table-row" />
          ))}
        </tbody>
      </table>
    </div>
  );
}
