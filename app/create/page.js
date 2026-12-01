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
      setError('Please enter your name:');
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
      {/* Efect vizual pe fundal */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-red-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />

      <div className="relative z-10 w-full max-w-md bg-slate-900/80 border border-slate-800 rounded-2xl p-8 shadow-2xl">
        <Link
          href="/"
          className="inline-block text-xs text-slate-400 hover:text-white transition mb-6"
        >
          ← Back to menu
        </Link>

        {!createdGame ? (
          <>
            <h1 className="text-3xl font-bold mb-2">Create new game</h1>
            <p className="text-slate-400 text-sm mb-6">
              Enter your player name to generate a room code
            </p>

            <form onSubmit={handleCreateGame} className="space-y-4">
              <div>
                <label
                  htmlFor="player1Name"
                  className="block text-sm font-medium text-slate-300 mb-2"
                >
                  Your name (Player 1)
                </label>
                <input
                  id="player1Name"
                  type="text"
                  value={player1Name}
                  onChange={(e) => setPlayer1Name(e.target.value)}
                  placeholder="e.g. Ioana"
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-red-500 transition"
                />
              </div>

              {error && (
                <p className="text-sm text-red-400 bg-red-950/50 border border-red-900 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 transition font-semibold text-lg shadow-lg shadow-red-600/25 cursor-pointer"
              >
                {loading ? 'Creating...' : 'Generate game code'}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center">
            <p className="text-xs uppercase tracking-widest text-green-400 font-semibold mb-2">
              Game created successfully!!!
            </p>
            <h2 className="text-2xl font-bold mb-2">
              Hello, {createdGame.player1Name}!
            </h2>
            <p className="text-slate-400 text-sm mb-6">
              Share the code below with your friend so they can join the game:
            </p>

            <div className="bg-slate-950 border border-slate-700 rounded-xl p-4 mb-4">
              <p className="text-3xl font-mono font-bold tracking-[0.2em] text-red-400">
                {createdGame.code}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyCode}
              className="w-full py-3 px-6 rounded-xl bg-slate-800 hover:bg-slate-700 transition font-medium mb-3 cursor-pointer"
            >
              {copied ? 'Code copied!' : 'Copy Code'}
            </button>

            <Link
              href={`/game/${createdGame.guid}`}
              className="block w-full py-3.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 transition font-semibold shadow-lg shadow-blue-600/25"
            >
              Enter game room
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}