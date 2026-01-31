'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSupabase } from '@/providers/SupabaseProvider';
import type { AnomalyScore } from '@/lib/types';
import { TOP_N_ANOMALIES } from '@/lib/constants';

export function useRealtimeAnomalies(initialData: AnomalyScore[]) {
  const { supabase } = useSupabase();
  const [anomalies, setAnomalies] = useState<AnomalyScore[]>(initialData);
  const [lastUpdated, setLastUpdated] = useState<string>(new Date().toISOString());

  const handleNewAnomaly = useCallback((payload: { new: Record<string, unknown> }) => {
    const newAnomaly = payload.new as unknown as AnomalyScore;
    setAnomalies((prev) => {
      const isNewTick = prev.length === 0 ||
        newAnomaly.collected_at !== prev[0]?.collected_at;

      if (isNewTick) {
        return [newAnomaly];
      }

      const updated = [...prev, newAnomaly];
      return updated
        .sort((a, b) => b.composite_score - a.composite_score)
        .slice(0, TOP_N_ANOMALIES);
    });
    setLastUpdated(new Date().toISOString());
  }, []);

  useEffect(() => {
    const channel = supabase
      .channel('anomaly-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'anomaly_scores',
        },
        handleNewAnomaly
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, handleNewAnomaly]);

  return { anomalies, lastUpdated };
}
