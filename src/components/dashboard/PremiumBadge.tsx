import { cn, formatPremium, getPremiumColor, getPremiumBgColor } from '@/lib/utils';

interface PremiumBadgeProps {
  value: number;
  className?: string;
}

export function PremiumBadge({ value, className }: PremiumBadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center px-2 py-0.5 rounded-md text-sm font-mono font-medium',
      getPremiumColor(value),
      getPremiumBgColor(value),
      className
    )}>
      {formatPremium(value)}
    </span>
  );
}
