# KimchiPulse

실시간 김치프리미엄 모니터링 서비스 - 업비트(Upbit)와 바이낸스(Binance) 간의 가격 차이를 추적하고 급격한 프리미엄 변화를 자동으로 감지합니다.

## 개요

KimchiPulse는 한국의 암호화폐 투자자들을 위한 실시간 모니터링 대시보드입니다. 업비트의 KRW 현물 시장과 바이낸스의 USDT 현물 시장 간의 가격 차이(김치프리미엄)를 1분마다 추적하며, 이상적인 프리미엄 변화를 감지하고 순위를 매겨 알려줍니다.

### 주요 특징

- **실시간 데이터 수집**: 매 1분마다 업비트와 바이낸스의 가격 자동 수집
- **김치프리미엄 계산**: 정확한 환율 반영을 통한 실시간 프리미엄 계산
- **이상치 감지**: 복합 스코어링을 통한 비정상적인 가격 변화 자동 감지
- **실시간 업데이트**: Supabase Realtime을 통한 즉각적인 데이터 갱신
- **상세 분석**: 시간별, 거래량, 가격 비교 차트 제공
- **어두운 트레이딩 테마**: 한국의 투자 관례에 맞춘 색상 (빨강 = 양수, 파랑 = 음수)

## 기술 스택

| 분야 | 기술 |
|------|------|
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS |
| **Charts** | Recharts |
| **Backend** | Supabase (PostgreSQL, Edge Functions, Realtime) |
| **Deployment** | Vercel (Frontend) + Supabase (Backend) |

## 프로젝트 구조

```
KimchiPulse/
├── src/
│   ├── app/
│   │   ├── layout.tsx                    # 루트 레이아웃 (다크테마, 한글)
│   │   ├── page.tsx                      # 대시보드 - 상위 20개 이상치 테이블
│   │   ├── loading.tsx                   # 로딩 스켈레톤
│   │   ├── error.tsx                     # 에러 바운더리
│   │   └── coin/[symbol]/
│   │       ├── page.tsx                  # 코인 상세 페이지 (Server Component)
│   │       ├── CoinDetail.tsx            # 차트 + 요약 카드
│   │       └── loading.tsx               # 로딩 스켈레톤
│   ├── components/
│   │   ├── charts/
│   │   │   ├── PremiumChart.tsx          # 프리미엄 시계열 차트
│   │   │   ├── PriceComparisonChart.tsx  # 업비트 vs 바이낸스 가격 비교
│   │   │   ├── VolumeChart.tsx           # 거래량 차트
│   │   │   └── TimeRangeSelector.tsx     # 시간 범위 선택기
│   │   ├── dashboard/
│   │   │   ├── AnomalyTable.tsx          # 이상치 테이블 (메인 대시보드)
│   │   │   ├── AnomalyRow.tsx            # 테이블 행
│   │   │   ├── MarketOverview.tsx        # 시장 개요 카드
│   │   │   ├── PremiumBadge.tsx          # 프리미엄 상태 배지
│   │   │   └── LastUpdatedIndicator.tsx  # 마지막 업데이트 시간 표시
│   │   ├── layout/
│   │   │   ├── Header.tsx                # 헤더
│   │   │   └── Footer.tsx                # 푸터
│   │   └── ui/
│   │       ├── Card.tsx                  # 기본 카드 컴포넌트
│   │       ├── Skeleton.tsx              # 스켈레톤 로더
│   │       └── Badge.tsx                 # 배지 컴포넌트
│   ├── hooks/
│   │   ├── useRealtimeAnomalies.ts       # 실시간 이상치 구독
│   │   ├── useCoinHistory.ts             # 코인 히스토리 조회
│   │   ├── useExchangeRate.ts            # 환율 조회
│   │   └── useRealtimePrices.ts          # 실시간 가격 구독
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts                 # Supabase 클라이언트 (브라우저)
│   │   │   └── server.ts                 # Supabase 서버 (SSR)
│   │   ├── types.ts                      # TypeScript 인터페이스
│   │   ├── constants.ts                  # 앱 상수 및 임계값
│   │   └── utils.ts                      # 포맷팅, 색상 유틸리티
│   └── providers/
│       └── SupabaseProvider.tsx          # Supabase Context 제공자
├── supabase/
│   ├── migrations/
│   │   ├── 00001_create_tables.sql       # 테이블 생성 (price_snapshots, anomaly_scores, exchange_rates)
│   │   ├── 00002_create_indexes.sql      # 인덱스 생성 (시계열 쿼리 최적화)
│   │   ├── 00003_create_functions.sql    # DB 함수 (프리미엄 계산, 이상치 스코어 등)
│   │   ├── 00004_create_views.sql        # Views (latest_anomalies, coin_summary)
│   │   ├── 00005_enable_realtime.sql     # Realtime 구독 활성화
│   │   └── 00006_rls_policies.sql        # Row Level Security 정책
│   └── functions/
│       ├── collect-prices/index.ts       # Edge Function: 1분마다 가격 수집
│       └── cleanup-old-data/index.ts     # Edge Function: 7일 데이터 보관 정리
├── .env.example                          # 환경 변수 템플릿
├── .env.local                            # 실제 환경 변수 (커밋하지 않음)
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.ts
```

