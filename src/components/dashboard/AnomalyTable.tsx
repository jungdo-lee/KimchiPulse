'use client';

import { useRealtimeAnomalies } from '@/hooks/useRealtimeAnomalies';
import { useExchangeRate } from '@/hooks/useExchangeRate';
import { AnomalyRow } from './AnomalyRow';
import { MarketOverview } from './MarketOverview';
import { LastUpdatedIndicator } from './LastUpdatedIndicator';
import type { AnomalyScore, ExchangeRate } from '@/lib/types';

interface AnomalyTableProps {
  initialAnomalies: AnomalyScore[];
  initialExchangeRate: ExchangeRate | null;
}

export function AnomalyTable({ initialAnomalies, initialExchangeRate }: AnomalyTableProps) {
  const { anomalies, lastUpdated } = useRealtimeAnomalies(initialAnomalies);
  const exchangeRate = useExchangeRate(initialExchangeRate);

  return (
    <div>
      <MarketOverview
        anomalies={anomalies}
        exchangeRate={exchangeRate}
        lastUpdated={lastUpdated}
      />

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white">급변 코인 Top 20</h2>
        <LastUpdatedIndicator timestamp={lastUpdated} />
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-800">
        <table className="w-full text-left">
          <thead className="bg-gray-800/50">
            <tr>
              <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">#</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">코인</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">현재 김프</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">1시간 변화</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">5분 변화</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">거래량</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">스코어</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">트리거</th>
            </tr>
          </thead>
          <tbody>
            {anomalies.length > 0 ? (
              anomalies.map((anomaly, index) => (
                <AnomalyRow key={`${anomaly.symbol}-${anomaly.collected_at}`} anomaly={anomaly} index={index} />
              ))
            ) : (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-gray-500">
                  데이터를 수집 중입니다. 잠시만 기다려주세요...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
