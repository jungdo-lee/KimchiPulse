'use client';

import Link from 'next/link';
import { PremiumBadge } from './PremiumBadge';
import { formatPremium, formatVolumeSpikeRatio, getChangeColor } from '@/lib/utils';
import type { AnomalyScore } from '@/lib/types';

interface AnomalyRowProps {
  anomaly: AnomalyScore;
  index: number;
}

export function AnomalyRow({ anomaly, index }: AnomalyRowProps) {
  return (
    <tr className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
      <td className="px-4 py-3 text-gray-500 text-sm">{index + 1}</td>
      <td className="px-4 py-3">
        <Link
          href={`/coin/${anomaly.symbol}`}
          className="text-white font-medium hover:text-blue-400 transition-colors"
        >
          {anomaly.symbol}
        </Link>
      </td>
      <td className="px-4 py-3">
        <PremiumBadge value={anomaly.premium_pct} />
      </td>
      <td className={`px-4 py-3 font-mono text-sm ${getChangeColor(anomaly.premium_change_1h)}`}>
        {anomaly.premium_change_1h !== null ? formatPremium(anomaly.premium_change_1h) : '-'}
      </td>
      <td className={`px-4 py-3 font-mono text-sm ${getChangeColor(anomaly.delta_5m)}`}>
        {anomaly.delta_5m !== null ? formatPremium(anomaly.delta_5m) : '-'}
      </td>
      <td className="px-4 py-3 font-mono text-sm text-gray-300">
        {anomaly.volume_spike !== null ? formatVolumeSpikeRatio(anomaly.volume_spike) : '-'}
      </td>
      <td className="px-4 py-3 font-mono text-sm text-yellow-400">
        {anomaly.composite_score.toFixed(2)}
      </td>
      <td className="px-4 py-3">
        {anomaly.trigger_reason && (
          <span className="text-xs px-2 py-0.5 rounded bg-gray-700 text-gray-300">
            {anomaly.trigger_reason === 'premium_spike' ? '김프급변'
              : anomaly.trigger_reason === 'volume_spike' ? '거래량급증'
              : anomaly.trigger_reason === 'composite' ? '복합'
              : anomaly.trigger_reason}
          </span>
        )}
      </td>
    </tr>
  );
}
