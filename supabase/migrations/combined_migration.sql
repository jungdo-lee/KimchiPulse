-- KimchiPulse Combined Migration
-- Run this in Supabase Dashboard > SQL Editor
-- Run all at once

-- ============================================================================
-- Migration 00001: Create Tables
-- ============================================================================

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

-- ============================================================================
-- Migration 00002: Create Indexes
-- ============================================================================

CREATE INDEX idx_price_snapshots_symbol_time ON price_snapshots (symbol, collected_at DESC);
CREATE INDEX idx_price_snapshots_collected_at ON price_snapshots (collected_at);
CREATE INDEX idx_anomaly_scores_collected_composite ON anomaly_scores (collected_at DESC, composite_score DESC);
CREATE INDEX idx_anomaly_scores_symbol_time ON anomaly_scores (symbol, collected_at DESC);
CREATE INDEX idx_anomaly_scores_collected_at ON anomaly_scores (collected_at);
CREATE INDEX idx_exchange_rates_fetched ON exchange_rates (fetched_at DESC);

-- ============================================================================
-- Migration 00003: Create Functions
-- ============================================================================

-- Premium calculation function
CREATE OR REPLACE FUNCTION calculate_premium(
  p_upbit_krw   NUMERIC,
  p_binance_usdt NUMERIC,
  p_usdt_krw    NUMERIC
) RETURNS NUMERIC AS $$
BEGIN
  IF p_binance_usdt <= 0 OR p_usdt_krw <= 0 THEN
    RETURN NULL;
  END IF;
  RETURN ROUND(
    ((p_upbit_krw / (p_binance_usdt * p_usdt_krw)) - 1) * 100,
    4
  );
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Anomaly score computation (called after each data collection)
CREATE OR REPLACE FUNCTION compute_anomaly_scores()
RETURNS TABLE(
  out_symbol TEXT,
  out_premium_pct NUMERIC,
  out_premium_change_1h NUMERIC,
  out_volume_spike NUMERIC,
  out_z_score NUMERIC,
  out_delta_5m NUMERIC,
  out_composite_score NUMERIC,
  out_rank INT,
  out_trigger_reason TEXT
) AS $$
DECLARE
  v_now TIMESTAMPTZ := NOW();
  v_premium_threshold NUMERIC := 1.5;
  v_volume_threshold NUMERIC := 3.0;
BEGIN
  RETURN QUERY
  WITH latest AS (
    SELECT DISTINCT ON (ps.symbol)
      ps.symbol,
      ps.premium_pct,
      ps.upbit_volume,
      ps.collected_at
    FROM price_snapshots ps
    WHERE ps.collected_at >= v_now - INTERVAL '2 minutes'
    ORDER BY ps.symbol, ps.collected_at DESC
  ),
  stats_1h AS (
    SELECT
      ps.symbol,
      AVG(ps.premium_pct) AS avg_prem,
      STDDEV_POP(ps.premium_pct) AS std_prem
    FROM price_snapshots ps
    WHERE ps.collected_at >= v_now - INTERVAL '1 hour'
    GROUP BY ps.symbol
  ),
  premium_1h_ago AS (
    SELECT DISTINCT ON (ps.symbol)
      ps.symbol,
      ps.premium_pct AS premium_ago
    FROM price_snapshots ps
    WHERE ps.collected_at <= v_now - INTERVAL '55 minutes'
      AND ps.collected_at >= v_now - INTERVAL '65 minutes'
    ORDER BY ps.symbol, ps.collected_at DESC
  ),
  premium_5m_ago AS (
    SELECT DISTINCT ON (ps.symbol)
      ps.symbol,
      ps.premium_pct AS premium_5m
    FROM price_snapshots ps
    WHERE ps.collected_at <= v_now - INTERVAL '4 minutes'
      AND ps.collected_at >= v_now - INTERVAL '7 minutes'
    ORDER BY ps.symbol, ps.collected_at DESC
  ),
  volume_recent AS (
    SELECT
      ps.symbol,
      COALESCE(SUM(ps.upbit_volume), 0) AS recent_vol
    FROM price_snapshots ps
    WHERE ps.collected_at > v_now - INTERVAL '10 minutes'
    GROUP BY ps.symbol
  ),
  volume_baseline AS (
    SELECT
      ps.symbol,
      COALESCE(AVG(ps.upbit_volume), 1) AS baseline_vol
    FROM price_snapshots ps
    WHERE ps.collected_at BETWEEN v_now - INTERVAL '60 minutes' AND v_now - INTERVAL '10 minutes'
    GROUP BY ps.symbol
  ),
  scored AS (
    SELECT
      l.symbol,
      l.premium_pct,
      l.premium_pct - COALESCE(p1h.premium_ago, l.premium_pct) AS premium_change_1h,
      CASE WHEN COALESCE(vb.baseline_vol, 0) > 0
           THEN COALESCE(vr.recent_vol, 0) / vb.baseline_vol
           ELSE 1 END AS volume_spike,
      CASE
        WHEN COALESCE(s.std_prem, 0) > 0 THEN (l.premium_pct - s.avg_prem) / s.std_prem
        ELSE 0
      END AS z_score_val,
      l.premium_pct - COALESCE(p5m.premium_5m, l.premium_pct) AS delta_5m_val
    FROM latest l
    LEFT JOIN stats_1h s ON s.symbol = l.symbol
    LEFT JOIN premium_1h_ago p1h ON p1h.symbol = l.symbol
    LEFT JOIN premium_5m_ago p5m ON p5m.symbol = l.symbol
    LEFT JOIN volume_recent vr ON vr.symbol = l.symbol
    LEFT JOIN volume_baseline vb ON vb.symbol = l.symbol
  ),
  final AS (
    SELECT
      sc.symbol,
      sc.premium_pct,
      sc.premium_change_1h,
      sc.volume_spike,
      sc.z_score_val,
      sc.delta_5m_val,
      -- Composite: |premium_change| * 0.5 + min(volume_spike, 10) * 0.3 * 0.1 + |z_score| * 0.2
      (ABS(COALESCE(sc.premium_change_1h, 0)) * 0.5 +
       LEAST(COALESCE(sc.volume_spike, 1), 10) * 0.03 +
       ABS(COALESCE(sc.z_score_val, 0)) * 0.2) AS composite,
      CASE
        WHEN ABS(COALESCE(sc.premium_change_1h, 0)) >= v_premium_threshold
             AND COALESCE(sc.volume_spike, 1) >= v_volume_threshold THEN 'composite'
        WHEN ABS(COALESCE(sc.premium_change_1h, 0)) >= v_premium_threshold THEN 'premium_spike'
        WHEN COALESCE(sc.volume_spike, 1) >= v_volume_threshold THEN 'volume_spike'
        ELSE NULL
      END AS reason
    FROM scored sc
  )
  SELECT
    f.symbol,
    f.premium_pct,
    f.premium_change_1h,
    f.volume_spike,
    f.z_score_val,
    f.delta_5m_val,
    f.composite,
    ROW_NUMBER() OVER (ORDER BY f.composite DESC)::INT,
    f.reason
  FROM final f
  ORDER BY f.composite DESC;
