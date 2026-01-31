import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'positive' | 'negative' | 'neutral';
}

export default function Badge({ children, className, variant = 'neutral' }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
        variant === 'positive' && 'bg-premium-positive-500/20 text-premium-positive-400 border border-premium-positive-500/30',
        variant === 'negative' && 'bg-premium-negative-500/20 text-premium-negative-400 border border-premium-negative-500/30',
        variant === 'neutral' && 'bg-gray-500/20 text-gray-400 border border-gray-500/30',
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ isActive, activeText = '활성', inactiveText = '비활성' }: {
  isActive: boolean;
  activeText?: string;
  inactiveText?: string;
}) {
  return (
    <Badge variant={isActive ? 'positive' : 'neutral'}>
      <span className={cn(
        'mr-1.5 inline-block h-1.5 w-1.5 rounded-full',
        isActive ? 'bg-premium-positive-500' : 'bg-gray-500'
      )}></span>
      {isActive ? activeText : inactiveText}
    </Badge>
  );
}

export function PremiumBadge({ premium }: { premium: number }) {
  const variant = premium >= 0 ? 'positive' : 'negative';
  const sign = premium >= 0 ? '+' : '';

  return (
    <Badge variant={variant} className="font-semibold tabular-nums">
      {sign}{premium.toFixed(2)}%
    </Badge>
  );
}

export function TriggerBadge({ reason }: { reason: string }) {
  const badgeMap: Record<string, { label: string; variant: 'positive' | 'negative' | 'neutral' }> = {
    'premium_spike': { label: '김프 급등', variant: 'positive' },
    'premium_drop': { label: '김프 급락', variant: 'negative' },
    'volume_spike': { label: '거래량 폭증', variant: 'positive' },
    'price_surge': { label: '가격 급등', variant: 'positive' },
    'price_drop': { label: '가격 급락', variant: 'negative' },
  };

  const config = badgeMap[reason] || { label: reason, variant: 'neutral' as const };

  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  );
}
