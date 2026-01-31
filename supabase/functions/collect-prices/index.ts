import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface UpbitMarket {
  market: string;
  korean_name: string;
  english_name: string;
}

interface UpbitTicker {
  market: string;
  trade_price: number;
  acc_trade_price_24h: number;
  acc_trade_volume_24h: number;
  signed_change_rate: number;
  timestamp: number;
}

interface BinanceTicker {
  symbol: string;
  price: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // 1. Fetch Upbit KRW markets
    const marketsRes = await fetch("https://api.upbit.com/v1/market/all?is_details=false");
    if (!marketsRes.ok) throw new Error(`Upbit markets API error: ${marketsRes.status}`);
    const allMarkets: UpbitMarket[] = await marketsRes.json();
    const krwMarkets = allMarkets
      .filter((m) => m.market.startsWith("KRW-"))
      .map((m) => m.market);

    // 2. Parallel fetch: Upbit tickers + Binance tickers
    const [upbitRes, binanceRes] = await Promise.all([
      fetch(`https://api.upbit.com/v1/ticker?markets=${krwMarkets.join(",")}`),
      fetch("https://api.binance.com/api/v3/ticker/price"),
    ]);

    if (!upbitRes.ok) throw new Error(`Upbit ticker API error: ${upbitRes.status}`);
    if (!binanceRes.ok) throw new Error(`Binance ticker API error: ${binanceRes.status}`);

    const upbitTickers: UpbitTicker[] = await upbitRes.json();
    const binanceTickers: BinanceTicker[] = await binanceRes.json();

    // 3. Get USDT-KRW rate from Upbit
    const usdtTicker = upbitTickers.find((t) => t.market === "KRW-USDT");
    if (!usdtTicker) throw new Error("KRW-USDT ticker not found on Upbit");
    const usdtKrw = usdtTicker.trade_price;

    // Store exchange rate
    await supabase.from("exchange_rates").insert({
      pair: "USDT/KRW",
      rate: usdtKrw,
      source: "upbit",
    });

    // 4. Build Binance lookup map (symbol -> price)
    const binanceMap = new Map<string, number>();
    for (const bt of binanceTickers) {
      if (bt.symbol.endsWith("USDT")) {
        const base = bt.symbol.replace("USDT", "");
        binanceMap.set(base, parseFloat(bt.price));
      }
    }

    // 5. Calculate premiums and build snapshots
    const snapshots: Array<{
      symbol: string;
      upbit_krw: number;
      binance_usdt: number;
      usdt_krw: number;
      premium_pct: number;
      upbit_volume: number;
      binance_volume: number | null;
    }> = [];

    for (const ut of upbitTickers) {
      if (ut.market === "KRW-USDT") continue; // Skip USDT itself

      const symbol = ut.market.replace("KRW-", "");
      const binancePrice = binanceMap.get(symbol);

      if (!binancePrice || binancePrice <= 0) continue;

      const premium = ((ut.trade_price / (binancePrice * usdtKrw)) - 1) * 100;

      snapshots.push({
        symbol,
        upbit_krw: ut.trade_price,
        binance_usdt: binancePrice,
        usdt_krw: usdtKrw,
        premium_pct: Math.round(premium * 10000) / 10000,
        upbit_volume: ut.acc_trade_price_24h,
        binance_volume: null, // Binance ticker/price doesn't include volume
      });
    }

    // 6. Batch insert snapshots (chunk if needed)
    if (snapshots.length > 0) {
      const chunkSize = 100;
      for (let i = 0; i < snapshots.length; i += chunkSize) {
        const chunk = snapshots.slice(i, i + chunkSize);
        const { error } = await supabase.from("price_snapshots").insert(chunk);
        if (error) {
          console.error("Insert error:", error);
        }
      }
    }

    // 7. Compute anomaly scores
    const { data: anomalies, error: anomalyError } = await supabase.rpc("compute_anomaly_scores");

    if (anomalyError) {
      console.error("Anomaly computation error:", anomalyError);
    } else if (anomalies && anomalies.length > 0) {
      // Insert top 50 anomaly scores
      const anomalyRows = anomalies.slice(0, 50).map((a: any) => ({
        symbol: a.out_symbol,
        premium_pct: a.out_premium_pct,
        premium_change_1h: a.out_premium_change_1h,
        volume_spike: a.out_volume_spike,
        z_score: a.out_z_score,
        delta_5m: a.out_delta_5m,
        composite_score: a.out_composite_score,
        rank: a.out_rank,
        trigger_reason: a.out_trigger_reason,
      }));

      const { error: insertError } = await supabase.from("anomaly_scores").insert(anomalyRows);
      if (insertError) console.error("Anomaly insert error:", insertError);
    }

    return new Response(
      JSON.stringify({
        success: true,
        collected: snapshots.length,
        anomalies: anomalies?.length ?? 0,
        usdt_krw: usdtKrw,
        timestamp: new Date().toISOString(),
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Collection error:", error);
    return new Response(
      JSON.stringify({ success: false, error: String(error) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
