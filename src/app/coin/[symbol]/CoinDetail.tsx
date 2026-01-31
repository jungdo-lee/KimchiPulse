'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCoinHistory } from '@/hooks/useCoinHistory';
import { PremiumChart } from '@/components/charts/PremiumChart';
import { PriceComparisonChart } from '@/components/charts/PriceComparisonChart';
import { VolumeChart } from '@/components/charts/VolumeChart';
import { TimeRangeSelector } from '@/components/charts/TimeRangeSelector';
import { PremiumBadge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { formatPrice, formatPremium, getChangeColor } from '@/lib/utils';
import type { PriceSnapshot, AnomalyScore } from '@/lib/types';
import type { TimeRange } from '@/lib/constants';

interface CoinDetailProps {
  symbol: string;
  initialPriceHistory: PriceSnapshot[];
  latestAnomaly: AnomalyScore | null;
}

export function CoinDetail({ symbol, initialPriceHistory, latestAnomaly }: CoinDetailProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>('1h');
  const { data: priceHistory, loading } = useCoinHistory(symbol, initialPriceHistory, timeRange);

  const latestPrice = priceHistory[priceHistory.length - 1];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link href="/" className="text-gray-400 hover:text-white transition-colors">
          &larr; 대시보드
        </Link>
        <h1 className="text-2xl font-bold text-white">{symbol}</h1>
        {latestPrice && <PremiumBadge premium={Number(latestPrice.premium_pct)} />}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <div className="text-sm text-gray-400">Upbit 가격</div>
          <div className="text-lg font-bold text-white">
            {latestPrice ? formatPrice(Number(latestPrice.upbit_krw), 'KRW') : '-'}
          </div>
        </Card>
        <Card>
          <div className="text-sm text-gray-400">Binance 가격</div>
          <div className="text-lg font-bold text-white">
            {latestPrice ? formatPrice(Number(latestPrice.binance_usdt), 'USDT') : '-'}
          </div>
        </Card>
        <Card>
          <div className="text-sm text-gray-400">1시간 변화</div>
          <div className={`text-lg font-bold ${getChangeColor(latestAnomaly?.premium_change_1h ?? null)}`}>
            {latestAnomaly?.premium_change_1h !== null && latestAnomaly?.premium_change_1h !== undefined
              ? formatPremium(latestAnomaly.premium_change_1h)
              : '-'}
          </div>
        </Card>
        <Card>
          <div className="text-sm text-gray-400">복합 스코어</div>
          <div className="text-lg font-bold text-yellow-400">
            {latestAnomaly ? latestAnomaly.composite_score.toFixed(2) : '-'}
          </div>
        </Card>
      </div>

      {/* Time Range Selector */}
      <div className="flex justify-end mb-4">
        <TimeRangeSelector selected={timeRange} onSelect={setTimeRange} />
      </div>

      {/* Charts */}
      {loading ? (
        <div className="space-y-6">
          <div className="h-[300px] bg-dark-surface rounded-lg animate-pulse" />
          <div className="h-[300px] bg-dark-surface rounded-lg animate-pulse" />
          <div className="h-[200px] bg-dark-surface rounded-lg animate-pulse" />
        </div>
      ) : (
        <div className="space-y-6">
          <Card>
            <h3 className="text-lg font-semibold text-white mb-4">김치 프리미엄 (%)</h3>
            <PremiumChart data={priceHistory} />
          </Card>

          <Card>
            <h3 className="text-lg font-semibold text-white mb-4">가격 비교 (KRW)</h3>
            <PriceComparisonChart data={priceHistory} />
          </Card>

          <Card>
            <h3 className="text-lg font-semibold text-white mb-4">Upbit 거래대금</h3>
            <VolumeChart data={priceHistory} />
          </Card>
        </div>
      )}
    </div>
  );
}
