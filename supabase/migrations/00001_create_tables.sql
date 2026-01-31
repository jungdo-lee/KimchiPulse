-- price_snapshots: 1-minute price/premium time series
CREATE TABLE price_snapshots (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  symbol          TEXT NOT NULL,
  upbit_krw       NUMERIC(20, 4) NOT NULL,
  binance_usdt    NUMERIC(20, 8) NOT NULL,
  usdt_krw        NUMERIC(12, 4) NOT NULL,
  premium_pct     NUMERIC(8, 4) NOT NULL,
  upbit_volume    NUMERIC(20, 4),
  binance_volume  NUMERIC(20, 8),
  collected_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- anomaly_scores: computed anomaly scores per tick
CREATE TABLE anomaly_scores (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  symbol          TEXT NOT NULL,
  premium_pct     NUMERIC(8, 4) NOT NULL,
  premium_change_1h NUMERIC(8, 4),
  volume_spike    NUMERIC(8, 4),
  z_score         NUMERIC(8, 4),
  delta_5m        NUMERIC(8, 4),
  composite_score NUMERIC(8, 4) NOT NULL,
  rank            INT,
  trigger_reason  TEXT,
  collected_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- exchange_rates: USD/KRW rate history
CREATE TABLE exchange_rates (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pair            TEXT NOT NULL DEFAULT 'USDT/KRW',
  rate            NUMERIC(12, 4) NOT NULL,
  source          TEXT NOT NULL DEFAULT 'upbit',
  fetched_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
