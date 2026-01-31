import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow } from 'date-fns';
import { ko } from 'date-fns/locale';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatKRW(value: number): string {
  if (value >= 1_000_000_000_000) {
    return `${(value / 1_000_000_000_000).toFixed(1)}조`;
  }
  if (value >= 100_000_000) {
    return `${(value / 100_000_000).toFixed(1)}억`;
  }
  if (value >= 10_000) {
    return `${(value / 10_000).toFixed(0)}만`;
  }
  return value.toLocaleString('ko-KR');
}

export function formatPrice(value: number, currency: 'KRW' | 'USDT' = 'KRW'): string {
  if (currency === 'KRW') {
    return `₩${value.toLocaleString('ko-KR', { maximumFractionDigits: 0 })}`;
  }
  return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 8 })}`;
}

export function formatPremium(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export function formatVolumeSpikeRatio(value: number): string {
  return `${value.toFixed(1)}x`;
}

export function formatTimestamp(iso: string): string {
  return format(new Date(iso), 'HH:mm:ss', { locale: ko });
}

export function formatRelativeTime(iso: string): string {
  return formatDistanceToNow(new Date(iso), { addSuffix: true, locale: ko });
}

export function formatChartTime(iso: string): string {
  return format(new Date(iso), 'HH:mm');
}

export function getPremiumColor(premium: number): string {
  if (premium >= 5) return 'text-red-500';
  if (premium >= 2) return 'text-red-400';
  if (premium > 0) return 'text-red-300';
  if (premium > -2) return 'text-blue-300';
  if (premium > -5) return 'text-blue-400';
  return 'text-blue-500';
}

export function getPremiumBgColor(premium: number): string {
  if (premium >= 5) return 'bg-red-500/20';
  if (premium >= 2) return 'bg-red-400/15';
  if (premium > 0) return 'bg-red-300/10';
  if (premium > -2) return 'bg-blue-300/10';
  if (premium > -5) return 'bg-blue-400/15';
  return 'bg-blue-500/20';
}

export function getChangeColor(value: number | null): string {
  if (value === null) return 'text-gray-400';
  if (value > 0) return 'text-red-400';
  if (value < 0) return 'text-blue-400';
  return 'text-gray-400';
}
