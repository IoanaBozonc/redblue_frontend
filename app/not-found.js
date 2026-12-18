import Link from 'next/link';

export default function NotFoundPage() {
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

        <div className="flex-1 min-h-0 flex flex-col items-center justify-center px-6 py-10 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-slate-900/75 border border-white/10 text-xs uppercase tracking-[0.22em] text-slate-300 mb-6">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            <span>Error 404 • Dead End</span>
            <span className="h-2 w-2 rounded-full bg-blue-500" />
          </div>

          {/* 4 [Yin-Yang] 4 */}
          <div className="flex items-center justify-center gap-4 sm:gap-6 mb-6 select-none">
            <span className="text-7xl sm:text-9xl font-black tracking-tight text-blue-400 drop-shadow-[0_0_24px_rgba(59,130,246,0.35)]">
              4
            </span>

            <div className="p-2.5 rounded-full bg-slate-950/80 border border-white/10 shadow-xl">
              <svg
                viewBox="0 0 100 100"
                className="w-20 h-20 sm:w-28 sm:h-28 transition-transform duration-700 ease-in-out hover:rotate-180"
                aria-label="RedBlue Emblem"
              >
                <circle cx="50" cy="50" r="48" fill="#991b1b" />
                <path
                  d="M 50 2 A 48 48 0 0 1 50 98 A 24 24 0 0 1 50 50 A 24 24 0 0 0 50 2 Z"
                  fill="#1e3a8a"
                />
                <circle cx="50" cy="26" r="7" fill="#1e3a8a" />
                <circle cx="50" cy="74" r="7" fill="#991b1b" />
                <circle
                  cx="50"
                  cy="50"
                  r="48"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="3"
                />
              </svg>
            </div>

            <span className="text-7xl sm:text-9xl font-black tracking-tight text-red-500 drop-shadow-[0_0_24px_rgba(239,68,68,0.35)]">
              4
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight mb-3">
            Wrong turn. This room doesn&apos;t exist.
          </h1>
          <p className="text-slate-300/90 text-sm sm:text-base max-w-md mb-8 leading-relaxed">
            The page or link you opened could not be found. Head back to the main menu to start or join a match.
          </p>

          {/* Actiuni */}
          <div className="flex flex-col sm:flex-row items-center gap-3.5 w-full max-w-md justify-center">
            <Link
              href="/"
              className="group w-full sm:w-auto flex items-center justify-center gap-3 py-3.5 px-7 rounded-2xl bg-gradient-to-r from-[#881616] to-[#b91c1c] hover:from-[#991b1b] hover:to-[#dc2626] border border-red-500/30 border-b-4 border-b-red-950 active:border-b-2 active:translate-y-0.5 transition-all font-bold text-base shadow-lg shadow-red-950/50"
            >
              <span>← Back to menu</span>
            </Link>

            <Link
              href="/games"
              className="w-full sm:w-auto flex items-center justify-center gap-2 py-3.5 px-7 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-white/10 hover:border-white/25 transition-all font-semibold text-base text-slate-200"
            >
              <span>Browse games →</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}