'use client';

import { useEffect, useState } from 'react';
import { useSupabase } from '@/providers/SupabaseProvider';
import type { ExchangeRate } from '@/lib/types';

export function useExchangeRate(initialRate: ExchangeRate | null) {
  const { supabase } = useSupabase();
  const [rate, setRate] = useState<ExchangeRate | null>(initialRate);

  useEffect(() => {
    const channel = supabase
      .channel('exchange-rate')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'exchange_rates',
        },
        (payload) => {
          setRate(payload.new as unknown as ExchangeRate);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  return rate;
}
