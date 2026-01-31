import { createClient } from '@/lib/supabase/server';
import { CoinDetail } from './CoinDetail';

interface CoinPageProps {
  params: Promise<{ symbol: string }>;
}

export async function generateMetadata({ params }: CoinPageProps) {
  const { symbol } = await params;
  return {
    title: `${symbol} - KimchiPulse`,
    description: `${symbol} 김치 프리미엄 실시간 추적`,
  };
}

export default async function CoinPage({ params }: CoinPageProps) {
  const { symbol } = await params;
  const supabase = await createClient();

  // Fetch 1 hour of price history
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

  const { data: priceHistory } = await supabase
    .from('price_snapshots')
    .select('*')
    .eq('symbol', symbol)
    .gte('collected_at', oneHourAgo)
    .order('collected_at', { ascending: true });

  // Fetch latest anomaly for this coin
  const { data: latestAnomaly } = await supabase
    .from('anomaly_scores')
    .select('*')
    .eq('symbol', symbol)
    .order('collected_at', { ascending: false })
    .limit(1)
    .single();

  return (
    <main className="container mx-auto px-4 py-6 max-w-7xl">
      <CoinDetail
        symbol={symbol}
        initialPriceHistory={priceHistory ?? []}
        latestAnomaly={latestAnomaly ?? null}
      />
    </main>
  );
}
