'use client';

import { useEffect } from 'react';
import { Card } from '@/components/ui/Card';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="max-w-md">
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-premium-positive-500/20">
            <svg
              className="h-8 w-8 text-premium-positive-500"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
              />
            </svg>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white">문제가 발생했습니다</h2>
            <p className="text-sm text-gray-400">
              데이터를 불러오는 중 오류가 발생했습니다.
            </p>
            {error.message && (
              <p className="text-xs text-gray-500 font-mono bg-dark-elevated rounded px-3 py-2 mt-2">
                {error.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2 pt-4">
            <button
              onClick={() => reset()}
              className="w-full rounded-lg bg-premium-positive-500 px-4 py-2 text-sm font-semibold text-white hover:bg-premium-positive-600 focus:outline-none focus:ring-2 focus:ring-premium-positive-500 focus:ring-offset-2 focus:ring-offset-dark-bg transition-colors"
            >
              다시 시도
            </button>
            <button
              onClick={() => window.location.href = '/'}
              className="w-full rounded-lg bg-dark-elevated px-4 py-2 text-sm font-medium text-gray-300 hover:bg-dark-hover hover:text-white focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 focus:ring-offset-dark-bg transition-colors"
            >
              홈으로 돌아가기
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
