export default function GlobalLoadingPage() {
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

        <div className="flex-1 min-h-0 flex flex-col items-center justify-center px-6 py-10 text-center gap-5">
          {/* Emblema Yin-Yang care se roteste */}
          <div className="p-3 rounded-full bg-slate-950/80 border border-white/15 shadow-[0_0_40px_rgba(0,0,0,0.65)]">
            <svg
              viewBox="0 0 100 100"
              className="w-20 h-20 sm:w-24 sm:h-24 animate-[spin_3s_linear_infinite]"
              aria-label="Loading RedBlue"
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

          <div className="space-y-1.5">
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
              RedBlue Arena
            </p>
            <p className="text-base sm:text-lg font-bold text-slate-200 animate-pulse">
              Loading...
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}