END;
$$ LANGUAGE plpgsql;

-- Cleanup old data function
CREATE OR REPLACE FUNCTION cleanup_old_data()
RETURNS VOID AS $$
BEGIN
  DELETE FROM price_snapshots WHERE collected_at < NOW() - INTERVAL '7 days';
  DELETE FROM anomaly_scores WHERE collected_at < NOW() - INTERVAL '7 days';
  DELETE FROM exchange_rates WHERE fetched_at < NOW() - INTERVAL '7 days';
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- Migration 00004: Create Views
-- ============================================================================

-- Latest anomaly scores (most recent tick)
CREATE OR REPLACE VIEW latest_anomalies AS
SELECT *
FROM anomaly_scores
WHERE collected_at = (
  SELECT MAX(collected_at) FROM anomaly_scores
)
ORDER BY composite_score DESC;

-- Coin summary with latest prices
CREATE OR REPLACE VIEW coin_summary AS
SELECT DISTINCT ON (ps.symbol)
  ps.symbol,
  ps.upbit_krw,
  ps.binance_usdt,
  ps.usdt_krw,
  ps.premium_pct,
  ps.upbit_volume,
  ps.binance_volume,
  ps.collected_at,
  a.composite_score,
  a.z_score,
  a.delta_5m,
  a.rank
FROM price_snapshots ps
LEFT JOIN anomaly_scores a
  ON a.symbol = ps.symbol
  AND a.collected_at = (SELECT MAX(collected_at) FROM anomaly_scores)
ORDER BY ps.symbol, ps.collected_at DESC;

-- ============================================================================
-- Migration 00005: Enable Realtime
-- ============================================================================

ALTER PUBLICATION supabase_realtime ADD TABLE anomaly_scores;
ALTER PUBLICATION supabase_realtime ADD TABLE price_snapshots;

-- ============================================================================
-- Migration 00006: RLS Policies
-- ============================================================================

-- Enable RLS
ALTER TABLE price_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE anomaly_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE exchange_rates ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Public read price_snapshots" ON price_snapshots FOR SELECT USING (true);
CREATE POLICY "Public read anomaly_scores" ON anomaly_scores FOR SELECT USING (true);
CREATE POLICY "Public read exchange_rates" ON exchange_rates FOR SELECT USING (true);

-- Service role write access
CREATE POLICY "Service insert price_snapshots" ON price_snapshots FOR INSERT WITH CHECK (true);
CREATE POLICY "Service insert anomaly_scores" ON anomaly_scores FOR INSERT WITH CHECK (true);
CREATE POLICY "Service insert exchange_rates" ON exchange_rates FOR INSERT WITH CHECK (true);
CREATE POLICY "Service delete price_snapshots" ON price_snapshots FOR DELETE USING (true);
CREATE POLICY "Service delete anomaly_scores" ON anomaly_scores FOR DELETE USING (true);
CREATE POLICY "Service delete exchange_rates" ON exchange_rates FOR DELETE USING (true);
