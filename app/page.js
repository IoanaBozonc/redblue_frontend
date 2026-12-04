import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Efect vizual discret rosu si albastru pe fundal */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-red-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />

      <div className="relative z-10 w-full max-w-md bg-slate-900/80 border border-slate-800 rounded-2xl p-8 shadow-2xl text-center">
        <p className="text-xs uppercase tracking-[0.25em] text-slate-400 mb-2">
          Strategy game • 2 players
        </p>

        <h1 className="text-5xl font-extrabold tracking-tight mb-3">
          <span className="text-blue-500">RED</span>
          <span className="text-red-500">BLUE</span>
        </h1>

        <p className="text-slate-300 text-sm mb-8">
          Create a new room and share the code with your friend, or join an existing game.
        </p>

        <div className="flex flex-col gap-3.5">
          <Link
            href="/create"
            className="w-full py-3.5 px-6 rounded-xl bg-red-600 hover:bg-red-500 transition font-semibold text-lg shadow-lg shadow-red-600/25"
          >
            Create new game
          </Link>

          <Link
            href="/join"
            className="w-full py-3.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 transition font-semibold text-lg shadow-lg shadow-blue-600/25"
          >
            Join game
          </Link>

          <Link
            href="/games"
            className="w-full py-3 px-6 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 transition font-semibold text-base text-slate-200"
          >
            Browse games
          </Link>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 text-left text-xs text-slate-400 space-y-1.5">
          <p className="font-semibold text-slate-300">How to start:</p>
          <p> Player 1 creates the game and gets a 9-character code.</p>
          <p> Player 2 enters the code to join the same session.</p>
        </div>
      </div>
    </main>
  );
}