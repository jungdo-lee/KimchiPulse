export default function Footer() {
  return (
    <footer className="border-t border-dark-border py-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-gray-500">
            KimchiPulse - 김치 프리미엄 실시간 모니터링
          </p>
          <p className="text-xs text-gray-600">
            투자 참고용이며, 투자 결정에 대한 책임은 본인에게 있습니다.
          </p>
        </div>
      </div>
    </footer>
  );
}
