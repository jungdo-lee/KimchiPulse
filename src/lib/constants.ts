export const TOP_N_ANOMALIES = 20;

export const REFRESH_INTERVAL_MS = 60_000; // 1 minute

export const PREMIUM_THRESHOLDS = {
  HIGH_POSITIVE: 5,
  MEDIUM_POSITIVE: 2,
  LOW_POSITIVE: 0,
  LOW_NEGATIVE: -2,
  HIGH_NEGATIVE: -5,
} as const;

export const ANOMALY_THRESHOLDS = {
  PREMIUM_CHANGE: 1.5,
  VOLUME_SPIKE: 3.0,
} as const;

export const TIME_RANGES = {
  '1h': 60,
  '6h': 360,
  '24h': 1440,
  '7d': 10080,
} as const;

export type TimeRange = keyof typeof TIME_RANGES;
