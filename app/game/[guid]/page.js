'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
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
  const router = useRouter();
  const guid = params?.guid;

  const socketRef = useRef(null);

  const [game, setGame] = useState(null);
  const [playerRole, setPlayerRole] = useState(null);
  const [myChoice, setMyChoice] = useState(null);
  const [hoveredColor, setHoveredColor] = useState(null);
  const [lastRound, setLastRound] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [requestingRematch, setRequestingRematch] = useState(false);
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

  // Incarcare initiala din REST API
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

  // Conexiune Socket.IO pentru jocul live pe 10 runde + rematch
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
        setHoveredColor(null);
        setSubmitting(false);
      }
    });

    socket.on('choice_confirmed', (payload) => {
      if (payload?.choice) {
        setMyChoice(payload.choice);
      }
      setHoveredColor(null);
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
      setHoveredColor(null);
      setSubmitting(false);
      setSocketError('');
    });

    socket.on('round_started', (payload) => {
      if (payload?.game) {
        setGame(payload.game);
      }
      setMyChoice(null);
      setHoveredColor(null);
      setSubmitting(false);
    });

    socket.on('game_finished', (payload) => {
      if (payload?.game) {
        setGame(payload.game);
      }
      setMyChoice(null);
      setHoveredColor(null);
      setSubmitting(false);
    });

    // Cand unul dintre jucatori apasa Play Again / Play Tiebreaker, ambii trec automat in noul meci
    socket.on('rematch_created', (payload) => {
      if (!payload?.newGuid) return;
      const currentRole = sessionStorage.getItem(`redblue_role_${guid}`);
      if (currentRole === 'player1' || currentRole === 'player2') {
        sessionStorage.setItem(`redblue_role_${payload.newGuid}`, currentRole);
      }
      router.push(`/game/${payload.newGuid}`);
    });

    socket.on('game_error', (payload) => {
      setSocketError(payload?.message || 'Something went wrong.');
      setSubmitting(false);
      setRequestingRematch(false);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [guid, router]);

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

  async function handleCopyCode() {
    if (!game?.code) return;
    await navigator.clipboard.writeText(game.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleSelectRole(role) {
    if (!guid) return;
    sessionStorage.setItem(`redblue_role_${guid}`, role);
    setPlayerRole(role);
    setSocketError('');
    if (socketRef.current) {
      socketRef.current.emit('join_game', { guid, playerRole: role });
    }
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
  const roundsByNumber = new Map(rounds.map((r) => [r.roundNumber, r]));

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

  const canPick =
    game?.status === 'ongoing' &&
    Boolean(playerRole) &&
    !hasMyChoice &&
    !submitting &&
    socketConnected;

  function handleChoice(choice) {
    if (!socketRef.current || !guid || !canPick) return;
    setSubmitting(true);
    setSocketError('');
    socketRef.current.emit('submit_choice', {
      guid,
      playerRole,
      choice,
    });
  }

  function handleRematch() {
    if (!socketRef.current || !guid || requestingRematch || !socketConnected) return;
    setRequestingRematch(true);
    setSocketError('');
    socketRef.current.emit('request_rematch', { guid });
  }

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

  const p1Won =
    game?.player1Result === 'win' ||
    (game?.status === 'finished' && game.player1Score > 0);
  const p2Won =
    game?.player2Result === 'win' ||
    (game?.status === 'finished' && game.player2Score > 0);

  const isTie =
    game?.status === 'finished' && game.player1Score === game.player2Score;

  // Stare vizuala pentru cele doua jumatati ale Yin-Yang-ului
  const redHighlighted = myChoice === 'RED' || (canPick && hoveredColor === 'RED');
  const blueHighlighted = myChoice === 'BLUE' || (canPick && hoveredColor === 'BLUE');
  const redDimmed = myChoice === 'BLUE' || (canPick && hoveredColor === 'BLUE');
  const blueDimmed = myChoice === 'RED' || (canPick && hoveredColor === 'RED');

  return (
    <main className="min-h-screen lg:h-screen bg-gradient-to-br from-[#5c0f1b] via-[#121124] to-[#102a66] text-white flex flex-col p-3 sm:p-4 relative overflow-hidden">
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

        <div className="flex-1 min-h-0 flex flex-col px-5 py-4 sm:px-7 sm:py-5">
          {/* Header compact */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-white/10 shrink-0">
            <div className="flex items-center gap-3.5">
              <Link
                href="/"
                className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-white/10 text-xs sm:text-sm text-slate-300 hover:text-white transition"
              >
                <svg
                  viewBox="0 0 100 100"
                  className="w-6 h-6 transition-transform duration-500 group-hover:rotate-180"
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
                <h1 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">
                  {loading
                    ? 'Loading room...'
                    : !game
                    ? 'Game Room'
                    : isExpired
                    ? 'Session Expired'
                    : game.status === 'finished'
                    ? isTie
                      ? "It's a Draw!"
                      : 'Match Completed'
                    : `Round ${game.currentRound} of ${TOTAL_ROUNDS}`}
                </h1>
              </div>
            </div>

            {game && (
              <div className="flex flex-wrap items-center gap-2.5">
                {/* Status Live */}
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/10 text-[11px] font-semibold uppercase tracking-wider text-slate-200">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isExpired
                        ? 'bg-red-500'
                        : game.status === 'ongoing'
                        ? socketConnected
                          ? 'bg-emerald-400'
                          : 'bg-amber-400 animate-pulse'
                        : game.status === 'waiting'
                        ? 'bg-amber-400 animate-pulse'
                        : 'bg-blue-400'
                    }`}
                  />
                  <span>
                    {isExpired
                      ? 'Expired'
                      : game.status === 'waiting'
                      ? 'Waiting'
                      : game.status === 'ongoing'
                      ? socketConnected
                        ? 'Live'
                        : 'Connecting'
                      : 'Finished'}
                  </span>
                </div>

                {/* Cod camera + Copy */}
                <div
                  className={`flex items-center gap-2 bg-slate-900/85 border rounded-xl px-3 py-1.5 ${
                    isExpired ? 'border-red-900/70 opacity-70' : 'border-white/15'
                  }`}
                >
                  <span className="text-[10px] uppercase tracking-wider text-slate-400">
                    Code
                  </span>
                  <span
                    className={`font-mono font-bold tracking-[0.18em] text-xs sm:text-sm ${
                      isExpired ? 'line-through text-slate-500' : 'text-white'
                    }`}
                  >
                    {game.code}
                  </span>
                  {!isExpired && (
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className={`text-xs px-2.5 py-0.5 rounded-lg font-semibold transition cursor-pointer ${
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
          <div className="flex-1 min-h-0 flex flex-col justify-between gap-4 pt-4">
            {loading ? (
              <div className="flex-1 flex items-center justify-center">
                <p className="text-slate-300 animate-pulse text-sm">
                  Connecting to match room...
                </p>
              </div>
            ) : error ? (
              <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto text-center space-y-5">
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
              <>
                {/* BANDA DE SUS: Cele 10 runde cu scorurile fiecarui jucator integrate compact */}
                <div className="shrink-0 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] uppercase tracking-[0.16em] text-slate-400">
                    <div className="flex items-center gap-3">
                      <span>Rounds</span>
                      {rounds.length > 0 && (
                        <span className="normal-case tracking-normal text-slate-400/90 flex items-center gap-2">
                          <span>•</span>
                          <span className="text-red-300/90">Top: {game.player1Name}</span>
                          <span>/</span>
                          <span className="text-blue-300/90">
                            Bottom: {game.player2Name || 'P2'}
                          </span>
                        </span>
                      )}
                    </div>
                    <span className="text-amber-400/90 font-semibold">
                      R9–R10 • 2×
                    </span>
                  </div>

                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 sm:gap-2">
                    {Array.from({ length: TOTAL_ROUNDS }).map((_, idx) => {
                      const roundNum = idx + 1;
                      const roundData = roundsByNumber.get(roundNum);
                      const isCurrent =
                        game.status === 'ongoing' && roundNum === game.currentRound;
                      const isDouble = roundNum >= 9;

                      return (
                        <div
                          key={roundNum}
                          title={
                            roundData
                              ? `Round ${roundNum}: ${game.player1Name} ${roundData.player1Choice} (${formatSignedScore(
                                  roundData.player1Score
                                )}) vs ${game.player2Name} ${roundData.player2Choice} (${formatSignedScore(
                                  roundData.player2Score
                                )})`
                              : `Round ${roundNum}${isDouble ? ' (2× points)' : ''}`
                          }
                          className={`rounded-xl px-2 py-1.5 border transition-all flex flex-col justify-between min-h-[58px] ${
                            isCurrent
                              ? 'bg-gradient-to-br from-[#991b1b]/80 to-[#1e3a8a]/80 border-white/50 text-white shadow-lg'
                              : roundData
                              ? 'bg-slate-900/85 border-white/15'
                              : isDouble
                              ? 'bg-amber-950/20 border-amber-500/25 text-amber-300/70'
                              : 'bg-slate-900/50 border-white/10 text-slate-500'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] font-mono font-bold">
                            <span className={isCurrent ? 'text-white' : 'text-slate-400'}>
                              R{roundNum}
                            </span>
                            {isDouble && (
                              <span className="text-[9px] text-amber-400">2×</span>
                            )}
                          </div>

                          {roundData ? (
                            <div className="mt-1 space-y-0.5 font-mono text-[11px] leading-tight">
                              <div className="flex items-center justify-between">
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    roundData.player1Choice === 'RED'
                                      ? 'bg-red-500'
                                      : 'bg-blue-400'
                                  }`}
                                />
                                <span
                                  className={`font-bold ${
                                    roundData.player1Score > 0
                                      ? 'text-emerald-400'
                                      : 'text-red-400'
                                  }`}
                                >
                                  {formatSignedScore(roundData.player1Score)}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    roundData.player2Choice === 'RED'
                                      ? 'bg-red-500'
                                      : 'bg-blue-400'
                                  }`}
                                />
                                <span
                                  className={`font-bold ${
                                    roundData.player2Score > 0
                                      ? 'text-emerald-400'
                                      : 'text-red-400'
                                  }`}
                                >
                                  {formatSignedScore(roundData.player2Score)}
                                </span>
                              </div>
                            </div>
                          ) : (
                            <div className="flex-1 flex items-center justify-center">
                              <span
                                className={`text-[10px] font-mono ${
                                  isCurrent ? 'text-white/90 font-bold' : 'text-slate-600'
                                }`}
                              >
                                {isCurrent ? 'NOW' : '—'}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* ARENA CENTRALA: Player 1 (stanga) | Yin-Yang / Status (mijloc) | Player 2 (dreapta) */}
                <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center py-2">
                  {/* STANGA: Card Player 1 */}
                  <div className="lg:col-span-4">
                    <div
                      className={`rounded-3xl bg-slate-900/75 border shadow-xl overflow-hidden transition ${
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
                            {game.player1HasChosen ? 'Ready' : 'Picking...'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[11px] text-green-400 font-medium">
                            <span className="h-2 w-2 rounded-full bg-green-400" />
                            Ready
                          </span>
                        )}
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

                        <div className="shrink-0 text-center px-5 py-3 rounded-2xl bg-slate-950/85 border border-red-500/25 min-w-[96px]">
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
                  </div>

                  {/* MIJLOC: Selectorul interactiv Yin-Yang / Waiting / Finished */}
                  <div className="lg:col-span-4 flex flex-col items-center justify-center text-center">
                    {isExpired ? (
                      <div className="w-full rounded-3xl p-6 border bg-red-950/35 border-red-800/70 space-y-4">
                        <div>
                          <p className="text-lg font-bold text-red-300">
                            Room code expired
                          </p>
                          <p className="text-xs sm:text-sm text-slate-300 mt-1">
                            No second player joined within 10 minutes.
                          </p>
                        </div>
                        <Link
                          href="/create"
                          className="inline-block w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#881616] to-[#b91c1c] hover:from-[#991b1b] hover:to-[#dc2626] border border-red-500/30 border-b-4 border-b-red-950 font-bold text-sm text-white transition"
                        >
                          Generate New Code →
                        </Link>
                      </div>
                    ) : game.status === 'waiting' ? (
                      <div className="w-full rounded-3xl p-6 border bg-slate-900/70 border-white/10 space-y-4">
                        <div className="mx-auto w-16 h-16 rounded-full bg-slate-950/80 border border-white/10 flex items-center justify-center">
                          <svg
                            viewBox="0 0 100 100"
                            className="w-12 h-12 animate-[spin_10s_linear_infinite]"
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
                        </div>

                        <div>
                          <p className="text-sm font-bold text-white">
                            Waiting for Player 2...
                          </p>
                          <p className="text-xs text-slate-400 mt-1">
                            Share code{' '}
                            <span className="font-mono font-bold text-white tracking-widest">
                              {game.code}
                            </span>{' '}
                            to begin.
                          </p>
                        </div>

                        {secondsLeft !== null && (
                          <div className="space-y-2 bg-slate-950/75 border border-white/10 rounded-2xl px-4 py-3">
                            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-400">
                              <span>Expires in</span>
                              <span
                                className={`font-mono text-base font-black ${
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
                      <div className="w-full flex flex-col items-center gap-4">
                        {/* Badge runda curenta */}
                        <div className="flex items-center gap-2">
                          <span className="px-3.5 py-1 rounded-full bg-slate-900/85 border border-white/10 text-xs font-bold uppercase tracking-[0.2em] text-slate-200">
                            Round {game.currentRound} / {TOTAL_ROUNDS}
                          </span>
                          {isDoubleRound && (
                            <span className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 text-xs font-bold uppercase tracking-wider">
                              2×
                            </span>
                          )}
                        </div>

                        {/* Daca tab-ul nu are rol salvat */}
                        {!playerRole ? (
                          <div className="w-full rounded-3xl bg-slate-900/80 border border-white/15 p-5 space-y-3">
                            <p className="text-sm text-slate-300">
                              Select your seat to play:
                            </p>
                            <div className="flex flex-col sm:flex-row justify-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => handleSelectRole('player1')}
                                className="px-4 py-2.5 rounded-xl bg-red-900/60 hover:bg-red-800/80 border border-red-500/40 text-xs font-bold text-red-100 cursor-pointer transition"
                              >
                                {game.player1Name} (P1)
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSelectRole('player2')}
                                className="px-4 py-2.5 rounded-xl bg-blue-900/60 hover:bg-blue-800/80 border border-blue-500/40 text-xs font-bold text-blue-100 cursor-pointer transition"
                              >
                                {game.player2Name} (P2)
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            {/* SELECTOR INTERACTIV YIN-YANG (RED stanga / BLUE dreapta) */}
                            <div className="flex items-center justify-center gap-3 sm:gap-5 select-none">
                              {/* Eticheta interactiva RED */}
                              <button
                                type="button"
                                disabled={!canPick}
                                onClick={() => handleChoice('RED')}
                                onMouseEnter={() => canPick && setHoveredColor('RED')}
                                onMouseLeave={() => setHoveredColor(null)}
                                className={`text-sm sm:text-base font-black uppercase tracking-[0.22em] transition-all ${
                                  canPick ? 'cursor-pointer' : 'cursor-default'
                                } ${
                                  redHighlighted
                                    ? 'text-red-400 scale-110 drop-shadow-[0_0_12px_rgba(239,68,68,0.65)]'
                                    : redDimmed
                                    ? 'text-slate-600'
                                    : 'text-red-400/80 hover:text-red-300'
                                }`}
                              >
                                RED
                              </button>

                              {/* Emblema Yin-Yang impartita in 2 butoane reale */}
                              <div
                                className={`relative p-2 rounded-full bg-slate-950/85 border transition-all duration-300 ${
                                  redHighlighted
                                    ? 'border-red-500/60 shadow-[0_0_45px_rgba(220,38,38,0.45)]'
                                    : blueHighlighted
                                    ? 'border-blue-500/60 shadow-[0_0_45px_rgba(37,99,235,0.45)]'
                                    : 'border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.65)]'
                                }`}
                              >
                                <svg
                                  viewBox="0 0 100 100"
                                  className="w-44 h-44 sm:w-52 sm:h-52 overflow-visible"
                                  aria-label="Choose RED or BLUE"
                                >
                                  <defs>
                                    <linearGradient id="yyRedGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                      <stop offset="0%" stopColor="#dc2626" />
                                      <stop offset="100%" stopColor="#881616" />
                                    </linearGradient>
                                    <linearGradient id="yyRedActive" x1="0%" y1="0%" x2="100%" y2="100%">
                                      <stop offset="0%" stopColor="#ef4444" />
                                      <stop offset="100%" stopColor="#b91c1c" />
                                    </linearGradient>
                                    <linearGradient id="yyBlueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                      <stop offset="0%" stopColor="#2563eb" />
                                      <stop offset="100%" stopColor="#172e6e" />
                                    </linearGradient>
                                    <linearGradient id="yyBlueActive" x1="0%" y1="0%" x2="100%" y2="100%">
                                      <stop offset="0%" stopColor="#3b82f6" />
                                      <stop offset="100%" stopColor="#1d4ed8" />
                                    </linearGradient>
                                  </defs>

                                  {/* Jumatatea ROSIE (click -> RED) */}
                                  <g
                                    role="button"
                                    tabIndex={canPick ? 0 : -1}
                                    aria-label="Choose RED"
                                    onClick={() => handleChoice('RED')}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        handleChoice('RED');
                                      }
                                    }}
                                    onMouseEnter={() => canPick && setHoveredColor('RED')}
                                    onMouseLeave={() => setHoveredColor(null)}
                                    className={`transition-opacity duration-200 outline-none ${
                                      canPick ? 'cursor-pointer' : 'cursor-default'
                                    }`}
                                    style={{ opacity: redDimmed ? 0.35 : 1 }}
                                  >
                                    <path
                                      d="M 50 2 A 48 48 0 0 0 50 98 A 24 24 0 0 1 50 50 A 24 24 0 0 0 50 2 Z"
                                      fill={redHighlighted ? 'url(#yyRedActive)' : 'url(#yyRedGrad)'}
                                    />
                                    <circle
                                      cx="50"
                                      cy="26"
                                      r="7"
                                      fill={blueHighlighted ? '#3b82f6' : '#1e3a8a'}
                                    />
                                  </g>

                                  {/* Jumatatea ALBASTRA (click -> BLUE) */}
                                  <g
                                    role="button"
                                    tabIndex={canPick ? 0 : -1}
                                    aria-label="Choose BLUE"
                                    onClick={() => handleChoice('BLUE')}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        handleChoice('BLUE');
                                      }
                                    }}
                                    onMouseEnter={() => canPick && setHoveredColor('BLUE')}
                                    onMouseLeave={() => setHoveredColor(null)}
                                    className={`transition-opacity duration-200 outline-none ${
                                      canPick ? 'cursor-pointer' : 'cursor-default'
                                    }`}
                                    style={{ opacity: blueDimmed ? 0.35 : 1 }}
                                  >
                                    <path
                                      d="M 50 2 A 48 48 0 0 1 50 98 A 24 24 0 0 1 50 50 A 24 24 0 0 0 50 2 Z"
                                      fill={blueHighlighted ? 'url(#yyBlueActive)' : 'url(#yyBlueGrad)'}
                                    />
                                    <circle
                                      cx="50"
                                      cy="74"
                                      r="7"
                                      fill={redHighlighted ? '#ef4444' : '#991b1b'}
                                    />
                                  </g>

                                  {/* Contur exterior fin */}
                                  <circle
                                    cx="50"
                                    cy="50"
                                    r="48"
                                    fill="none"
                                    stroke="#0f172a"
                                    strokeWidth="2.5"
                                    className="pointer-events-none"
                                  />
                                </svg>
                              </div>

                              {/* Eticheta interactiva BLUE */}
                              <button
                                type="button"
                                disabled={!canPick}
                                onClick={() => handleChoice('BLUE')}
                                onMouseEnter={() => canPick && setHoveredColor('BLUE')}
                                onMouseLeave={() => setHoveredColor(null)}
                                className={`text-sm sm:text-base font-black uppercase tracking-[0.22em] transition-all ${
                                  canPick ? 'cursor-pointer' : 'cursor-default'
                                } ${
                                  blueHighlighted
                                    ? 'text-blue-400 scale-110 drop-shadow-[0_0_12px_rgba(59,130,246,0.65)]'
                                    : blueDimmed
                                    ? 'text-slate-600'
                                    : 'text-blue-400/80 hover:text-blue-300'
                                }`}
                              >
                                BLUE
                              </button>
                            </div>

                            {/* Mesaj compact sub Yin-Yang */}
                            <div className="min-h-[38px] flex flex-col items-center justify-center">
                              {hasMyChoice ? (
                                <p className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/85 border border-white/10 text-xs font-semibold text-slate-200">
                                  <span
                                    className={
                                      myChoice === 'RED'
                                        ? 'text-red-400 font-black'
                                        : myChoice === 'BLUE'
                                        ? 'text-blue-400 font-black'
                                        : 'text-emerald-400 font-black'
                                    }
                                  >
                                    {myChoice || 'LOCKED'}
                                  </span>
                                  <span className="text-slate-500">•</span>
                                  <span className="text-slate-300 animate-pulse">
                                    Waiting for {opponentName}...
                                  </span>
                                </p>
                              ) : opponentHasChosen ? (
                                <p className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-950/50 border border-amber-500/35 text-xs font-semibold text-amber-300">
                                  <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                                  {opponentName} picked — your turn!
                                </p>
                              ) : (
                                <p className="text-xs text-slate-400">
                                  Pick <span className="text-red-400 font-bold">RED</span> or{' '}
                                  <span className="text-blue-400 font-bold">BLUE</span>
                                </p>
                              )}
                            </div>
                          </>
                        )}

                        {socketError && (
                          <p className="text-xs text-red-300 bg-red-950/60 border border-red-800/80 rounded-xl px-4 py-2">
                            {socketError}
                          </p>
                        )}
                      </div>
                    ) : game.status === 'finished' ? (
                      <div
                        className={`w-full rounded-3xl p-6 border backdrop-blur-md space-y-4 ${
                          isTie
                            ? 'bg-amber-950/35 border-amber-400/45'
                            : myFinalResult === 'win'
                            ? 'bg-emerald-950/40 border-emerald-500/45'
                            : myFinalResult === 'lose'
                            ? 'bg-red-950/40 border-red-500/45'
                            : 'bg-slate-900/80 border-white/15'
                        }`}
                      >
                        <div>
                          <p
                            className={`text-[11px] uppercase tracking-[0.22em] ${
                              isTie ? 'text-amber-300' : 'text-slate-300'
                            }`}
                          >
                            {isTie ? 'Final Result • Tie' : 'Final Result'}
                          </p>

                          <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
                            {isTie
                              ? "It's a draw!"
                              : myFinalResult === 'win'
                              ? 'You won!'
                              : myFinalResult === 'lose'
                              ? 'You lost'
                              : p1Won && p2Won
                              ? 'Both Won!'
                              : !p1Won && !p2Won
                              ? 'Both lost'
                              : p1Won
                              ? `${game.player1Name} Won!`
                              : `${game.player2Name} Won!`}
                          </h2>

                          {isTie ? (
                            <p className="text-xs sm:text-sm text-slate-200 mt-1.5 leading-relaxed">
                              {p1Won && p2Won
                                ? `Both players won with ${formatSignedScore(
                                    game.player1Score
                                  )} pts. Play again to break the tie!`
                                : `Both players lost with ${formatSignedScore(
                                    game.player1Score
                                  )} pts. Ready for a rematch?`}
                            </p>
                          ) : (
                            myFinalScore !== null && (
                              <p className="text-sm font-mono font-bold text-slate-200 mt-1">
                                Final score: {formatSignedScore(myFinalScore)}
                              </p>
                            )
                          )}
                        </div>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
                          {playerRole ? (
                            <button
                              type="button"
                              disabled={requestingRematch || !socketConnected}
                              onClick={handleRematch}
                              className={`w-full sm:w-auto py-3 px-5 rounded-2xl border border-b-4 active:border-b-2 active:translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-xs sm:text-sm text-white transition cursor-pointer ${
                                isTie
                                  ? 'bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 border-amber-300/40 border-b-amber-900'
                                  : 'bg-gradient-to-r from-[#881616] to-[#b91c1c] hover:from-[#991b1b] hover:to-[#dc2626] border-red-500/30 border-b-red-950'
                              }`}
                            >
                              {requestingRematch
                                ? 'Starting...'
                                : isTie
                                ? 'Play tiebreaker ↻'
                                : 'Play again ↻'}
                            </button>
                          ) : (
                            <Link
                              href="/create"
                              className="w-full sm:w-auto py-3 px-5 rounded-2xl bg-gradient-to-r from-[#881616] to-[#b91c1c] hover:from-[#991b1b] hover:to-[#dc2626] border border-red-500/30 border-b-4 border-b-red-950 font-bold text-xs sm:text-sm text-white transition"
                            >
                              New match →
                            </Link>
                          )}

                          <Link
                            href="/games"
                            className="w-full sm:w-auto py-3 px-5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-white/10 font-semibold text-xs sm:text-sm text-slate-200 transition"
                          >
                            Browse games
                          </Link>
                        </div>

                        {socketError && (
                          <p className="text-xs text-red-300 bg-red-950/60 border border-red-800/80 rounded-xl px-4 py-2">
                            {socketError}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="w-full rounded-3xl p-6 border bg-slate-900/70 border-white/10 space-y-3">
                        <p className="text-sm text-slate-300">
                          Status:{' '}
                          <span className="text-white font-bold uppercase">
                            {game.status}
                          </span>
                        </p>
                        <Link
                          href="/create"
                          className="inline-block py-2.5 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs font-semibold transition"
                        >
                          Start new match →
                        </Link>
                      </div>
                    )}
                  </div>

                  {/* DREAPTA: Card Player 2 */}
                  <div className="lg:col-span-4">
                    <div
                      className={`rounded-3xl bg-slate-900/75 border shadow-xl overflow-hidden transition ${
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
                            {game.player2HasChosen ? 'Ready' : 'Picking...'}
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
                              (isExpired ? 'No opponent' : 'Waiting...')}
                          </p>
                        </div>

                        <div className="shrink-0 text-center px-5 py-3 rounded-2xl bg-slate-950/85 border border-blue-500/25 min-w-[96px]">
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
                </div>

                {/* Banda discreta jos doar pentru ultimul rezultat al rundei (fara tabel) */}
                <div className="shrink-0 min-h-[36px] flex items-center justify-center">
                  {lastRound && game.status === 'ongoing' && (
                    <div className="inline-flex flex-wrap items-center justify-center gap-3 px-4 py-1.5 rounded-full bg-slate-900/70 border border-white/10 text-xs">
                      <span className="text-slate-400 font-mono">
                        R{lastRound.roundNumber}
                        {lastRound.multiplier === 2 ? ' (2×)' : ''}:
                      </span>
                      <span>
                        <strong className="text-white">{game.player1Name}</strong>{' '}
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
                          {formatSignedScore(lastRound.player1Score)}
                        </span>
                      </span>
                      <span className="text-slate-600">|</span>
                      <span>
                        <strong className="text-white">{game.player2Name}</strong>{' '}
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
                          {formatSignedScore(lastRound.player2Score)}
                        </span>
                      </span>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}