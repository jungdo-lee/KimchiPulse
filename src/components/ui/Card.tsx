import { cn } from '@/lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-lg border border-dark-border bg-dark-surface p-4 transition-colors hover:bg-dark-elevated',
        className
      )}
    >
      {children}
    </div>
  );
}
