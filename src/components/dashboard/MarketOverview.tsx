'use client';

import { Card } from '@/components/ui/Card';
import { formatPremium, formatRelativeTime, getPremiumColor } from '@/lib/utils';
import type { AnomalyScore, ExchangeRate } from '@/lib/types';

interface MarketOverviewProps {
  anomalies: AnomalyScore[];
  exchangeRate: ExchangeRate | null;
  lastUpdated: string;
}

export function MarketOverview({ anomalies, exchangeRate, lastUpdated }: MarketOverviewProps) {
  const avgPremium = anomalies.length > 0
    ? anomalies.reduce((sum, a) => sum + a.premium_pct, 0) / anomalies.length
    : 0;

  const topCoin = anomalies[0];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <Card>
        <div className="text-sm text-gray-400">모니터링 코인</div>
        <div className="text-2xl font-bold text-white">{anomalies.length}개</div>
      </Card>
      <Card>
        <div className="text-sm text-gray-400">평균 김프</div>
        <div className={`text-2xl font-bold ${getPremiumColor(avgPremium)}`}>
          {formatPremium(avgPremium)}
        </div>
      </Card>
      <Card>
        <div className="text-sm text-gray-400">최고 급변</div>
        <div className="text-2xl font-bold text-white">
          {topCoin?.symbol ?? '-'}
        </div>
        {topCoin && (
          <div className={`text-sm ${getPremiumColor(topCoin.premium_pct)}`}>
            {formatPremium(topCoin.premium_pct)}
          </div>
        )}
      </Card>
      <Card>
        <div className="text-sm text-gray-400">USDT/KRW</div>
        <div className="text-2xl font-bold text-white">
          {exchangeRate ? `₩${Number(exchangeRate.rate).toLocaleString('ko-KR')}` : '-'}
        </div>
        <div className="text-xs text-gray-500">
          {lastUpdated ? formatRelativeTime(lastUpdated) : ''}
        </div>
      </Card>
    </div>
  );
}
