'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

function JoinGameContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const codeFromUrl = searchParams.get('code') || '';

  const [code, setCode] = useState(codeFromUrl);
  const [player2Name, setPlayer2Name] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Sincronizeaza codul daca pagina e deschisa direct cu ?code=...
  useEffect(() => {
    if (codeFromUrl) {
      setCode(codeFromUrl);
    }
  }, [codeFromUrl]);

  const cleanCode = code.replace(/\s+/g, '').toUpperCase().slice(0, 9);

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedName = player2Name.trim();

    if (cleanCode.length !== 9) {
      setError('Room code must be exactly 9 characters.');
      return;
    }

    if (!trimmedName) {
      setError('Please enter your name to join the game.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/games/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: cleanCode,
          player2Name: trimmedName,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || 'Could not join the game.');
        return;
      }

      sessionStorage.setItem(`redblue_role_${data.game.guid}`, 'player2');
      router.push(`/game/${data.game.guid}`);
    } catch (err) {
      setError('Could not connect to the server. Make sure the backend is running on port 5000.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen lg:h-screen bg-gradient-to-br from-[#5c0f1b] via-[#121124] to-[#102a66] text-white flex flex-col p-3 sm:p-5 relative overflow-hidden">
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
        {/* Linie de accent dominanta pe albastru pentru Challenger */}
        <div className="h-1.5 w-full shrink-0 bg-gradient-to-r from-[#991b1b] via-[#1e3a8a] to-[#3b82f6]" />

        <div className="flex-1 min-h-0 flex flex-col px-5 py-4 sm:px-8 sm:py-6">
          {/* Header compact */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10 shrink-0">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="group inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-white/10 text-xs sm:text-sm text-slate-300 hover:text-white transition"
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
                  <circle cx="50" cy="50" r="48" fill="none" stroke="#0f172a" strokeWidth="3" />
                </svg>
                <span className="font-medium">← Menu</span>
              </Link>

              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-blue-400">
                  Challenger Entry
                </p>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                  Join game
                </h1>
              </div>
            </div>

            <Link
              href="/create"
              className="px-4 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/10 hover:border-red-400/40 text-xs font-semibold text-slate-200 transition"
            >
              Want to host? <span className="text-red-400 ml-1">Start new game →</span>
            </Link>
          </div>

          {/* Continut principal pe 2 coloane centrate */}
          <div className="flex-1 min-h-0 flex items-center justify-center py-6">
            <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* STANGA: Intro + previzualizare live pe 9 sloturi */}
              <section className="lg:col-span-6 space-y-6 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/60 border border-blue-500/30 text-xs uppercase tracking-[0.2em] text-blue-300">
                  <span className="h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
                  <span>Player 2 • Blue Side</span>
                </div>

                <div className="space-y-3">
                  <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                    Step into the{' '}
                    <span className="text-blue-400">arena</span>
                  </h2>
                  <p className="text-slate-300/90 text-sm sm:text-base leading-relaxed max-w-md mx-auto lg:mx-0">
                    Enter the 9-character code shared by Player 1 to lock in your spot and begin Round 1 immediately.
                  </p>
                </div>

                {/* Sloturi live care se umplu pe masura ce scrii codul */}
                <div className="max-w-md mx-auto lg:mx-0 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-slate-400">
                    <span>Room code preview</span>
                    <span
                      className={`font-mono font-semibold ${
                        cleanCode.length === 9 ? 'text-green-400' : 'text-slate-400'
                      }`}
                    >
                      {cleanCode.length} / 9
                    </span>
                  </div>

                  <div className="grid grid-cols-9 gap-1.5 sm:gap-2">
                    {Array.from({ length: 9 }).map((_, idx) => {
                      const char = cleanCode[idx] || '';
                      return (
                        <div
                          key={idx}
                          className={`h-11 sm:h-12 rounded-xl flex items-center justify-center font-mono font-bold text-base sm:text-lg border transition-all ${
                            char
                              ? 'bg-blue-950/70 border-blue-400/60 text-white shadow-[0_0_15px_rgba(59,130,246,0.2)]'
                              : 'bg-slate-900/60 border-white/10 text-slate-600'
                          }`}
                        >
                          {char || '•'}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-1">
                  <Link
                    href="/games"
                    className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition"
                  >
                    <span>Looking for an open lobby?</span>
                    <span className="text-blue-400 underline underline-offset-4">
                      Browse games →
                    </span>
                  </Link>
                </div>
              </section>

              {/* DREAPTA: Formularul de Join */}
              <section className="lg:col-span-6 w-full max-w-md mx-auto lg:max-w-none">
                <div className="rounded-3xl bg-slate-900/70 backdrop-blur-md border border-blue-500/25 shadow-2xl overflow-hidden">
                  <div className="px-6 py-4 bg-blue-950/30 border-b border-white/10 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">
                      Join Session
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      9-CHAR CODE
                    </span>
                  </div>

                  <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label
                          htmlFor="roomCode"
                          className="text-xs font-semibold uppercase tracking-wider text-slate-300"
                        >
                          Room code
                        </label>
                        <span className="text-[11px] font-mono text-slate-500">
                          {cleanCode.length}/9
                        </span>
                      </div>

                      <input
                        id="roomCode"
                        type="text"
                        maxLength={9}
                        autoFocus={!codeFromUrl}
                        value={cleanCode}
                        onChange={(e) => {
                          setCode(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="ABC123XYZ"
                        className="w-full px-4 py-3.5 rounded-2xl bg-slate-950/80 border border-white/15 font-mono text-lg font-bold tracking-[0.25em] uppercase text-white placeholder-slate-600 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label
                          htmlFor="player2Name"
                          className="text-xs font-semibold uppercase tracking-wider text-slate-300"
                        >
                          Your nickname
                        </label>
                        <span className="text-[11px] font-mono text-slate-500">
                          {player2Name.trim().length}/24
                        </span>
                      </div>

                      <input
                        id="player2Name"
                        type="text"
                        maxLength={24}
                        autoFocus={Boolean(codeFromUrl)}
                        value={player2Name}
                        onChange={(e) => {
                          setPlayer2Name(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="e.g. Ioan"
                        className="w-full px-4 py-3.5 rounded-2xl bg-slate-950/80 border border-white/15 text-base font-medium text-white placeholder-slate-500 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition"
                      />
                    </div>

                    {error && (
                      <p className="text-xs sm:text-sm text-red-300 bg-red-950/60 border border-red-800/80 rounded-xl px-4 py-3">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={loading || cleanCode.length !== 9 || !player2Name.trim()}
                      className="group flex items-center justify-between w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#172e6e] to-[#1d4ed8] hover:from-[#1e3a8a] hover:to-[#2563eb] disabled:opacity-50 disabled:cursor-not-allowed border border-blue-400/30 border-b-4 border-b-blue-950 active:border-b-2 active:translate-y-0.5 transition-all font-bold text-lg shadow-lg shadow-blue-950/50 cursor-pointer"
                    >
                      <span>{loading ? 'Joining room...' : 'Join match'}</span>
                      <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-black/25 text-blue-100 group-hover:translate-x-1 transition-transform">
                        Code →
                      </span>
                    </button>
                  </form>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function JoinGamePage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#07090f] text-white flex items-center justify-center">
          <p className="text-slate-400 animate-pulse text-sm">Loading join page...</p>
        </main>
      }
    >
      <JoinGameContent />
    </Suspense>
  );
}