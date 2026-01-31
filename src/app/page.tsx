import { createClient } from '@/lib/supabase/server';
import { AnomalyTable } from '@/components/dashboard/AnomalyTable';
import { TOP_N_ANOMALIES } from '@/lib/constants';

export const revalidate = 60;

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: anomalies } = await supabase
    .from('anomaly_scores')
    .select('*')
    .order('collected_at', { ascending: false })
    .order('composite_score', { ascending: false })
    .limit(TOP_N_ANOMALIES);

  const { data: exchangeRate } = await supabase
    .from('exchange_rates')
    .select('*')
    .order('fetched_at', { ascending: false })
    .limit(1)
    .single();

  return (
    <main className="container mx-auto px-4 py-6 max-w-7xl">
      <AnomalyTable
        initialAnomalies={(anomalies ?? []) as any}
        initialExchangeRate={(exchangeRate ?? null) as any}
      />
    </main>
  );
}
