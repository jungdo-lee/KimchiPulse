'use client';

import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { formatChartTime, formatPrice } from '@/lib/utils';
import type { PriceSnapshot } from '@/lib/types';

interface PriceComparisonChartProps {
  data: PriceSnapshot[];
}

export function PriceComparisonChart({ data }: PriceComparisonChartProps) {
  const chartData = data.map((d) => ({
    time: formatChartTime(d.collected_at),
    upbit: Number(d.upbit_krw),
    binance: Number(d.binance_usdt) * Number(d.usdt_krw),
  }));

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis
            dataKey="time"
            stroke="#6B7280"
            fontSize={12}
            tickLine={false}
          />
          <YAxis
            stroke="#6B7280"
            fontSize={12}
            tickLine={false}
            tickFormatter={(v) => formatPrice(v, 'KRW')}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1F2937',
              border: '1px solid #374151',
              borderRadius: '8px',
              color: '#F9FAFB',
            }}
            formatter={(value, name) => [
              formatPrice(Number(value), 'KRW'),
              name === 'upbit' ? 'Upbit (KRW)' : 'Binance (KRW 환산)',
            ]}
          />
          <Legend
            formatter={(value) => value === 'upbit' ? 'Upbit' : 'Binance'}
            wrapperStyle={{ color: '#9CA3AF' }}
          />
          <Line type="monotone" dataKey="upbit" stroke="#EF4444" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="binance" stroke="#3B82F6" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
