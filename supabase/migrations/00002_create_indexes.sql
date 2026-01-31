CREATE INDEX idx_price_snapshots_symbol_time ON price_snapshots (symbol, collected_at DESC);
CREATE INDEX idx_price_snapshots_collected_at ON price_snapshots (collected_at);
CREATE INDEX idx_anomaly_scores_collected_composite ON anomaly_scores (collected_at DESC, composite_score DESC);
CREATE INDEX idx_anomaly_scores_symbol_time ON anomaly_scores (symbol, collected_at DESC);
CREATE INDEX idx_anomaly_scores_collected_at ON anomaly_scores (collected_at);
CREATE INDEX idx_exchange_rates_fetched ON exchange_rates (fetched_at DESC);
