'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { io } from 'socket.io-client';

const API_URL = 'http://localhost:5000';
const TOTAL_WAIT_SECONDS = 10 * 60;
const TOTAL_ROUNDS = 10;

// Formateaza secundele ramase in format MM:SS (ex: 09:42)
function formatTime(totalSeconds) {
  const safeSeconds = Math.max(0, totalSeconds);
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

// Formateaza punctajul cu semn (+3, -6, 0)
function formatSignedScore(score) {
  if (typeof score !== 'number') return '0';
  return score > 0 ? `+${score}` : `${score}`;
}

export default function GameRoomPage() {
  const params = useParams();
  const guid = params?.guid;

  const socketRef = useRef(null);

  const [game, setGame] = useState(null);
  const [playerRole, setPlayerRole] = useState(null);
  const [myChoice, setMyChoice] = useState(null);
  const [lastRound, setLastRound] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const [socketError, setSocketError] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(null);

  // Citeste rolul salvat in tab-ul curent (player1 la Create, player2 la Join)
  useEffect(() => {
    if (!guid) return;
    const savedRole = sessionStorage.getItem(`redblue_role_${guid}`);
    if (savedRole === 'player1' || savedRole === 'player2') {
      setPlayerRole(savedRole);
    }
  }, [guid]);

  // Incarcare initiala din REST API (utila si pentru 404 / expirare)
  const fetchGame = useCallback(async () => {
    if (!guid) return;

    try {
      const response = await fetch(`${API_URL}/api/games/${guid}`);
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

  useEffect(() => {
    fetchGame();
  }, [fetchGame]);

  // Conexiune Socket.IO pentru jocul live pe 10 runde
  useEffect(() => {
    if (!guid) return;

    const socket = io(API_URL, {
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    const savedRole = sessionStorage.getItem(`redblue_role_${guid}`);

    socket.on('connect', () => {
      setSocketConnected(true);
      setSocketError('');
      socket.emit('join_game', {
        guid,
        playerRole: savedRole || null,
      });
    });

    socket.on('disconnect', () => {
      setSocketConnected(false);
    });

    socket.on('game_state', (payload) => {
      if (payload?.game) {
        setGame(payload.game);
        setLoading(false);
        setError('');
      }
      if (typeof payload?.myCurrentChoice !== 'undefined') {
        setMyChoice(payload.myCurrentChoice);
      }
    });

    socket.on('game_started', (payload) => {
      if (payload?.game) {
        setGame(payload.game);
        setMyChoice(null);
        setSubmitting(false);
      }
    });

    socket.on('choice_confirmed', (payload) => {
      if (payload?.choice) {
        setMyChoice(payload.choice);
      }
      setSubmitting(false);
      setSocketError('');
    });

    socket.on('round_result', (payload) => {
      if (payload?.round) {
        setLastRound(payload.round);
      }
      if (payload?.game) {
        setGame(payload.game);
      }
      setMyChoice(null);
      setSubmitting(false);
      setSocketError('');
    });

    socket.on('round_started', (payload) => {
      if (payload?.game) {
        setGame(payload.game);
      }
      setMyChoice(null);
      setSubmitting(false);
    });

    socket.on('game_finished', (payload) => {
      if (payload?.game) {
        setGame(payload.game);
      }
      setMyChoice(null);
      setSubmitting(false);
    });

    socket.on('game_error', (payload) => {
      setSocketError(payload?.message || 'Something went wrong.');
      setSubmitting(false);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [guid]);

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

  // Permite reconectarea cu un rol daca pagina a fost deschisa direct din link
  function handleSelectRole(role) {
    if (!guid) return;
    sessionStorage.setItem(`redblue_role_${guid}`, role);
    setPlayerRole(role);
    setSocketError('');
    if (socketRef.current) {
      socketRef.current.emit('join_game', { guid, playerRole: role });
    }
  }

  // Trimite alegerea RED sau BLUE catre server prin WebSocket
  function handleChoice(choice) {
    if (!socketRef.current || !guid || !playerRole) return;
    if (game?.status !== 'ongoing' || submitting || hasMyChoice) return;

    setSubmitting(true);
    setSocketError('');
    socketRef.current.emit('submit_choice', {
      guid,
      playerRole,
      choice,
    });
  }

  const isExpired =
    game?.status === 'expired' ||
    (game?.status === 'waiting' && secondsLeft === 0);

  const isUrgent = secondsLeft !== null && secondsLeft > 0 && secondsLeft <= 60;
  const progressPercent =
    secondsLeft !== null
      ? Math.min(100, Math.max(0, (secondsLeft / TOTAL_WAIT_SECONDS) * 100))
      : 0;

  const rounds = Array.isArray(game?.rounds) ? game.rounds : [];
  const isDoubleRound = game?.status === 'ongoing' && game.currentRound >= 9;

  const hasMyChoice =
    Boolean(myChoice) ||
    (playerRole === 'player1' && Boolean(game?.player1HasChosen)) ||
    (playerRole === 'player2' && Boolean(game?.player2HasChosen));

  const opponentHasChosen =
    (playerRole === 'player1' && Boolean(game?.player2HasChosen)) ||
    (playerRole === 'player2' && Boolean(game?.player1HasChosen));

  const opponentName =
    playerRole === 'player1' ? game?.player2Name : game?.player1Name;

  const myFinalResult =
    playerRole === 'player1'
      ? game?.player1Result
      : playerRole === 'player2'
      ? game?.player2Result
      : null;

  const myFinalScore =
    playerRole === 'player1'
      ? game?.player1Score
      : playerRole === 'player2'
      ? game?.player2Score
      : null;

  const p1Won = game?.player1Result === 'win' || (game?.status === 'finished' && game.player1Score > 0);
  const p2Won = game?.player2Result === 'win' || (game?.status === 'finished' && game.player2Score > 0);

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#5c0f1b] via-[#121124] to-[#102a66] text-white flex flex-col p-3 sm:p-5 relative overflow-x-hidden">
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

      {/* Panou principal */}
      <div className="relative z-10 w-full flex-1 flex flex-col rounded-3xl bg-slate-950/65 backdrop-blur-xl border border-white/10 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Linie fina de accent sus */}
        <div className="h-1.5 w-full shrink-0 bg-gradient-to-r from-[#991b1b] via-slate-600 to-[#1e3a8a]" />

        <div className="flex-1 flex flex-col px-5 py-4 sm:px-8 sm:py-6">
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
                    : game.status === 'finished'
                    ? 'Match Completed'
                    : `Round ${game.currentRound} of ${TOTAL_ROUNDS}`}
                </h1>
              </div>
            </div>

            {game && (
              <div className="flex flex-wrap items-center gap-3">
                {/* Indicator Live WebSocket */}
                <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-[11px] font-mono uppercase tracking-wider text-slate-300">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      socketConnected ? 'bg-emerald-400' : 'bg-slate-500 animate-pulse'
                    }`}
                  />
                  <span>{socketConnected ? 'Live' : 'Connecting'}</span>
                </div>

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
                        : 'bg-blue-400'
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

          {/* Continut principal */}
          <div className="flex-1 flex flex-col justify-center py-5">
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
              <div className="w-full max-w-5xl mx-auto flex flex-col gap-5">
                {/* Tracker pentru cele 10 runde */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-slate-400">
                    <span>Match Progress ({rounds.length}/{TOTAL_ROUNDS} completed)</span>
                    <span className="text-amber-400/90 font-semibold">
                      Rounds 9–10 • 2× Points
                    </span>
                  </div>
                  <div className="grid grid-cols-10 gap-1.5 sm:gap-2">
                    {Array.from({ length: TOTAL_ROUNDS }).map((_, idx) => {
                      const roundNum = idx + 1;
                      const isCompleted = roundNum <= rounds.length;
                      const isCurrent =
                        game.status === 'ongoing' && roundNum === game.currentRound;
                      const isDouble = roundNum >= 9;

                      return (
                        <div
                          key={roundNum}
                          className={`relative h-9 rounded-xl flex items-center justify-center font-mono text-xs font-bold border transition-all ${
                            isCurrent
                              ? 'bg-gradient-to-r from-[#991b1b] to-[#1e3a8a] border-white/50 text-white shadow-lg scale-[1.03]'
                              : isCompleted
                              ? 'bg-emerald-950/60 border-emerald-500/35 text-emerald-300'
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
                  <div
                    className={`md:col-span-5 rounded-3xl bg-slate-900/70 border shadow-xl overflow-hidden transition ${
                      playerRole === 'player1'
                        ? 'border-red-400/60 ring-1 ring-red-500/30'
                        : 'border-red-500/30'
                    }`}
                  >
                    <div className="px-5 py-3 bg-red-950/35 border-b border-white/10 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-red-400">
                          Player 1
                        </span>
                        {playerRole === 'player1' && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-red-500/25 border border-red-400/40 text-red-200">
                            You
                          </span>
                        )}
                      </div>

                      {game.status === 'finished' ? (
                        <span
                          className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                            p1Won
                              ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                              : 'bg-red-500/20 border-red-400/40 text-red-300'
                          }`}
                        >
                          {p1Won ? 'Winner' : 'Lost'}
                        </span>
                      ) : game.status === 'ongoing' ? (
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                            game.player1HasChosen ? 'text-emerald-400' : 'text-amber-300'
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              game.player1HasChosen
                                ? 'bg-emerald-400'
                                : 'bg-amber-400 animate-pulse'
                            }`}
                          />
                          {game.player1HasChosen ? 'Locked in' : 'Choosing...'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-green-400 font-medium">
                          <span className="h-2 w-2 rounded-full bg-green-400" />
                          Ready
                        </span>
                      )}
                    </div>

                    <div className="p-5 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-xs uppercase tracking-wider text-slate-400 mb-1">
                          Host
                        </p>
                        <p className="text-2xl sm:text-3xl font-black truncate text-white">
                          {game.player1Name}
                        </p>
                      </div>

                      <div className="shrink-0 text-center px-5 py-2.5 rounded-2xl bg-slate-950/85 border border-red-500/25 min-w-[96px]">
                        <p className="text-[10px] uppercase tracking-widest text-slate-400 mb-0.5">
                          Total
                        </p>
                        <p
                          className={`text-3xl font-mono font-black ${
                            game.player1Score > 0
                              ? 'text-emerald-400'
                              : game.player1Score < 0
                              ? 'text-red-400'
                              : 'text-white'
                          }`}
                        >
                          {formatSignedScore(game.player1Score)}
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

                  {/* Card Player 2 (Blue Side) */}
                  <div
                    className={`md:col-span-5 rounded-3xl bg-slate-900/70 border shadow-xl overflow-hidden transition ${
                      playerRole === 'player2'
                        ? 'border-blue-400/60 ring-1 ring-blue-500/30'
                        : 'border-blue-500/30'
                    }`}
                  >
                    <div className="px-5 py-3 bg-blue-950/35 border-b border-white/10 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-400">
                          Player 2
                        </span>
                        {playerRole === 'player2' && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-500/25 border border-blue-400/40 text-blue-200">
                            You
                          </span>
                        )}
                      </div>

                      {game.status === 'finished' ? (
                        <span
                          className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                            p2Won
                              ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                              : 'bg-red-500/20 border-red-400/40 text-red-300'
                          }`}
                        >
                          {p2Won ? 'Winner' : 'Lost'}
                        </span>
                      ) : game.status === 'ongoing' ? (
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                            game.player2HasChosen ? 'text-emerald-400' : 'text-amber-300'
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              game.player2HasChosen
                                ? 'bg-emerald-400'
                                : 'bg-amber-400 animate-pulse'
                            }`}
                          />
                          {game.player2HasChosen ? 'Locked in' : 'Choosing...'}
                        </span>
                      ) : (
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
                      )}
                    </div>

                    <div className="p-5 flex items-center justify-between gap-4">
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

                      <div className="shrink-0 text-center px-5 py-2.5 rounded-2xl bg-slate-950/85 border border-blue-500/25 min-w-[96px]">
                        <p className="text-[10px] uppercase tracking-widest text-slate-400 mb-0.5">
                          Total
                        </p>
                        <p
                          className={`text-3xl font-mono font-black ${
                            game.player2Score > 0
                              ? 'text-emerald-400'
                              : game.player2Score < 0
                              ? 'text-red-400'
                              : 'text-white'
                          }`}
                        >
                          {formatSignedScore(game.player2Score)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ZONA INTERACTIVA: Expirat / Waiting / Ongoing (alegere RED/BLUE) / Finished */}
                {isExpired ? (
                  <div className="rounded-3xl p-5 sm:p-6 border backdrop-blur-md bg-red-950/35 border-red-800/70">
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
                  </div>
                ) : game.status === 'waiting' ? (
                  <div className="rounded-3xl p-5 sm:p-6 border backdrop-blur-md bg-slate-900/65 border-white/10">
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
                  </div>
                ) : game.status === 'ongoing' ? (
                  <div className="rounded-3xl p-5 sm:p-6 border backdrop-blur-md bg-slate-900/75 border-white/15 space-y-5">
                    {/* Header runda curenta */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h2 className="text-lg sm:text-xl font-black tracking-tight">
                            Round {game.currentRound} — Pick your color
                          </h2>
                          {isDoubleRound && (
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 text-xs font-bold uppercase tracking-wider">
                              2× Double Points
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                          Both players pick secretly. Scores are revealed once both choices are locked in.
                        </p>
                      </div>

                      {opponentHasChosen && !hasMyChoice && (
                        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-950/50 border border-amber-500/35 text-xs font-semibold text-amber-300">
                          <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                          {opponentName} already picked — your turn!
                        </span>
                      )}
                    </div>

                    {/* Daca pagina a fost deschisa direct fara rol salvat in tab */}
                    {!playerRole ? (
                      <div className="rounded-2xl bg-slate-950/80 border border-white/10 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <p className="text-sm text-slate-300 text-center sm:text-left">
                          Select your seat to play in this room:
                        </p>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleSelectRole('player1')}
                            className="px-4 py-2 rounded-xl bg-red-900/60 hover:bg-red-800/80 border border-red-500/40 text-xs font-bold text-red-100 cursor-pointer transition"
                          >
                            Play as {game.player1Name} (P1)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSelectRole('player2')}
                            className="px-4 py-2 rounded-xl bg-blue-900/60 hover:bg-blue-800/80 border border-blue-500/40 text-xs font-bold text-blue-100 cursor-pointer transition"
                          >
                            Play as {game.player2Name} (P2)
                          </button>
                        </div>
                      </div>
                    ) : hasMyChoice ? (
                      <div className="rounded-2xl bg-slate-950/80 border border-emerald-500/30 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`px-3.5 py-1.5 rounded-xl font-black text-sm tracking-widest border ${
                              myChoice === 'RED'
                                ? 'bg-red-600/25 border-red-500/50 text-red-300'
                                : myChoice === 'BLUE'
                                ? 'bg-blue-600/25 border-blue-500/50 text-blue-300'
                                : 'bg-emerald-600/25 border-emerald-500/50 text-emerald-300'
                            }`}
                          >
                            {myChoice || 'LOCKED'}
                          </span>
                          <div>
                            <p className="text-sm font-bold text-white">
                              Choice locked in for Round {game.currentRound}
                            </p>
                            <p className="text-xs text-slate-400">
                              Waiting for {opponentName} to make their move...
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-mono text-amber-300 animate-pulse uppercase tracking-wider">
                          Waiting...
                        </span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <button
                          type="button"
                          disabled={submitting || !socketConnected}
                          onClick={() => handleChoice('RED')}
                          className="group flex items-center justify-between py-5 px-6 rounded-2xl bg-gradient-to-r from-[#881616] to-[#b91c1c] hover:from-[#991b1b] hover:to-[#dc2626] disabled:opacity-50 disabled:cursor-not-allowed border border-red-400/40 border-b-4 border-b-red-950 active:border-b-2 active:translate-y-0.5 transition-all shadow-lg shadow-red-950/50 cursor-pointer"
                        >
                          <div className="text-left">
                            <p className="text-2xl font-black tracking-wider text-white">
                              RED
                            </p>
                            <p className="text-xs text-red-100/80 mt-0.5">
                              Cooperate: {isDoubleRound ? '+6 / +6' : '+3 / +3'} • vs Blue: {isDoubleRound ? '-12' : '-6'}
                            </p>
                          </div>
                          <span className="text-xs font-mono px-3 py-1.5 rounded-xl bg-black/25 text-red-100 group-hover:translate-x-1 transition-transform">
                            Pick →
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={submitting || !socketConnected}
                          onClick={() => handleChoice('BLUE')}
                          className="group flex items-center justify-between py-5 px-6 rounded-2xl bg-gradient-to-r from-[#172e6e] to-[#1d4ed8] hover:from-[#1e3a8a] hover:to-[#2563eb] disabled:opacity-50 disabled:cursor-not-allowed border border-blue-400/40 border-b-4 border-b-blue-950 active:border-b-2 active:translate-y-0.5 transition-all shadow-lg shadow-blue-950/50 cursor-pointer"
                        >
                          <div className="text-left">
                            <p className="text-2xl font-black tracking-wider text-white">
                              BLUE
                            </p>
                            <p className="text-xs text-blue-100/80 mt-0.5">
                              vs Red: {isDoubleRound ? '+12' : '+6'} • Both Blue: {isDoubleRound ? '-6 / -6' : '-3 / -3'}
                            </p>
                          </div>
                          <span className="text-xs font-mono px-3 py-1.5 rounded-xl bg-black/25 text-blue-100 group-hover:translate-x-1 transition-transform">
                            Pick →
                          </span>
                        </button>
                      </div>
                    )}

                    {/* Rezultatul ultimei runde terminate */}
                    {lastRound && (
                      <div className="rounded-2xl bg-slate-950/70 border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                        <span className="font-semibold text-slate-300">
                          Last round (R{lastRound.roundNumber}
                          {lastRound.multiplier === 2 ? ' • 2×' : ''}):
                        </span>
                        <div className="flex flex-wrap items-center gap-4">
                          <span>
                            <strong className="text-white">{game.player1Name}</strong>:{' '}
                            <span
                              className={
                                lastRound.player1Choice === 'RED'
                                  ? 'text-red-400 font-bold'
                                  : 'text-blue-400 font-bold'
                              }
                            >
                              {lastRound.player1Choice}
                            </span>{' '}
                            <span
                              className={`font-mono font-bold ${
                                lastRound.player1Score > 0
                                  ? 'text-emerald-400'
                                  : 'text-red-400'
                              }`}
                            >
                              ({formatSignedScore(lastRound.player1Score)})
                            </span>
                          </span>
                          <span className="text-slate-600">|</span>
                          <span>
                            <strong className="text-white">{game.player2Name}</strong>:{' '}
                            <span
                              className={
                                lastRound.player2Choice === 'RED'
                                  ? 'text-red-400 font-bold'
                                  : 'text-blue-400 font-bold'
                              }
                            >
                              {lastRound.player2Choice}
                            </span>{' '}
                            <span
                              className={`font-mono font-bold ${
                                lastRound.player2Score > 0
                                  ? 'text-emerald-400'
                                  : 'text-red-400'
                              }`}
                            >
                              ({formatSignedScore(lastRound.player2Score)})
                            </span>
                          </span>
                        </div>
                      </div>
                    )}

                    {socketError && (
                      <p className="text-xs sm:text-sm text-red-300 bg-red-950/60 border border-red-800/80 rounded-xl px-4 py-2.5">
                        {socketError}
                      </p>
                    )}
                  </div>
                ) : game.status === 'finished' ? (
                  <div
                    className={`rounded-3xl p-6 border backdrop-blur-md space-y-5 ${
                      myFinalResult === 'win'
                        ? 'bg-emerald-950/35 border-emerald-500/40'
                        : myFinalResult === 'lose'
                        ? 'bg-red-950/35 border-red-500/40'
                        : 'bg-slate-900/75 border-white/15'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                      <div>
                        <p className="text-xs uppercase tracking-[0.22em] text-slate-300 mb-1">
                          Final Result • Winning Condition: Score &gt; 0
                        </p>
                        <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                          {myFinalResult === 'win'
                            ? `You Won! (${formatSignedScore(myFinalScore)} pts)`
                            : myFinalResult === 'lose'
                            ? `You Lost (${formatSignedScore(myFinalScore)} pts)`
                            : p1Won && p2Won
                            ? 'Both Players Won!'
                            : !p1Won && !p2Won
                            ? 'Both Players Lost'
                            : p1Won
                            ? `${game.player1Name} Won!`
                            : `${game.player2Name} Won!`}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-300 mt-1">
                          {game.player1Name}:{' '}
                          <span className="font-mono font-bold text-white">
                            {formatSignedScore(game.player1Score)}
                          </span>{' '}
                          ({p1Won ? 'WIN' : 'LOSE'}) • {game.player2Name}:{' '}
                          <span className="font-mono font-bold text-white">
                            {formatSignedScore(game.player2Score)}
                          </span>{' '}
                          ({p2Won ? 'WIN' : 'LOSE'})
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <Link
                          href="/create"
                          className="py-3 px-5 rounded-2xl bg-gradient-to-r from-[#881616] to-[#b91c1c] hover:from-[#991b1b] hover:to-[#dc2626] border border-red-500/30 border-b-4 border-b-red-950 font-bold text-sm text-white transition"
                        >
                          Play New Match →
                        </Link>
                        <Link
                          href="/games"
                          className="py-3 px-5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-white/10 font-semibold text-sm text-slate-200 transition"
                        >
                          Browse Games
                        </Link>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-3xl p-5 sm:p-6 border backdrop-blur-md bg-slate-900/65 border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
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

                {/* TABEL ISTORIC RUNDE TRECUTE + SCOR TOTAL */}
                {(game.status === 'ongoing' || game.status === 'finished') && (
                  <div className="rounded-3xl bg-slate-900/65 border border-white/10 overflow-hidden">
                    <div className="px-5 py-3.5 bg-slate-950/60 border-b border-white/10 flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-300">
                        Round History
                      </h3>
                      <span className="text-xs font-mono text-slate-400">
                        {rounds.length} / {TOTAL_ROUNDS} rounds played
                      </span>
                    </div>

                    {rounds.length === 0 ? (
                      <p className="px-5 py-6 text-center text-sm text-slate-400">
                        No completed rounds yet. Round 1 results will appear here once both players pick a color.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                          <thead>
                            <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/35">
                              <th className="py-3 px-5">Round</th>
                              <th className="py-3 px-5 text-red-300">
                                {game.player1Name} (P1)
                              </th>
                              <th className="py-3 px-5 text-blue-300">
                                {game.player2Name} (P2)
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {rounds.map((r) => (
                              <tr
                                key={r.roundNumber}
                                className="hover:bg-white/[0.03] transition"
                              >
                                <td className="py-2.5 px-5 font-mono text-slate-300">
                                  <span>R{r.roundNumber}</span>
                                  {r.multiplier === 2 && (
                                    <span className="ml-2 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-300">
                                      2×
                                    </span>
                                  )}
                                </td>
                                <td className="py-2.5 px-5">
                                  <div className="flex items-center gap-2.5">
                                    <span
                                      className={`text-xs font-bold px-2 py-0.5 rounded-md border ${
                                        r.player1Choice === 'RED'
                                          ? 'bg-red-500/20 border-red-500/40 text-red-300'
                                          : 'bg-blue-500/20 border-blue-500/40 text-blue-300'
                                      }`}
                                    >
                                      {r.player1Choice}
                                    </span>
                                    <span
                                      className={`font-mono font-bold ${
                                        r.player1Score > 0
                                          ? 'text-emerald-400'
                                          : 'text-red-400'
                                      }`}
                                    >
                                      {formatSignedScore(r.player1Score)}
                                    </span>
                                  </div>
                                </td>
                                <td className="py-2.5 px-5">
                                  <div className="flex items-center gap-2.5">
                                    <span
                                      className={`text-xs font-bold px-2 py-0.5 rounded-md border ${
                                        r.player2Choice === 'RED'
                                          ? 'bg-red-500/20 border-red-500/40 text-red-300'
                                          : 'bg-blue-500/20 border-blue-500/40 text-blue-300'
                                      }`}
                                    >
                                      {r.player2Choice}
                                    </span>
                                    <span
                                      className={`font-mono font-bold ${
                                        r.player2Score > 0
                                          ? 'text-emerald-400'
                                          : 'text-red-400'
                                      }`}
                                    >
                                      {formatSignedScore(r.player2Score)}
                                    </span>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot>
                            <tr className="border-t border-white/15 bg-slate-950/60 font-bold">
                              <td className="py-3 px-5 uppercase text-xs tracking-wider text-slate-300">
                                Total Score
                              </td>
                              <td
                                className={`py-3 px-5 font-mono text-base ${
                                  game.player1Score > 0
                                    ? 'text-emerald-400'
                                    : game.player1Score < 0
                                    ? 'text-red-400'
                                    : 'text-white'
                                }`}
                              >
                                {formatSignedScore(game.player1Score)}
                              </td>
                              <td
                                className={`py-3 px-5 font-mono text-base ${
                                  game.player2Score > 0
                                    ? 'text-emerald-400'
                                    : game.player2Score < 0
                                    ? 'text-red-400'
                                    : 'text-white'
                                }`}
                              >
                                {formatSignedScore(game.player2Score)}
                              </td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}