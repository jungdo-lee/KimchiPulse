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
