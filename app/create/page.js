'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function CreateGamePage() {
  // Stare pentru formular, erori si datele jocului creat
  const [player1Name, setPlayer1Name] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdGame, setCreatedGame] = useState(null);
  const [copied, setCopied] = useState(false);

  // Trimite cererea catre backend pentru a crea un joc nou
  async function handleCreateGame(e) {
    e.preventDefault();
    setError('');

    if (!player1Name.trim()) {
      setError('Please enter your name.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ player1Name: player1Name.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Could not create the game.');
        return;
      }

      setCreatedGame(data);
    } catch (err) {
      setError('Could not connect to the server. Make sure the backend is running on port 5000.');
    } finally {
      setLoading(false);
    }
  }

  // Copiaza codul de 9 caractere in clipboard
  async function handleCopyCode() {
    if (!createdGame?.code) return;
    await navigator.clipboard.writeText(createdGame.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Efecte vizuale pe fundal */}
      <div className="pointer-events-none absolute -top-40 -left-40 h-[28rem] w-[28rem] rounded-full bg-red-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[28rem] w-[28rem] rounded-full bg-blue-600/20 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_1px,transparent_1px)] [background-size:24px_24px]" />

      <div className="relative z-10 w-full max-w-md bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl shadow-black/50">
        {/* Header cu buton de inapoi si badge */}
        <div className="flex items-center justify-between mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 border border-white/5 px-3 py-1.5 rounded-full transition"
          >
            <span>←</span>
            <span>Menu</span>
          </Link>

          <span className="text-[11px] font-semibold uppercase tracking-widest text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-1 rounded-full">
            Host Match
          </span>
        </div>

        {!createdGame ? (
          <>
            <div className="mb-7">
              <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent mb-2">
                Create new game
              </h1>
              <p className="text-slate-400 text-sm">
                Enter your player name to generate a private room code.
              </p>
            </div>

            <form onSubmit={handleCreateGame} className="space-y-5">
              <div>
                <label
                  htmlFor="player1Name"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
                >
                  Your name (Player 1)
                </label>
                <input
                  id="player1Name"
                  type="text"
                  value={player1Name}
                  onChange={(e) => setPlayer1Name(e.target.value)}
                  placeholder="e.g. Ioana"
                  className="w-full px-4 py-3.5 rounded-xl bg-slate-950/80 border border-slate-700/80 text-white placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/30 transition"
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 text-sm text-red-300 bg-red-950/60 border border-red-500/30 rounded-xl px-4 py-3">
                  <span className="h-2 w-2 rounded-full bg-red-500 shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 active:scale-[0.98] disabled:opacity-50 transition font-semibold text-base shadow-lg shadow-red-600/25 cursor-pointer"
              >
                {loading ? 'Creating room...' : 'Generate game code'}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-widest mb-4">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Room Ready
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight mb-2">
              Hello, {createdGame.player1Name}!
            </h2>
            <p className="text-slate-400 text-sm mb-6">
              Share this code with your friend so they can join your match:
            </p>

            {/* Box pentru codul camerei */}
            <div className="bg-slate-950/90 border border-dashed border-slate-700 rounded-2xl p-5 mb-5 relative group">
              <p className="text-[11px] uppercase tracking-widest text-slate-500 mb-1">
                Room Code
              </p>
              <p className="text-3xl font-mono font-bold tracking-[0.22em] text-red-400 select-all">
                {createdGame.code}
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleCopyCode}
                className={`w-full py-3 px-6 rounded-xl border transition font-medium cursor-pointer ${
                  copied
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-slate-800/80 hover:bg-slate-800 border-white/10 text-slate-200'
                }`}
              >
                {copied ? '✓ Code copied to clipboard!' : 'Copy room code'}
              </button>

              <Link
                href={`/game/${createdGame.guid}`}
                className="block w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-[0.98] transition font-semibold shadow-lg shadow-blue-600/25"
              >
                Enter game room →
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}