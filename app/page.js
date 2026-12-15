'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function HomePage() {
  const [showRules, setShowRules] = useState(false);

  // Inchide fereastra de reguli cand apesi tasta Escape
  useEffect(() => {
    if (!showRules) return;

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setShowRules(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showRules]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#5c0f1b] via-[#121124] to-[#102a66] text-white flex items-center justify-center p-6 sm:p-12 relative overflow-hidden">
      {/* Textura discreta de puncte peste degrade */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />

      {/* Accente moi de lumina rosu stanga - albastru dreapta */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-[34rem] w-[34rem] rounded-full bg-red-700/25 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-[34rem] w-[34rem] rounded-full bg-blue-700/30 blur-[130px]" />

      {/* Layout larg pe 2 coloane */}
      <div className="relative z-10 w-full max-w-7xl grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* STANGA: Emblema + Numele jocului + Mesaj + Buton Reguli */}
        <section className="md:col-span-7 flex flex-col items-center md:items-start text-center md:text-left">
          {/* Emblema Yin-Yang + Titlu */}
          <div className="flex flex-col sm:flex-row items-center gap-6 lg:gap-7 mb-8">
            <div className="p-3 rounded-full bg-slate-950/70 border border-white/10 shadow-xl shrink-0 backdrop-blur-md">
              <svg
                viewBox="0 0 100 100"
                className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 transition-transform duration-700 ease-in-out hover:rotate-180 cursor-pointer"
                aria-label="RedBlue Emblem"
              >
                <circle cx="50" cy="50" r="48" fill="#991b1b" />
                <path
                  d="M 50 2 A 48 48 0 0 1 50 98 A 24 24 0 0 1 50 50 A 24 24 0 0 0 50 2 Z"
                  fill="#1e3a8a"
                />
                <circle cx="50" cy="26" r="7" fill="#1e3a8a" />
                <circle cx="50" cy="74" r="7" fill="#991b1b" />
                <circle
                  cx="50"
                  cy="50"
                  r="48"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="3"
                />
              </svg>
            </div>

            <h1 className="text-6xl sm:text-7xl lg:text-8xl font-black tracking-tight select-none leading-none">
              <span className="text-blue-400 drop-shadow-[0_0_24px_rgba(59,130,246,0.35)]">
                RED
              </span>
              <span className="text-red-500 drop-shadow-[0_0_24px_rgba(239,68,68,0.35)]">
                BLUE
              </span>
            </h1>
          </div>

          {/* Badge strategie */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-slate-950/60 border border-white/10 backdrop-blur-md text-xs sm:text-sm uppercase tracking-[0.22em] text-slate-200 mb-5">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            <span>Strategy Game • 2 Players</span>
            <span className="h-2 w-2 rounded-full bg-blue-500" />
          </div>

          {/* Mesaj */}
          <p className="text-slate-200/90 text-xl sm:text-2xl leading-relaxed max-w-xl mb-8">
            Two colors. Ten rounds. Every choice counts.
          </p>

          {/* Buton pentru regulile jocului */}
          <button
            type="button"
            onClick={() => setShowRules(true)}
            className="group inline-flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-slate-950/65 hover:bg-slate-900/85 backdrop-blur-xl border border-white/15 hover:border-white/30 shadow-lg transition-all cursor-pointer active:translate-y-0.5"
          >
            <span className="flex items-center justify-center h-7 w-7 rounded-lg bg-gradient-to-br from-[#991b1b] to-[#1e3a8a] text-xs font-mono font-bold text-white shadow-inner">
              ?
            </span>
            <span className="text-base font-semibold text-slate-100">
              Game rules
            </span>
            <span className="text-xs font-mono text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition-all">
              How to play →
            </span>
          </button>
        </section>

        {/* DREAPTA: Card cu butoanele principale */}
        <section className="md:col-span-5 w-full">
          <div className="rounded-3xl bg-slate-950/65 backdrop-blur-xl border border-white/10 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.85)] overflow-hidden">
            {/* Linie fina de accent sus */}
            <div className="h-1.5 w-full bg-gradient-to-r from-[#991b1b] via-slate-600 to-[#1e3a8a]" />

            <div className="p-8 sm:p-10 flex flex-col gap-5">
              <Link
                href="/create"
                className="group flex items-center justify-between w-full py-6 px-7 rounded-2xl bg-gradient-to-r from-[#881616] to-[#b91c1c] hover:from-[#991b1b] hover:to-[#dc2626] border border-red-500/30 border-b-4 border-b-red-950 active:border-b-2 active:translate-y-0.5 transition-all font-bold text-xl shadow-lg shadow-red-950/50"
              >
                <span>Start new game</span>
                <span className="text-sm font-mono px-3 py-1.5 rounded-lg bg-black/25 text-red-100 group-hover:translate-x-1 transition-transform">
                  Host →
                </span>
              </Link>

              <Link
                href="/join"
                className="group flex items-center justify-between w-full py-6 px-7 rounded-2xl bg-gradient-to-r from-[#172e6e] to-[#1d4ed8] hover:from-[#1e3a8a] hover:to-[#2563eb] border border-blue-400/30 border-b-4 border-b-blue-950 active:border-b-2 active:translate-y-0.5 transition-all font-bold text-xl shadow-lg shadow-blue-950/50"
              >
                <span>Join game</span>
                <span className="text-sm font-mono px-3 py-1.5 rounded-lg bg-black/25 text-blue-100 group-hover:translate-x-1 transition-transform">
                  Code →
                </span>
              </Link>

              <Link
                href="/games"
                className="group flex items-center justify-between w-full py-5 px-7 rounded-2xl bg-slate-900/80 hover:bg-slate-800/90 border border-white/10 hover:border-white/20 transition-all font-semibold text-xl text-slate-100"
              >
                <span>Browse games</span>
                <span className="text-sm font-mono text-slate-400 group-hover:text-white group-hover:translate-x-1 transition-all">
                  List →
                </span>
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Ecran full-screen cu regulile jocului */}
      {showRules && (
        <div className="fixed inset-0 z-50 bg-gradient-to-br from-[#5c0f1b] via-[#121124] to-[#102a66] flex flex-col p-3 sm:p-5 overflow-hidden">
          {/* Textura discreta de puncte peste degrade */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)',
              backgroundSize: '26px 26px',
            }}
          />

          {/* Accente moi de lumina */}
          <div className="pointer-events-none absolute -top-24 -left-24 h-[34rem] w-[34rem] rounded-full bg-red-700/25 blur-[130px]" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-[34rem] w-[34rem] rounded-full bg-blue-700/30 blur-[130px]" />

          {/* Panou pe tot ecranul */}
          <div className="relative z-10 w-full flex-1 min-h-0 flex flex-col rounded-3xl bg-slate-950/65 backdrop-blur-xl border border-white/10 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.85)] overflow-hidden">
            {/* Linie fina de accent sus */}
            <div className="h-1.5 w-full shrink-0 bg-gradient-to-r from-[#991b1b] via-slate-600 to-[#1e3a8a]" />

            <div className="flex-1 min-h-0 flex flex-col px-5 py-4 sm:px-8 sm:py-6">
              {/* Header compact */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10 shrink-0">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setShowRules(false)}
                    className="group inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-white/10 text-xs sm:text-sm text-slate-300 hover:text-white transition cursor-pointer"
                  >
                    <svg
                      viewBox="0 0 100 100"
                      className="w-7 h-7 transition-transform duration-500 group-hover:rotate-180"
                      aria-hidden="true"
                    >
                      <circle cx="50" cy="50" r="48" fill="#991b1b" />
                      <path
                        d="M 50 2 A 48 48 0 0 1 50 98 A 24 24 0 0 1 50 50 A 24 24 0 0 0 50 2 Z"
                        fill="#1e3a8a"
                      />
                      <circle cx="50" cy="26" r="7" fill="#1e3a8a" />
                      <circle cx="50" cy="74" r="7" fill="#991b1b" />
                      <circle
                        cx="50"
                        cy="50"
                        r="48"
                        fill="none"
                        stroke="#0f172a"
                        strokeWidth="3"
                      />
                    </svg>
                    <span className="font-medium">← Menu</span>
                  </button>

                  <div>
                    <p className="text-[10px] uppercase tracking-[0.22em] text-slate-400">
                      How to play
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight text-white">
                      Game rules
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowRules(false)}
                  aria-label="Close rules"
                  className="h-10 w-10 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-slate-400 hover:text-white transition cursor-pointer flex items-center justify-center text-sm"
                >
                  ✕
                </button>
              </div>

              {/* Continut principal pe 2 coloane centrate */}
              <div className="flex-1 min-h-0 overflow-y-auto flex items-center justify-center py-6">
                <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  {/* STANGA: Explicatia + Reguli speciale + Buton */}
                  <section className="lg:col-span-5 space-y-6 text-left">
                    <div className="space-y-3">
                      <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-900/80 border border-white/10 text-xs uppercase tracking-[0.2em] text-slate-300">
                        <span className="h-2 w-2 rounded-full bg-blue-400" />
                        <span>10 Rounds • Simultaneous pick</span>
                        <span className="h-2 w-2 rounded-full bg-red-500" />
                      </div>

                      <h3 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
                        Pick{' '}
                        <span className="text-blue-400 drop-shadow-[0_0_16px_rgba(59,130,246,0.3)]">
                          RED
                        </span>{' '}
                        or{' '}
                        <span className="text-red-500 drop-shadow-[0_0_16px_rgba(239,68,68,0.3)]">
                          BLUE
                        </span>
                      </h3>

                      <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                        Each match lasts{' '}
                        <span className="text-white font-semibold">10 rounds</span>. In every round, both players secretly choose either{' '}
                        <span className="text-blue-400 font-bold">RED</span> or{' '}
                        <span className="text-red-500 font-bold">BLUE</span>, then choices are revealed at the same time.
                      </p>
                    </div>

                    {/* Reguli speciale */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
                      <div className="rounded-2xl bg-amber-950/25 border border-amber-500/30 p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">
                          Rounds 9 &amp; 10 • 2× Points
                        </p>
                        <p className="text-sm text-slate-300 leading-relaxed">
                          All points won or lost in the final two rounds are doubled.
                        </p>
                      </div>

                      <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-blue-400 mb-1">
                          Win condition
                        </p>
                        <p className="text-sm text-slate-300 leading-relaxed">
                          Finish with a positive score ({'>'} 0) to win. Both players can win or lose!
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowRules(false)}
                      className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#881616] via-slate-800 to-[#1d4ed8] hover:brightness-110 border border-white/15 border-b-4 border-b-slate-950 active:border-b-2 active:translate-y-0.5 text-base font-bold text-white transition-all shadow-lg cursor-pointer"
                    >
                      Got it, let&apos;s play
                    </button>
                  </section>

                  {/* DREAPTA: Tabelul de punctaje */}
                  <section className="lg:col-span-7 w-full">
                    <div className="rounded-3xl overflow-hidden border border-white/15 bg-slate-900/70 backdrop-blur-md shadow-2xl">
                      <div className="px-6 py-4 bg-slate-900/90 border-b border-white/10 flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-slate-300">
                          Scoring matrix
                        </span>
                        <span className="text-xs font-mono text-slate-400">
                          BASE POINTS / ROUND
                        </span>
                      </div>

                      <div className="grid grid-cols-3 px-6 py-3.5 bg-slate-950/60 text-slate-400 font-semibold border-b border-white/10 text-xs uppercase tracking-wider">
                        <span>P1 / P2 Choice</span>
                        <span className="text-center">P1 Points</span>
                        <span className="text-right">P2 Points</span>
                      </div>

                      <div className="divide-y divide-white/10 font-mono text-base sm:text-lg">
                        <div className="grid grid-cols-3 px-6 py-5 items-center hover:bg-white/[0.03] transition">
                          <span className="font-bold tracking-wide">
                            <b className="text-blue-400">RED</b>{' '}
                            <span className="text-slate-500">/</span>{' '}
                            <b className="text-blue-400">RED</b>
                          </span>
                          <span className="text-center font-black text-green-400">
                            +3
                          </span>
                          <span className="text-right font-black text-green-400">
                            +3
                          </span>
                        </div>

                        <div className="grid grid-cols-3 px-6 py-5 items-center hover:bg-white/[0.03] transition">
                          <span className="font-bold tracking-wide">
                            <b className="text-blue-400">RED</b>{' '}
                            <span className="text-slate-500">/</span>{' '}
                            <b className="text-red-500">BLUE</b>
                          </span>
                          <span className="text-center font-black text-red-400">
                            -6
                          </span>
                          <span className="text-right font-black text-green-400">
                            +6
                          </span>
                        </div>

                        <div className="grid grid-cols-3 px-6 py-5 items-center hover:bg-white/[0.03] transition">
                          <span className="font-bold tracking-wide">
                            <b className="text-red-500">BLUE</b>{' '}
                            <span className="text-slate-500">/</span>{' '}
                            <b className="text-blue-400">RED</b>
                          </span>
                          <span className="text-center font-black text-green-400">
                            +6
                          </span>
                          <span className="text-right font-black text-red-400">
                            -6
                          </span>
                        </div>

                        <div className="grid grid-cols-3 px-6 py-5 items-center hover:bg-white/[0.03] transition">
                          <span className="font-bold tracking-wide">
                            <b className="text-red-500">BLUE</b>{' '}
                            <span className="text-slate-500">/</span>{' '}
                            <b className="text-red-500">BLUE</b>
                          </span>
                          <span className="text-center font-black text-red-400">
                            -3
                          </span>
                          <span className="text-right font-black text-red-400">
                            -3
                          </span>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}