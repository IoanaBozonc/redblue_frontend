'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function CreateGamePage() {
  //throw new Error('Test eroare RedBlue'); testam pagina start new 
  //game sa vedem cum aratsa cand e eroare
  const router = useRouter();
  const [player1Name, setPlayer1Name] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedName = player1Name.trim();

    if (!trimmedName) {
      setError('Please enter your name to host a game.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ player1Name: trimmedName }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Could not create the game.');
        return;
      }

      sessionStorage.setItem(`redblue_role_${data.guid}`, 'player1');
      router.push(`/game/${data.guid}`);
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
      <div className="pointer-events-none absolute -top-24 -left-24 h-[34rem] w-[34rem] rounded-full bg-red-700/30 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-[34rem] w-[34rem] rounded-full bg-blue-700/25 blur-[130px]" />

      {/* Panou pe tot ecranul */}
      <div className="relative z-10 w-full flex-1 min-h-0 flex flex-col rounded-3xl bg-slate-950/65 backdrop-blur-xl border border-white/10 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Linie de accent dominanta pe rosu pentru Host */}
        <div className="h-1.5 w-full shrink-0 bg-gradient-to-r from-[#dc2626] via-[#991b1b] to-[#1e3a8a]" />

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
                <p className="text-[10px] uppercase tracking-[0.22em] text-red-400">
                  Host Lobby
                </p>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                  Start new game
                </h1>
              </div>
            </div>

            <Link
              href="/join"
              className="px-4 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/10 hover:border-blue-400/40 text-xs font-semibold text-slate-200 transition"
            >
              Have a code? <span className="text-blue-400 ml-1">Join game →</span>
            </Link>
          </div>

          {/* Continut principal pe 2 coloane centrate */}
          <div className="flex-1 min-h-0 flex items-center justify-center py-6">
            <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* STANGA: Detalii despre creare */}
              <section className="lg:col-span-6 space-y-6 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-950/60 border border-red-500/30 text-xs uppercase tracking-[0.2em] text-red-300">
                  <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                  <span>Player 1 • Red Side</span>
                </div>

                <div className="space-y-3">
                  <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                    Create a private{' '}
                    <span className="text-red-400">match room</span>
                  </h2>
                  <p className="text-slate-300/90 text-sm sm:text-base leading-relaxed max-w-md mx-auto lg:mx-0">
                    Generate an instant room code and challenge your friend to 10 rounds of pure strategy.
                  </p>
                </div>

                {/* 3 mini-carduri explicative */}
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3 max-w-md mx-auto lg:mx-0 text-left">
                  <div className="flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-slate-900/55 border border-white/10">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-red-950/80 text-red-400 border border-red-500/20">
                      01
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">Unique 9-char code</p>
                      <p className="text-xs text-slate-400">Copy &amp; send it in one click</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-slate-900/55 border border-white/10">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-red-950/80 text-red-400 border border-red-500/20">
                      02
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">10-minute window</p>
                      <p className="text-xs text-slate-400">Code stays active until Player 2 joins</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-slate-900/55 border border-white/10">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-red-950/80 text-red-400 border border-red-500/20">
                      03
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">Auto-start lobby</p>
                      <p className="text-xs text-slate-400">Game begins as soon as both connect</p>
                    </div>
                  </div>
                </div>
              </section>

              {/* DREAPTA: Formularul de creare */}
              <section className="lg:col-span-6 w-full max-w-md mx-auto lg:max-w-none">
                <div className="rounded-3xl bg-slate-900/70 backdrop-blur-md border border-red-500/25 shadow-2xl overflow-hidden">
                  <div className="px-6 py-4 bg-red-950/30 border-b border-white/10 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-red-300">
                      Host Setup
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      10 ROUNDS
                    </span>
                  </div>

                  <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label
                          htmlFor="player1Name"
                          className="text-xs font-semibold uppercase tracking-wider text-slate-300"
                        >
                          Your nickname
                        </label>
                        <span className="text-[11px] font-mono text-slate-500">
                          {player1Name.trim().length}/24
                        </span>
                      </div>

                      <input
                        id="player1Name"
                        type="text"
                        maxLength={24}
                        autoFocus
                        value={player1Name}
                        onChange={(e) => {
                          setPlayer1Name(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="e.g. Ioana"
                        className="w-full px-4 py-4 rounded-2xl bg-slate-950/80 border border-white/15 text-base font-medium text-white placeholder-slate-500 focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-500/20 transition"
                      />
                    </div>

                    {error && (
                      <p className="text-xs sm:text-sm text-red-300 bg-red-950/60 border border-red-800/80 rounded-xl px-4 py-3">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={loading || !player1Name.trim()}
                      className="group flex items-center justify-between w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#881616] to-[#b91c1c] hover:from-[#991b1b] hover:to-[#dc2626] disabled:opacity-50 disabled:cursor-not-allowed border border-red-500/30 border-b-4 border-b-red-950 active:border-b-2 active:translate-y-0.5 transition-all font-bold text-lg shadow-lg shadow-red-950/50 cursor-pointer"
                    >
                      <span>{loading ? 'Creating room...' : 'Create & get code'}</span>
                      <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-black/25 text-red-100 group-hover:translate-x-1 transition-transform">
                        Host →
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