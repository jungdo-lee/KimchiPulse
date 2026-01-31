'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-dark-border glass-effect">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo and Brand */}
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-premium-positive-500 to-premium-negative-500 shadow-lg transition-transform group-hover:scale-105">
                <span className="text-xl font-bold text-white">김</span>
              </div>
              <div className="flex flex-col">
                <h1 className="text-xl font-bold leading-none tracking-tight text-white">
                  KimchiPulse
                </h1>
                <span className="text-xs text-gray-400">김치 프리미엄 모니터</span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              <Link
                href="/"
                className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
              >
                대시보드
              </Link>
            </nav>
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-4">
            {/* Exchange Rate */}
            <div className="hidden sm:flex items-center gap-2 rounded-lg bg-dark-elevated px-3 py-1.5">
              <span className="text-xs text-gray-400">USDT/KRW</span>
              <span className="text-sm font-semibold tabular-nums text-white">
                ₩1,350
              </span>
            </div>

            {/* Connection Status */}
            <div className="hidden sm:flex items-center gap-2 rounded-lg bg-dark-elevated px-3 py-1.5">
              <div className="relative">
                <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                <div className="absolute inset-0 h-2 w-2 animate-ping rounded-full bg-emerald-500"></div>
              </div>
              <span className="text-xs text-gray-400">실시간 연결</span>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden inline-flex items-center justify-center rounded-lg p-2 text-gray-400 hover:bg-dark-elevated hover:text-white focus:outline-none focus:ring-2 focus:ring-premium-positive-500"
              aria-expanded={isMenuOpen}
            >
              <span className="sr-only">메뉴 열기</span>
              {isMenuOpen ? (
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              ) : (
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-dark-border py-4 space-y-3">
            <Link
              href="/"
              className="block rounded-lg px-3 py-2 text-base font-medium text-gray-300 hover:bg-dark-elevated hover:text-white transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              대시보드
            </Link>
            <div className="flex items-center justify-between rounded-lg bg-dark-elevated px-3 py-2">
              <span className="text-sm text-gray-400">USDT/KRW</span>
              <span className="text-sm font-semibold tabular-nums text-white">
                ₩1,350
              </span>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-dark-elevated px-3 py-2">
              <div className="relative">
                <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                <div className="absolute inset-0 h-2 w-2 animate-ping rounded-full bg-emerald-500"></div>
              </div>
              <span className="text-sm text-gray-400">실시간 연결</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