## 데이터베이스 스키마

### price_snapshots
1분마다 수집된 각 코인의 가격 및 프리미엄 스냅샷

| 컬럼 | 설명 |
|------|------|
| `symbol` | 코인 심볼 (예: BTC, ETH) |
| `upbit_krw` | 업비트 KRW 가격 |
| `binance_usdt` | 바이낸스 USDT 가격 |
| `usdt_krw` | USDT/KRW 환율 |
| `premium_pct` | 김치프리미엄 (%) |
| `upbit_volume` | 업비트 24시간 거래량 |
| `binance_volume` | 바이낸스 24시간 거래량 |
| `collected_at` | 수집 시간 (UTC) |

### anomaly_scores
이상치 감지 결과 및 순위

| 컬럼 | 설명 |
|------|------|
| `symbol` | 코인 심볼 |
| `premium_pct` | 현재 프리미엄 (%) |
| `premium_change_1h` | 1시간 전 대비 프리미엄 변화 |
| `volume_spike` | 거래량 스파이크 비율 |
| `z_score` | Z-점수 (통계적 이상도) |
| `delta_5m` | 5분 프리미엄 변화 |
| `composite_score` | 종합 이상치 점수 |
| `rank` | 이상치 순위 (1-20) |
| `trigger_reason` | 이상 발생 원인 (`premium_spike`, `volume_spike`, `composite`) |
| `collected_at` | 계산 시간 (UTC) |

### exchange_rates
USDT/KRW 환율 히스토리

| 컬럼 | 설명 |
|------|------|
| `pair` | 통화쌍 (예: USDT/KRW) |
| `rate` | 환율 |
| `source` | 데이터 소스 |
| `fetched_at` | 조회 시간 (UTC) |

## 이상치 감지 알고리즘

KimchiPulse는 다음 4가지 지표를 조합하여 종합 이상치 점수를 계산합니다.

### 계산 식

```
프리미엄 변화 (1시간)      = 현재 프리미엄 - 60분 전 프리미엄
거래량 스파이크         = 최근 10분 거래량 / 50분 평균 거래량
Z-점수                 = (현재 프리미엄 - 1시간 평균) / 1시간 표준편차
5분 델타              = 지난 5분 프리미엘 변화량

종합 이상치 점수 = |프리미엘 변화| × 0.5 + min(거래량 스파이크, 10) × 0.03 + |Z-점수| × 0.2
```

### 임계값

| 지표 | 임계값 | 의미 |
|------|--------|------|
| 프리미엄 변화 | ≥ 1.5% | 프리미엄 스파이크 감지 |
| 거래량 스파이크 | ≥ 3.0배 | 거래량 급증 감지 |
| 종합 점수 | 높을수록 | 이상치 정도를 나타냄 |

### 순위 결정 기준

상위 20개 코인은 `composite_score`로 정렬되며, 동일 시간대에서 가장 높은 이상도를 보이는 코인이 먼저 표시됩니다.

## 설정 및 실행

### 필수 요구사항

- Node.js 18 이상
- npm
- Supabase 계정 (무료 Tier 가능)
- Supabase CLI (선택, 로컬 개발용)

### 1단계: 의존성 설치

```bash
npm install
```

### 2단계: Supabase 프로젝트 설정

1. https://supabase.com 에서 새 프로젝트 생성
2. Supabase 대시보드의 **SQL Editor** 이동
3. `supabase/migrations/` 폴더의 마이그레이션 파일들을 순서대로 실행
   - `00001_create_tables.sql` 부터 `00006_rls_policies.sql` 까지 순차 실행

4. Settings > API에서 프로젝트 URL과 anon key 복사

### 3단계: 환경 변수 설정

