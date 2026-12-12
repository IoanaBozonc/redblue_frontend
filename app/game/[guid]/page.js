'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

const TOTAL_WAIT_SECONDS = 10 * 60;

// Formateaza secundele ramase in format MM:SS (ex: 09:42)
function formatTime(totalSeconds) {
  const safeSeconds = Math.max(0, totalSeconds);
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export default function GameRoomPage() {
  // Extrage guid-ul din adresa paginii
  const params = useParams();
  const guid = params?.guid;

  // Stare pentru datele jocului, incarcare, erori, copy si timer
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(null);

  // Functie reutilizabila care ia detaliile jocului din backend
  const fetchGame = useCallback(async () => {
    if (!guid) return;

    try {
      const response = await fetch(`http://localhost:5000/api/games/${guid}`);
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Game not found.');
        setGame(null);
        return;
      }

      setGame(data);
      setError('');
    } catch (err) {
      setError('Could not connect to the server. Make sure the backend is running on port 5000.');
    } finally {
      setLoading(false);
    }
  }, [guid]);

  // Actualizeaza detaliile jocului la fiecare 3 secunde
  useEffect(() => {
    if (!guid) return;

    fetchGame();

    const interval = setInterval(() => {
      fetchGame();
    }, 3000);

    // Opreste verificarea automata cand inchidem pagina
    return () => clearInterval(interval);
  }, [guid, fetchGame]);

  // Numaratoare inversa de 10 minute cat timp jocul e in asteptare
  useEffect(() => {
    if (!game || game.status !== 'waiting') {
      setSecondsLeft(null);
      return;
    }

    const expirationTime = game.expiresAt
      ? new Date(game.expiresAt).getTime()
      : new Date(game.createdAt).getTime() + TOTAL_WAIT_SECONDS * 1000;

    let timerId;

    const updateTimer = () => {
      const remaining = Math.max(0, Math.ceil((expirationTime - Date.now()) / 1000));
      setSecondsLeft(remaining);

      if (remaining === 0) {
        clearInterval(timerId);
        // Forteaza verificarea imediata in backend ca sa treaca statusul in 'expired'
        fetchGame();
      }
    };

    updateTimer();
    timerId = setInterval(updateTimer, 1000);

    return () => clearInterval(timerId);
  }, [game?.status, game?.expiresAt, game?.createdAt, fetchGame]);

  // Copiaza codul camerei in clipboard
  async function handleCopyCode() {
    if (!game?.code) return;
    await navigator.clipboard.writeText(game.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const isExpired =
    game?.status === 'expired' ||
    (game?.status === 'waiting' && secondsLeft === 0);

  const isUrgent = secondsLeft !== null && secondsLeft > 0 && secondsLeft <= 60;
  const progressPercent =
    secondsLeft !== null
      ? Math.min(100, Math.max(0, (secondsLeft / TOTAL_WAIT_SECONDS) * 100))
      : 0;

  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Efect vizual pe fundal */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-red-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />

      <div className="relative z-10 w-full max-w-2xl bg-slate-900/80 border border-slate-800 rounded-2xl p-8 shadow-2xl">
        {/* Bara de sus cu butonul de inapoi si codul camerei */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <Link
            href="/"
            className="text-xs text-slate-400 hover:text-white transition"
          >
            ← Back to menu
          </Link>

          {game && (
            <div
              className={`flex items-center gap-2 bg-slate-950 border rounded-xl px-3 py-1.5 ${
                isExpired ? 'border-red-900/70 opacity-70' : 'border-slate-700'
              }`}
            >
              <span className="text-xs text-slate-400">Room code:</span>
              <span
                className={`font-mono font-bold tracking-widest text-sm ${
                  isExpired ? 'line-through text-slate-500' : 'text-white'
                }`}
              >
                {game.code}
              </span>
              {!isExpired && (
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="ml-1 text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 transition cursor-pointer"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              )}
            </div>
          )}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-slate-400 animate-pulse">Loading game room...</p>
          </div>
        ) : error ? (
          <div className="text-center py-8 space-y-4">
            <p className="text-sm text-red-400 bg-red-950/50 border border-red-900 rounded-lg px-4 py-3">
              {error}
            </p>
            <Link
              href="/"
              className="inline-block py-3 px-6 rounded-xl bg-slate-800 hover:bg-slate-700 transition font-medium"
            >
              Return to main menu
            </Link>
          </div>
        ) : (
          <>
            {/* Badge pentru statusul jocului si runda curenta */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-3 border border-slate-700 bg-slate-950">
                <span
                  className={`h-2 w-2 rounded-full ${
                    isExpired
                      ? 'bg-red-500'
                      : game.status === 'ongoing'
                      ? 'bg-green-400'
                      : game.status === 'waiting'
                      ? 'bg-amber-400 animate-pulse'
                      : game.status === 'abandoned'
                      ? 'bg-red-400'
                      : 'bg-slate-400'
                  }`}
                />
                <span className="text-slate-200">
                  {isExpired
                    ? 'Code expired'
                    : game.status === 'waiting'
                    ? 'Waiting for opponent'
                    : game.status === 'ongoing'
                    ? 'Game ongoing'
                    : game.status === 'abandoned'
                    ? 'Game abandoned'
                    : 'Game finished'}
                </span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight">
                {isExpired ? 'Session expired' : `Round ${game.currentRound}`}
              </h1>
            </div>

            {/* Cardurile cu cei doi jucatori si scorurile lor */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              {/* Card jucator 1 */}
              <div className="bg-slate-950/80 border border-red-500/30 rounded-xl p-5 text-center">
                <p className="text-xs uppercase tracking-widest text-red-400 font-semibold mb-1">
                  Player 1
                </p>
                <p className="text-xl font-bold truncate mb-3">
                  {game.player1Name}
                </p>
                <div className="inline-block px-4 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-xs text-slate-400 mr-2">Score</span>
                  <span className="text-lg font-mono font-bold text-white">
                    {game.player1Score}
                  </span>
                </div>
              </div>

              {/* Card jucator 2 */}
              <div className="bg-slate-950/80 border border-blue-500/30 rounded-xl p-5 text-center">
                <p className="text-xs uppercase tracking-widest text-blue-400 font-semibold mb-1">
                  Player 2
                </p>
                <p
                  className={`text-xl font-bold truncate mb-3 ${
                    game.player2Name ? 'text-white' : 'text-slate-500 italic'
                  }`}
                >
                  {game.player2Name || (isExpired ? 'No opponent joined' : 'Waiting...')}
                </p>
                <div className="inline-block px-4 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-xs text-slate-400 mr-2">Score</span>
                  <span className="text-lg font-mono font-bold text-white">
                    {game.player2Score}
                  </span>
                </div>
              </div>
            </div>

            {/* Zona de stare a jocului + timer */}
            <div
              className={`rounded-xl p-5 text-center border ${
                isExpired
                  ? 'bg-red-950/30 border-red-900/70'
                  : 'bg-slate-950/70 border-slate-800'
              }`}
            >
              {isExpired ? (
                <div className="space-y-4">
                  <p className="text-sm text-red-300">
                    This room code expired because no second player joined within 10 minutes.
                  </p>
                  <Link
                    href="/create"
                    className="inline-block py-2.5 px-6 rounded-xl bg-red-700 hover:bg-red-600 transition font-semibold text-sm text-white"
                  >
                    Generate new code
                  </Link>
                </div>
              ) : game.status === 'waiting' ? (
                <div className="space-y-4">
                  <p className="text-sm text-slate-300">
                    Share the room code with your friend. This screen will update automatically as soon as Player 2 joins.
                  </p>

                  {secondsLeft !== null && (
                    <div className="pt-2 space-y-2">
                      <div className="flex items-center justify-center gap-2 text-xs uppercase tracking-wider text-slate-400">
                        <span>Code expires in</span>
                        <span
                          className={`font-mono text-base font-bold ${
                            isUrgent ? 'text-red-400 animate-pulse' : 'text-amber-400'
                          }`}
                        >
                          {formatTime(secondsLeft)}
                        </span>
                      </div>

                      {/* Bara de progres a timerului */}
                      <div className="w-full max-w-xs mx-auto h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-1000 ease-linear ${
                            isUrgent ? 'bg-red-500' : 'bg-amber-400'
                          }`}
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-green-400 font-medium">
                  Both players are connected! Ready to play round {game.currentRound}.
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}