'use client';

import { useEffect, useState } from 'react';
import { useSupabase } from '@/providers/SupabaseProvider';
import type { PriceSnapshot } from '@/lib/types';

export function useRealtimePrices(symbol: string, initialData: PriceSnapshot[]) {
  const { supabase } = useSupabase();
  const [prices, setPrices] = useState<PriceSnapshot[]>(initialData);

  useEffect(() => {
    const channel = supabase
      .channel(`realtime-prices-${symbol}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'price_snapshots',
          filter: `symbol=eq.${symbol}`,
        },
        (payload) => {
          setPrices((prev) => [...prev, payload.new as unknown as PriceSnapshot].slice(-1440));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, symbol]);

  return prices;
}
