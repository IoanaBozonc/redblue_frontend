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

  const pageSize = 5;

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
    <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Efect vizual pe fundal */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-red-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />

      <div className="relative z-10 w-full max-w-3xl bg-slate-900/80 border border-slate-800 rounded-2xl p-8 shadow-2xl">
        {/* Bara de sus */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <Link
            href="/"
            className="text-xs text-slate-400 hover:text-white transition"
          >
            ← Back to menu
          </Link>

          <button
            type="button"
            onClick={() => fetchGames(page, statusFilter, appliedCode)}
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 transition cursor-pointer"
          >
            Refresh
          </button>
        </div>

        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-1">Browse games</h1>
          <p className="text-slate-400 text-sm">
            Total games found: <span className="text-white font-semibold">{totalGames}</span>
          </p>
        </div>

        {/* Filtre de status si cautare dupa cod */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 justify-between mb-6">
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
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                  statusFilter === option.value
                    ? 'bg-blue-600 border-blue-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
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
              className="w-36 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono tracking-wider uppercase text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold transition cursor-pointer"
            >
              Search
            </button>
            {(statusFilter || appliedCode) && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-600 text-xs text-slate-400 hover:text-white transition cursor-pointer"
              >
                Reset
              </button>
            )}
          </form>
        </div>

        {/* Lista de jocuri */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-slate-400 animate-pulse">Loading games...</p>
          </div>
        ) : error ? (
          <p className="text-sm text-red-400 bg-red-950/50 border border-red-900 rounded-lg px-4 py-3 text-center">
            {error}
          </p>
        ) : games.length === 0 ? (
          <div className="text-center py-12 bg-slate-950/60 border border-slate-800 rounded-xl">
            <p className="text-slate-400 text-sm mb-4">No games match your filters.</p>
            <Link
              href="/create"
              className="inline-block px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-sm font-semibold transition"
            >
              Create new game
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {games.map((game) => (
              <div
                key={game.guid || game._id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-950/80 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold tracking-widest text-sm text-white">
                      {game.code}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider border ${
                        game.status === 'ongoing'
                          ? 'bg-green-950/60 text-green-400 border-green-800'
                          : game.status === 'waiting'
                          ? 'bg-amber-950/60 text-amber-400 border-amber-800'
                          : game.status === 'expired'
                          ? 'bg-red-950/60 text-red-400 border-red-800'
                          : 'bg-slate-900 text-slate-400 border-slate-700'
                      }`}
                    >
                      {game.status}
                    </span>
                    <span className="text-xs text-slate-500">
                      Round {game.currentRound}
                    </span>
                  </div>

                  <p className="text-sm text-slate-300">
                    <span className="text-red-400 font-semibold">{game.player1Name}</span>
                    <span className="text-slate-500 mx-2">vs</span>
                    <span className={game.player2Name ? 'text-blue-400 font-semibold' : 'text-slate-500 italic'}>
                      {game.player2Name || (game.status === 'expired' ? 'No opponent joined' : 'Waiting for player...')}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/game/${game.guid}`}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold transition"
                  >
                    Open room
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Controale pentru paginare */}
        {!loading && !error && totalGames > 0 && (
          <div className="flex items-center justify-between mt-6 pt-5 border-t border-slate-800">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold transition cursor-pointer"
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
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold transition cursor-pointer"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </main>
  );
}