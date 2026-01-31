'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSupabase } from '@/providers/SupabaseProvider';
import type { PriceSnapshot } from '@/lib/types';
import type { TimeRange } from '@/lib/constants';
import { TIME_RANGES } from '@/lib/constants';

export function useCoinHistory(symbol: string, initialData: PriceSnapshot[], timeRange: TimeRange = '1h') {
  const { supabase } = useSupabase();
  const [data, setData] = useState<PriceSnapshot[]>(initialData);
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const minutes = TIME_RANGES[timeRange];
    const since = new Date(Date.now() - minutes * 60 * 1000).toISOString();

    const { data: snapshots } = await supabase
      .from('price_snapshots')
      .select('*')
      .eq('symbol', symbol)
      .gte('collected_at', since)
      .order('collected_at', { ascending: true });

    if (snapshots) setData(snapshots as unknown as PriceSnapshot[]);
    setLoading(false);
  }, [supabase, symbol, timeRange]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const channel = supabase
      .channel(`prices-${symbol}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'price_snapshots',
          filter: `symbol=eq.${symbol}`,
        },
        (payload) => {
          setData((prev) => [...prev, payload.new as unknown as PriceSnapshot]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, symbol]);

  return { data, loading, refetch: fetchData };
}
