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
