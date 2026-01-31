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
