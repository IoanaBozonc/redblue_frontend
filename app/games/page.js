'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function GamesListPage() {
  // Stare pentru lista de jocuri, filtre si paginare
  const [games, setGames] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalGames, setTotalGames] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [codeSearch, setCodeSearch] = useState('');
  const [appliedCode, setAppliedCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 6 jocuri pe pagina (3 randuri x 2 coloane pe desktop) ca sa incapa fara scroll
  const pageSize = 6;

  // Aduce lista de jocuri din backend cu filtre si paginare
  async function fetchGames(currentPage, currentStatus, currentCode) {
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        pageSize: String(pageSize),
      });

      if (currentStatus) {
        params.append('status', currentStatus);
      }
      if (currentCode) {
        params.append('code', currentCode);
      }

      const response = await fetch(`http://localhost:5000/api/games?${params.toString()}`);
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Could not load the games list.');
        return;
      }

      setGames(data.games || []);
      setTotalGames(data.totalGames || 0);
      setTotalPages(Math.max(data.totalPages || 1, 1));
    } catch (err) {
      setError('Could not connect to the server. Make sure the backend is running on port 5000.');
    } finally {
      setLoading(false);
    }
  }

  // Reincarca lista cand se schimba pagina, statusul sau codul cautat
  useEffect(() => {
    fetchGames(page, statusFilter, appliedCode);
  }, [page, statusFilter, appliedCode]);

  // Schimba filtrul de status si revine la pagina 1
  function handleStatusChange(newStatus) {
    setStatusFilter(newStatus);
    setPage(1);
  }

  // Aplica cautarea dupa cod si reseteaza la prima pagina
  function handleSearchSubmit(e) {
    e.preventDefault();
    setAppliedCode(codeSearch.trim().toUpperCase());
    setPage(1);
  }

  // Reseteaza toate filtrele
  function handleResetFilters() {
    setStatusFilter('');
    setCodeSearch('');
    setAppliedCode('');
    setPage(1);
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
        {/* Linie fina de accent sus */}
        <div className="h-1.5 w-full shrink-0 bg-gradient-to-r from-[#991b1b] via-slate-600 to-[#1e3a8a]" />

        <div className="flex-1 min-h-0 flex flex-col px-5 py-4 sm:px-8 sm:py-6">
          {/* Header compact pe un singur rand */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b border-white/10 shrink-0">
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
                  Game Lobby
                </p>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                  Browse games
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/75 border border-white/10 text-xs text-slate-300">
                <span>Total found:</span>
                <span className="font-mono font-bold text-white">{totalGames}</span>
              </div>

              <button
                type="button"
                onClick={() => fetchGames(page, statusFilter, appliedCode)}
                className="px-4 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/10 hover:border-white/20 text-xs font-semibold text-slate-200 transition cursor-pointer"
              >
                ↻ Refresh
              </button>
            </div>
          </div>

          {/* Filtre de status si cautare dupa cod */}
          <div className="flex flex-col md:flex-row md:items-center gap-3 justify-between mb-5 shrink-0">
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'All', value: '' },
                { label: 'Waiting', value: 'waiting' },
                { label: 'Ongoing', value: 'ongoing' },
                { label: 'Finished', value: 'finished' },
                { label: 'Expired', value: 'expired' },
              ].map((option) => (
                <button
                  key={option.label}
                  type="button"
                  onClick={() => handleStatusChange(option.value)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                    statusFilter === option.value
                      ? 'bg-gradient-to-r from-[#172e6e] to-[#1d4ed8] border-blue-400/40 text-white shadow-md shadow-blue-950/60'
                      : 'bg-slate-900/70 border-white/10 text-slate-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <input
                type="text"
                maxLength={9}
                value={codeSearch}
                onChange={(e) => setCodeSearch(e.target.value.toUpperCase())}
                placeholder="Search code..."
                className="w-44 px-3.5 py-2 rounded-xl bg-slate-950/80 border border-white/15 text-xs font-mono tracking-widest uppercase text-white placeholder-slate-500 focus:outline-none focus:border-blue-400 transition"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-white/10 text-xs font-semibold transition cursor-pointer"
              >
                Search
              </button>
              {(statusFilter || appliedCode) && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-3.5 py-2 rounded-xl bg-slate-900/70 border border-white/10 hover:border-white/25 text-xs text-slate-400 hover:text-white transition cursor-pointer"
                >
                  Reset
                </button>
              )}
            </form>
          </div>

          {/* Zona centrala cu jocurile (umple spatiul disponibil, fara scroll pe pagina) */}
          <div className="flex-1 min-h-0 overflow-y-auto flex flex-col justify-center">
            {loading ? (
              <div className="text-center py-12">
                <p className="text-slate-400 animate-pulse text-sm">Loading games...</p>
              </div>
            ) : error ? (
              <p className="text-sm text-red-300 bg-red-950/50 border border-red-800/70 rounded-2xl px-4 py-3.5 text-center max-w-xl mx-auto">
                {error}
              </p>
            ) : games.length === 0 ? (
              <div className="text-center py-12 px-6 bg-slate-900/50 border border-white/10 rounded-2xl max-w-md mx-auto w-full">
                <p className="text-slate-300 text-sm mb-5">No games match your filters.</p>
                <Link
                  href="/create"
                  className="inline-block px-6 py-3 rounded-xl bg-gradient-to-r from-[#881616] to-[#b91c1c] hover:from-[#991b1b] hover:to-[#dc2626] border border-red-500/30 border-b-4 border-b-red-950 active:border-b-2 active:translate-y-0.5 text-sm font-bold transition-all shadow-lg shadow-red-950/50"
                >
                  Start new game
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 my-auto">
                {games.map((game) => (
                  <div
                    key={game.guid || game._id}
                    className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 hover:bg-slate-900/90 border border-white/10 hover:border-white/20 rounded-2xl px-5 py-4 transition-all"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono font-bold tracking-[0.18em] text-base text-white">
                          {game.code}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider border ${
                            game.status === 'ongoing'
                              ? 'bg-green-950/70 text-green-400 border-green-700/70'
                              : game.status === 'waiting'
                              ? 'bg-amber-950/70 text-amber-400 border-amber-700/70'
                              : game.status === 'expired'
                              ? 'bg-red-950/70 text-red-400 border-red-800/70'
                              : 'bg-slate-900/90 text-slate-400 border-slate-700'
                          }`}
                        >
                          {game.status}
                        </span>
                        <span className="text-xs text-slate-400">
                          Round {game.currentRound}
                        </span>
                      </div>

                      <p className="text-sm text-slate-300 truncate">
                        <span className="text-red-400 font-semibold">{game.player1Name}</span>
                        <span className="text-slate-500 mx-2 font-mono text-xs">VS</span>
                        <span
                          className={
                            game.player2Name
                              ? 'text-blue-400 font-semibold'
                              : 'text-slate-500 italic'
                          }
                        >
                          {game.player2Name ||
                            (game.status === 'expired'
                              ? 'No opponent joined'
                              : 'Waiting for player...')}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {game.status === 'waiting' && (
                        <Link
                          href={`/join?code=${encodeURIComponent(game.code)}`}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#172e6e] to-[#1d4ed8] hover:from-[#1e3a8a] hover:to-[#2563eb] border border-blue-400/30 border-b-2 border-b-blue-950 active:translate-y-0.5 text-xs font-bold text-white shadow-md shadow-blue-950/50 transition-all"
                        >
                          <span>Join</span>
                          <span>→</span>
                        </Link>
                      )}

                      <Link
                        href={`/game/${game.guid}`}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-white/10 text-xs font-semibold text-slate-100 transition"
                      >
                        <span>Open room</span>
                        <span className="group-hover:translate-x-0.5 transition-transform">→</span>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Controale pentru paginare fixate jos */}
          {!loading && !error && totalGames > 0 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/10 shrink-0">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                className="px-4 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/10 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold transition cursor-pointer"
              >
                ← Previous
              </button>

              <span className="text-xs text-slate-400">
                Page <span className="text-white font-semibold">{page}</span> of{' '}
                <span className="text-white font-semibold">{totalPages}</span>
              </span>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                className="px-4 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/10 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold transition cursor-pointer"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}