```bash
cp .env.example .env.local
```

`.env.local` 파일을 편집하여 실제 Supabase 값 입력:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4단계: Edge Function 배포

#### Supabase CLI 사용 (권장)

```bash
# Supabase에 로그인
npx supabase login

# 프로젝트에 연결
npx supabase link --project-ref your-project-ref

# Edge Function 배포
npx supabase functions deploy collect-prices
npx supabase functions deploy cleanup-old-data
```

#### 수동 배포

Supabase 대시보드의 **Edge Functions** 섹션에서 직접 함수 코드를 복사하여 생성할 수 있습니다.

### 5단계: pg_cron 스케줄링 설정

Supabase SQL Editor에서 다음 명령어를 실행합니다.

먼저 필수 확장기능이 활성화되었는지 확인하세요:
- Database > Extensions에서 `pg_cron` 활성화
- Database > Extensions에서 `pg_net` 활성화

그 다음 스케줄 생성:

```sql
-- 1분마다 가격 수집 실행
SELECT cron.schedule(
  'collect-prices-every-minute',
  '* * * * *',
  $$
  SELECT net.http_post(
    url := 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/collect-prices',
    headers := '{"Authorization": "Bearer YOUR_ANON_KEY"}'::jsonb,
    body := '{}'::jsonb
  );
  $$
);

-- 매일 03:00 UTC에 7일 이상 된 데이터 정리
SELECT cron.schedule(
  'cleanup-old-data-daily',
  '0 3 * * *',
  $$
  SELECT net.http_post(
    url := 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/cleanup-old-data',
    headers := '{"Authorization": "Bearer YOUR_ANON_KEY"}'::jsonb,
    body := '{}'::jsonb
  );
  $$
);
```

**중요**: `YOUR_PROJECT_REF`와 `YOUR_ANON_KEY`를 실제 값으로 변경하세요.

### 6단계: 로컬 실행

```bash
npm run dev
```

브라우저에서 http://localhost:3000 접속

### 7단계: Vercel에 배포

#### GitHub 연동 배포 (권장)

1. 프로젝트를 GitHub에 푸시
2. https://vercel.com 에서 프로젝트 임포트
3. 환경 변수 설정:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy 클릭

#### Vercel CLI 배포

```bash
npm i -g vercel
vercel
```

## npm 스크립트

