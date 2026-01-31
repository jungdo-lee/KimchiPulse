// Database row types
export interface PriceSnapshot {
  id: number;
  symbol: string;
  upbit_krw: number;
  binance_usdt: number;
  usdt_krw: number;
  premium_pct: number;
  upbit_volume: number | null;
  binance_volume: number | null;
  collected_at: string;
}

export interface AnomalyScore {
  id: number;
  symbol: string;
  premium_pct: number;
  premium_change_1h: number | null;
  volume_spike: number | null;
  z_score: number | null;
  delta_5m: number | null;
  composite_score: number;
  rank: number | null;
  trigger_reason: string | null;
  collected_at: string;
}

export interface ExchangeRate {
  id: number;
  pair: string;
  rate: number;
  source: string;
  fetched_at: string;
}

// View types
export interface CoinSummary {
  symbol: string;
  upbit_krw: number;
  binance_usdt: number;
  usdt_krw: number;
  premium_pct: number;
  upbit_volume: number | null;
  binance_volume: number | null;
  collected_at: string;
  composite_score: number | null;
  z_score: number | null;
  delta_5m: number | null;
  rank: number | null;
}

// Chart data types
export interface PremiumChartDataPoint {
  time: string;
  premium: number;
}

export interface PriceChartDataPoint {
  time: string;
  upbitKrw: number;
  binanceKrwEquiv: number;
}

export interface VolumeChartDataPoint {
  time: string;
  upbitVolume: number;
  binanceVolume: number;
}

// Supabase Database types (simplified)
export type Database = {
  public: {
    Tables: {
      price_snapshots: {
        Row: PriceSnapshot;
        Insert: Omit<PriceSnapshot, 'id' | 'collected_at'> & { collected_at?: string };
        Update: Partial<Omit<PriceSnapshot, 'id'>>;
      };
      anomaly_scores: {
        Row: AnomalyScore;
        Insert: Omit<AnomalyScore, 'id' | 'collected_at'> & { collected_at?: string };
        Update: Partial<Omit<AnomalyScore, 'id'>>;
      };
      exchange_rates: {
        Row: ExchangeRate;
        Insert: Omit<ExchangeRate, 'id' | 'fetched_at'> & { fetched_at?: string };
        Update: Partial<Omit<ExchangeRate, 'id'>>;
      };
    };
    Views: {
      latest_anomalies: {
        Row: AnomalyScore;
      };
      coin_summary: {
        Row: CoinSummary;
      };
    };
  };
};
