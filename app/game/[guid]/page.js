'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

const TOTAL_WAIT_SECONDS = 10 * 60;
const TOTAL_ROUNDS = 10;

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
        {/* Linie fina de accent sus */}
        <div className="h-1.5 w-full shrink-0 bg-gradient-to-r from-[#991b1b] via-slate-600 to-[#1e3a8a]" />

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
                <p className="text-[10px] uppercase tracking-[0.22em] text-slate-400">
                  Match arena
                </p>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                  {loading
                    ? 'Loading room...'
                    : !game
                    ? 'Game Room'
                    : isExpired
                    ? 'Session Expired'
                    : `Round ${game.currentRound} of ${TOTAL_ROUNDS}`}
                </h1>
              </div>
            </div>

            {game && (
              <div className="flex flex-wrap items-center gap-3">
                {/* Badge status */}
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-xs font-semibold uppercase tracking-wider">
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
                      ? 'Code Expired'
                      : game.status === 'waiting'
                      ? 'Waiting for opponent'
                      : game.status === 'ongoing'
                      ? 'Game Ongoing'
                      : game.status === 'abandoned'
                      ? 'Game Abandoned'
                      : 'Game Finished'}
                  </span>
                </div>

                {/* Cod camera + Copy */}
                <div
                  className={`flex items-center gap-2.5 bg-slate-900/85 border rounded-xl px-3.5 py-1.5 ${
                    isExpired ? 'border-red-900/70 opacity-70' : 'border-white/15'
                  }`}
                >
                  <span className="text-[11px] uppercase tracking-wider text-slate-400">
                    Code
                  </span>
                  <span
                    className={`font-mono font-bold tracking-[0.2em] text-sm ${
                      isExpired ? 'line-through text-slate-500' : 'text-white'
                    }`}
                  >
                    {game.code}
                  </span>
                  {!isExpired && (
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className={`text-xs px-3 py-1 rounded-lg font-semibold transition cursor-pointer ${
                        copied
                          ? 'bg-green-600/80 text-white'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10'
                      }`}
                    >
                      {copied ? 'Copied ✓' : 'Copy'}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Continut principal centrat */}
          <div className="flex-1 min-h-0 flex flex-col justify-center py-5">
            {loading ? (
              <div className="text-center py-12">
                <p className="text-slate-300 animate-pulse text-sm">
                  Connecting to match room...
                </p>
              </div>
            ) : error ? (
              <div className="text-center py-8 max-w-md mx-auto space-y-5">
                <p className="text-sm text-red-300 bg-red-950/60 border border-red-800/80 rounded-2xl px-5 py-4">
                  {error}
                </p>
                <Link
                  href="/"
                  className="inline-block py-3 px-6 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 transition font-semibold text-sm"
                >
                  Return to main menu
                </Link>
              </div>
            ) : (
              <div className="w-full max-w-5xl mx-auto flex flex-col gap-6">
                {/* Tracker pentru cele 10 runde */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-slate-400">
                    <span>Match Progress</span>
                    <span className="text-amber-400/90 font-semibold">
                      Rounds 9–10 • 2× Points
                    </span>
                  </div>
                  <div className="grid grid-cols-10 gap-1.5 sm:gap-2">
                    {Array.from({ length: TOTAL_ROUNDS }).map((_, idx) => {
                      const roundNum = idx + 1;
                      const isCurrent = roundNum === game.currentRound && !isExpired;
                      const isCompleted = roundNum < game.currentRound;
                      const isDouble = roundNum >= 9;

                      return (
                        <div
                          key={roundNum}
                          className={`relative h-9 rounded-xl flex items-center justify-center font-mono text-xs font-bold border transition-all ${
                            isCurrent
                              ? 'bg-gradient-to-r from-[#991b1b] to-[#1e3a8a] border-white/40 text-white shadow-lg'
                              : isCompleted
                              ? 'bg-slate-800/90 border-white/15 text-slate-300'
                              : isDouble
                              ? 'bg-amber-950/25 border-amber-500/25 text-amber-300/70'
                              : 'bg-slate-900/55 border-white/10 text-slate-500'
                          }`}
                        >
                          <span>{roundNum}</span>
                          {isDouble && (
                            <span className="hidden sm:inline text-[9px] ml-0.5 text-amber-400">
                              ×2
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Arena cu cei doi jucatori + VS pe mijloc */}
                <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
                  {/* Card Player 1 (Red Side) */}
                  <div className="md:col-span-5 rounded-3xl bg-slate-900/70 border border-red-500/30 shadow-xl overflow-hidden">
                    <div className="px-5 py-3 bg-red-950/35 border-b border-white/10 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-[0.2em] text-red-400">
                        Player 1 • Red side
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-green-400 font-medium">
                        <span className="h-2 w-2 rounded-full bg-green-400" />
                        Ready
                      </span>
                    </div>

                    <div className="p-6 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-xs uppercase tracking-wider text-slate-400 mb-1">
                          Host
                        </p>
                        <p className="text-2xl sm:text-3xl font-black truncate text-white">
                          {game.player1Name}
                        </p>
                      </div>

                      <div className="shrink-0 text-center px-5 py-3 rounded-2xl bg-slate-950/85 border border-red-500/25 min-w-[92px]">
                        <p className="text-[10px] uppercase tracking-widest text-slate-400 mb-0.5">
                          Score
                        </p>
                        <p className="text-3xl font-mono font-black text-white">
                          {game.player1Score}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Insigna VS pe mijloc */}
                  <div className="md:col-span-1 flex items-center justify-center">
                    <div className="h-14 w-14 rounded-full bg-slate-950/90 border border-white/15 shadow-lg flex items-center justify-center">
                      <span className="font-black text-sm tracking-widest bg-gradient-to-r from-red-400 to-blue-400 bg-clip-text text-transparent">
                        VS
                      </span>
                    </div>
                  </div>

                  {/* Card Player 2 (Blue side) */}
                  <div className="md:col-span-5 rounded-3xl bg-slate-900/70 border border-blue-500/30 shadow-xl overflow-hidden">
                    <div className="px-5 py-3 bg-blue-950/35 border-b border-white/10 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-400">
                        Player 2 • Blue side
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                          game.player2Name
                            ? 'text-green-400'
                            : isExpired
                            ? 'text-red-400'
                            : 'text-amber-400'
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            game.player2Name
                              ? 'bg-green-400'
                              : isExpired
                              ? 'bg-red-500'
                              : 'bg-amber-400 animate-pulse'
                          }`}
                        />
                        {game.player2Name
                          ? 'Ready'
                          : isExpired
                          ? 'Empty'
                          : 'Waiting'}
                      </span>
                    </div>

                    <div className="p-6 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-xs uppercase tracking-wider text-slate-400 mb-1">
                          Challenger
                        </p>
                        <p
                          className={`text-2xl sm:text-3xl font-black truncate ${
                            game.player2Name
                              ? 'text-white'
                              : 'text-slate-500 italic font-semibold text-xl sm:text-2xl'
                          }`}
                        >
                          {game.player2Name ||
                            (isExpired ? 'No opponent joined' : 'Waiting...')}
                        </p>
                      </div>

                      <div className="shrink-0 text-center px-5 py-3 rounded-2xl bg-slate-950/85 border border-blue-500/25 min-w-[92px]">
                        <p className="text-[10px] uppercase tracking-widest text-slate-400 mb-0.5">
                          Score
                        </p>
                        <p className="text-3xl font-mono font-black text-white">
                          {game.player2Score}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Zona inferioara: Timer / Expirat / Pregatit de joc */}
                <div
                  className={`rounded-3xl p-5 sm:p-6 border backdrop-blur-md ${
                    isExpired
                      ? 'bg-red-950/35 border-red-800/70'
                      : game.status === 'ongoing'
                      ? 'bg-green-950/25 border-green-700/40'
                      : 'bg-slate-900/65 border-white/10'
                  }`}
                >
                  {isExpired ? (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                      <div>
                        <p className="text-base font-bold text-red-300 mb-1">
                          Room code expired
                        </p>
                        <p className="text-sm text-slate-300">
                          No second player joined within the 10-minute window.
                        </p>
                      </div>
                      <Link
                        href="/create"
                        className="shrink-0 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#881616] to-[#b91c1c] hover:from-[#991b1b] hover:to-[#dc2626] border border-red-500/30 border-b-4 border-b-red-950 active:border-b-2 active:translate-y-0.5 transition-all font-bold text-sm text-white shadow-lg shadow-red-950/50"
                      >
                        Generate New Code →
                      </Link>
                    </div>
                  ) : game.status === 'waiting' ? (
                    <div className="flex flex-col md:flex-row items-center justify-between gap-5">
                      <div className="text-center md:text-left space-y-1">
                        <p className="text-sm sm:text-base font-semibold text-white">
                          Waiting for Player 2 to join the room...
                        </p>
                        <p className="text-xs sm:text-sm text-slate-400">
                          Share code{' '}
                          <span className="font-mono font-bold text-white tracking-widest">
                            {game.code}
                          </span>{' '}
                          with your opponent. The match starts automatically once they connect.
                        </p>
                      </div>

                      {secondsLeft !== null && (
                        <div className="w-full md:w-64 shrink-0 space-y-2 bg-slate-950/75 border border-white/10 rounded-2xl px-4 py-3">
                          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-400">
                            <span>Expires in</span>
                            <span
                              className={`font-mono text-lg font-black ${
                                isUrgent
                                  ? 'text-red-400 animate-pulse'
                                  : 'text-amber-400'
                              }`}
                            >
                              {formatTime(secondsLeft)}
                            </span>
                          </div>

                          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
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
                  ) : game.status === 'ongoing' ? (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                      <div>
                        <p className="text-base font-bold text-green-400 mb-0.5">
                          Both players are connected!
                        </p>
                        <p className="text-sm text-slate-300">
                          Ready to play Round {game.currentRound} of {TOTAL_ROUNDS}.
                        </p>
                      </div>
                      <span className="px-4 py-2 rounded-xl bg-green-950/60 border border-green-500/30 text-xs font-mono uppercase tracking-wider text-green-300">
                        Match Live
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                      <p className="text-sm text-slate-300">
                        This match has ended with status:{' '}
                        <span className="text-white font-semibold uppercase">
                          {game.status}
                        </span>
                        .
                      </p>
                      <Link
                        href="/create"
                        className="shrink-0 py-3 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs font-semibold transition"
                      >
                        Start a new match →
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}