| 명령어 | 설명 |
|--------|------|
| `npm run dev` | 개발 서버 시작 (http://localhost:3000) |
| `npm run build` | 프로덕션 빌드 생성 |
| `npm run start` | 프로덕션 서버 시작 |
| `npm run lint` | ESLint 실행 |

## 아키텍처

```
┌─────────────────────────────────────────────────────┐
│                 Supabase Cloud                      │
│                                                     │
│  pg_cron (1분 주기)                                 │
│       │                                              │
│       └──► Edge Function: collect-prices            │
│              - Upbit API 호출                       │
│              - Binance API 호출                     │
│              - price_snapshots에 저장               │
│              - anomaly_scores 계산                  │
│                   │                                 │
│                   ▼                                 │
│  ┌──────────────────────────────────────────────┐  │
│  │        PostgreSQL Database                    │  │
│  │                                              │  │
│  │  Tables:                                     │  │
│  │  ├─ price_snapshots (가격 스냅샷)            │  │
│  │  ├─ anomaly_scores (이상치 점수)            │  │
│  │  └─ exchange_rates (환율 데이터)            │  │
│  │                                              │  │
│  │  Views:                                      │  │
│  │  ├─ latest_anomalies (최신 이상치)          │  │
│  │  └─ coin_summary (코인 요약)                │  │
│  │                                              │  │
│  │  Functions:                                  │  │
│  │  ├─ calculate_premium() (프리미엘 계산)     │  │
│  │  ├─ compute_anomaly_scores() (이상치 계산)│  │
│  │  └─ cleanup_old_data() (데이터 정리)       │  │
│  └──────────────────┬───────────────────────────┘  │
│                     │                               │
│                     │ Realtime Subscriptions        │
│                     └──────────┬────────────────────┘
│                                │
├────────────────────────────────┼────────────────────┤
│                                │                    │
│  Edge Function: cleanup-old-data                    │
│  (매일 03:00 UTC)                                  │
│  - 7일 이상 된 데이터 삭제                         │
│
└────────────────────────────────────────────────────┘

         ┌─────────────────────────────────┐
         │      Frontend (Vercel)          │
         │                                 │
         │  Next.js 16 App Router          │
         │  ├─ Dashboard (/)               │
         │  ├─ Coin Detail (/coin/[...])  │
         │  └─ Components (React 19)       │
         │                                 │
         │  Realtime Updates:              │
         │  └─ useRealtimeAnomalies Hook   │
         │                                 │
         │  Charts:                        │
         │  ├─ Premium Chart               │
         │  ├─ Price Comparison Chart      │
         │  └─ Volume Chart (Recharts)     │
         └─────────────────────────────────┘
```

## 주요 기능 상세

### 대시보드 (/)

상위 20개 이상치 코인을 표로 표시합니다.

**표시 정보:**
- 코인 심볼
- 현재 프리미엠 (%)
- 1시간 프리미엘 변화
- 종합 이상치 점수
- 순위
- 마지막 업데이트 시간

**실시간 업데이트:**
Supabase Realtime 구독을 통해 매 1분마다 자동으로 갱신됩니다.

### 코인 상세 페이지 (/coin/[symbol])

특정 코인의 상세 정보와 차트를 제공합니다.

**제공 차트:**
1. **프리미엘 차트**: 시계열 프리미엘 변화 추이
2. **가격 비교 차트**: 업비트 KRW 가격 vs 바이낸스 USDT 상당 가격
3. **거래량 차트**: 업비트 vs 바이낸스 거래량 비교

**시간 범위 선택:**
- 1시간 (1h)
- 6시간 (6h)
- 24시간 (24h)
- 7일 (7d)

### 요약 카드

각 페이지에서 제공되는 시장 개요:
- 현재 업비트 가격 (KRW)
- 현재 바이낸스 가격 (USDT)
- USDT/KRW 환율
- 현재 프리미엘 (%)
- 프리미엘 상태 (심각 상승/상승/정상/하락/심각 하락)

## 상수 및 임계값

`src/lib/constants.ts`에서 설정:

```typescript
// 상위 표시 개수
TOP_N_ANOMALIES = 20

// 새로고침 주기
REFRESH_INTERVAL_MS = 60_000 (1분)

// 프리미엘 임계값 (%)
PREMIUM_THRESHOLDS = {
  HIGH_POSITIVE: 5      // 심각 상승
  MEDIUM_POSITIVE: 2    // 상승
  LOW_POSITIVE: 0       // 정상(양수)
  LOW_NEGATIVE: -2      // 하락
  HIGH_NEGATIVE: -5     // 심각 하락
}

// 이상치 감지 임계값
ANOMALY_THRESHOLDS = {
  PREMIUM_CHANGE: 1.5   // 프리미엘 변화 %
  VOLUME_SPIKE: 3.0     // 거래량 스파이크 배수
}

// 시간 범위
TIME_RANGES = {
  '1h': 60        // 60분
  '6h': 360       // 360분
  '24h': 1440     // 1440분
  '7d': 10080     // 10080분
}
```

## 데이터 보관 정책

- **Price snapshots**: 7일
- **Anomaly scores**: 7일
- **Exchange rates**: 7일
- **자동 정리**: 매일 03:00 UTC에 7일 이상 된 데이터 삭제

## 성능 최적화

### 데이터베이스
- 시계열 쿼리 최적화를 위한 복합 인덱스
- `collected_at` 시간 범위 쿼리용 인덱스
- `symbol` 및 순위 조회용 인덱스

### Frontend
- Next.js App Router의 Server Components로 초기 로딩 최적화
- Incremental Static Revalidation (ISR) - 60초 주기 재검증
- Supabase Realtime 구독을 통한 실시간 업데이트
- React 19의 스트리밍 렌더링

### 배포
- Vercel의 엣지 네트워크로 글로벌 배포 최적화
- Supabase의 CDN 캐싱

## 환경 변수

### 필수 변수

```env
NEXT_PUBLIC_SUPABASE_URL       # Supabase 프로젝트 URL
NEXT_PUBLIC_SUPABASE_ANON_KEY  # Supabase anon 키
```

### 선택 변수

```env
NEXT_PUBLIC_LOG_LEVEL          # 로그 레벨 (development/production)
```

## 문제 해결

### pg_cron이 동작하지 않을 때

1. Supabase 대시보드의 Extensions에서 `pg_cron` 활성화 확인
2. SQL Editor에서 `SELECT cron.schedule('test', '* * * * *', 'SELECT 1');` 실행 가능 확인

### Edge Function이 실행되지 않을 때

1. 함수 URL이 정확한지 확인
2. Authorization 헤더의 anon key가 올바른지 확인
3. Edge Function 로그를 Supabase 대시보드에서 확인

### 데이터가 수집되지 않을 때

1. Upbit, Binance API가 접근 가능한지 확인
2. Edge Function 로그에서 오류 확인
3. 환율 데이터 수집이 정상인지 확인

## 개발 팁

### 로컬 Supabase 개발

```bash
# Supabase CLI 설치 (필요시)
npm install -g supabase

# 로컬 Supabase 시작
supabase start

# 로컬 마이그레이션 적용
supabase migration up

# 로컬 개발
npm run dev
```

### 실시간 구독 테스트

Supabase 대시보드의 **Realtime Inspector**를 사용하여 실시간 업데이트 확인 가능합니다.

### SQL 쿼리 테스트

Supabase 대시보드의 **SQL Editor**에서 쿼리 테스트 가능:

```sql
-- 최신 이상치 조회
SELECT * FROM latest_anomalies LIMIT 20;

-- 특정 코인의 시계열 데이터
SELECT * FROM price_snapshots
WHERE symbol = 'BTC'
AND collected_at > NOW() - INTERVAL '1 hour'
ORDER BY collected_at DESC;

-- 환율 조회
SELECT * FROM exchange_rates
ORDER BY fetched_at DESC LIMIT 1;
```

## 기여하기

KimchiPulse는 한국의 암호화폐 커뮤니티를 위한 오픈소스 프로젝트입니다.

개선 사항이나 버그 보고는 언제든지 환영합니다!

## 라이선스

MIT

---

## 추가 자료

- [Supabase 공식 문서](https://supabase.com/docs)
- [Next.js 공식 문서](https://nextjs.org/docs)
- [Recharts 문서](https://recharts.org/)
- [Tailwind CSS 문서](https://tailwindcss.com/docs)

---

**마지막 업데이트**: 2026년 1월

**유지보수자**: Jung Do Lee

---

## 자주 묻는 질문 (FAQ)

### Q: 김치프리미엘이란 무엇인가요?

**A**: 김치프리미엘(Kimchi Premium)은 한국의 암호화폐 거래소(업비트)에서 거래되는 가격이 해외 거래소(바이낸스)의 가격보다 높은 현상입니다. 원화의 해외 송금 제한 등의 이유로 발생합니다.

```
김치프리미엘(%) = ((업비트_KRW / (바이낸스_USDT × USDT_KRW)) - 1) × 100
```

### Q: 왜 1분마다 업데이트되나요?

**A**: 1분 주기는 빠른 반응성과 시스템 부하의 균형을 맞춘 설정입니다. Supabase Edge Functions와 pg_cron으로 안정적인 수집을 보장합니다.

### Q: 7일 후 데이터가 삭제되나요?

**A**: 네, 저장소 비용 절감과 시스템 성능을 위해 7일 이상 된 데이터는 자동 삭제됩니다. 장기 분석이 필요하면 외부 저장소로 내보내세요.

### Q: Supabase 무료 Tier에서 충분한가요?

**A**: 네, KimchiPulse는 Supabase 무료 Tier에서 충분히 동작합니다.
- 데이터 저장소: 500MB (매월 7일마다 정리되므로 충분)
- Edge Functions: 매월 백만 호출 포함 (1분마다 = 약 43만 회/월)
- Realtime: 200개 concurrent 연결 지원

다만 트래픽 증가 시 유료 Tier로 업그레이드하시기 바랍니다.

### Q: 프리미엘 데이터를 CSV로 내보낼 수 있나요?

**A**: Supabase SQL Editor에서 쿼리 결과를 내보낼 수 있습니다:

```sql
SELECT * FROM price_snapshots
WHERE collected_at > NOW() - INTERVAL '7 days'
ORDER BY collected_at DESC;
```

결과 우측의 다운로드 버튼으로 CSV 내보내기 가능합니다.

### Q: 모바일에서 접속 가능한가요?

**A**: 네, Vercel에 배포된 Nextjs 앱은 모바일 반응형으로 설계되었습니다. 모바일 브라우저에서 동일하게 접속 가능합니다.

### Q: Edge Function의 API 호출 한도가 있나요?

**A**: Upbit과 Binance API의 공식 요청 한도:
- Upbit: 초당 30회
- Binance: 초당 1200회

KimchiPulse는 1분마다 1번 호출하므로 한도를 초과하지 않습니다.
