'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function JoinGamePage() {
  // Stare pentru campurile formularului, erori si datele jocului
  const [code, setCode] = useState('');
  const [player2Name, setPlayer2Name] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [joinedGame, setJoinedGame] = useState(null);

  // Trimite codul si numele catre backend pentru a intra in joc
  async function handleJoinGame(e) {
    e.preventDefault();
    setError('');

    if (!code.trim() || !player2Name.trim()) {
      setError('Te rog sa introduci atat codul jocului, cat si numele tau.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/games/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          player2Name: player2Name.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || 'Nu am putut intra in joc.');
        return;
      }

      setJoinedGame(data.game);
    } catch (err) {
      setError('Nu m-am putut conecta la server. Verifica daca backend-ul ruleaza pe portul 5000.');
    } finally {
      setLoading(false);
    }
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
          ← Inapoi la meniu
        </Link>

        {!joinedGame ? (
          <>
            <h1 className="text-3xl font-bold mb-2">Intra intr-un joc</h1>
            <p className="text-slate-400 text-sm mb-6">
              Introdu codul de 9 caractere primit de la prietenul tau si numele tau de jucator.
            </p>

            <form onSubmit={handleJoinGame} className="space-y-4">
              <div>
                <label
                  htmlFor="gameCode"
                  className="block text-sm font-medium text-slate-300 mb-2"
                >
                  Codul jocului
                </label>
                <input
                  id="gameCode"
                  type="text"
                  maxLength={9}
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="Ex: A7K9P2M4X"
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono tracking-widest uppercase placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
                />
              </div>

              <div>
                <label
                  htmlFor="player2Name"
                  className="block text-sm font-medium text-slate-300 mb-2"
                >
                  Numele tau (Jucator 2)
                </label>
                <input
                  id="player2Name"
                  type="text"
                  value={player2Name}
                  onChange={(e) => setPlayer2Name(e.target.value)}
                  placeholder="Ex: Ionut"
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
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
                className="w-full py-3.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 transition font-semibold text-lg shadow-lg shadow-blue-600/25 cursor-pointer"
              >
                {loading ? 'Se verifica...' : 'Intra in joc'}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center">
            <p className="text-xs uppercase tracking-widest text-green-400 font-semibold mb-2">
              Conectat la joc
            </p>
            <h2 className="text-2xl font-bold mb-2">
              {joinedGame.player1Name} vs {joinedGame.player2Name}
            </h2>
            <p className="text-slate-400 text-sm mb-6">
              Ai intrat cu succes in camera cu codul:
            </p>

            <div className="bg-slate-950 border border-slate-700 rounded-xl p-4 mb-6">
              <p className="text-3xl font-mono font-bold tracking-[0.2em] text-blue-400">
                {joinedGame.code}
              </p>
            </div>

            <Link
              href={`/game/${joinedGame.guid}`}
              className="block w-full py-3.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 transition font-semibold shadow-lg shadow-blue-600/25"
            >
              Intra in camera de joc
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}