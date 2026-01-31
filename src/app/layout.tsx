import type { Metadata } from "next";
import "./globals.css";
import { SupabaseProvider } from "@/providers/SupabaseProvider";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "KimchiPulse - 김프 급변 코인 탐지",
  description: "실시간 김치 프리미엄 모니터링 대시보드. Upbit과 Binance의 코인 가격을 비교하여 급등/급락하는 코인을 탐지합니다.",
  keywords: ["김치 프리미엄", "업비트", "바이낸스", "코인", "암호화폐", "거래", "모니터링"],
  authors: [{ name: "KimchiPulse Team" }],
  openGraph: {
    title: "KimchiPulse - 김프 급변 코인 탐지",
    description: "실시간 김치 프리미엄 모니터링 대시보드",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="dark">
      <body className="min-h-screen bg-dark-bg text-foreground antialiased">
        <SupabaseProvider>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
              {children}
            </main>
            <Footer />
          </div>
        </SupabaseProvider>
      </body>
    </html>
  );
}
