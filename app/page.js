import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-[#5c0f1b] via-[#121124] to-[#102a66] text-white flex items-center justify-center p-6 sm:p-12 relative overflow-hidden">
      {/* Textura discreta de puncte peste degrade */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />

      {/* Accente moi de lumina rosu stanga - albastru dreapta */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-[34rem] w-[34rem] rounded-full bg-red-700/25 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-[34rem] w-[34rem] rounded-full bg-blue-700/30 blur-[130px]" />

      {/* Layout larg pe 2 coloane */}
      <div className="relative z-10 w-full max-w-7xl grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* STANGA: Emblema + Numele jocului + Mesaj */}
        <section className="md:col-span-7 flex flex-col items-center md:items-start text-center md:text-left">
          {/* Emblema Yin-Yang + Titlu */}
          <div className="flex flex-col sm:flex-row items-center gap-6 lg:gap-7 mb-8">
            <div className="p-3 rounded-full bg-slate-950/70 border border-white/10 shadow-xl shrink-0 backdrop-blur-md">
              <svg
                viewBox="0 0 100 100"
                className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 transition-transform duration-700 ease-in-out hover:rotate-180 cursor-pointer"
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

            <h1 className="text-6xl sm:text-7xl lg:text-8xl font-black tracking-tight select-none leading-none">
              <span className="text-blue-400 drop-shadow-[0_0_24px_rgba(59,130,246,0.35)]">
                RED
              </span>
              <span className="text-red-500 drop-shadow-[0_0_24px_rgba(239,68,68,0.35)]">
                BLUE
              </span>
            </h1>
          </div>

          {/* Badge strategie */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-slate-950/60 border border-white/10 backdrop-blur-md text-xs sm:text-sm uppercase tracking-[0.22em] text-slate-200 mb-5">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            <span>Strategy Game • 2 Players</span>
            <span className="h-2 w-2 rounded-full bg-blue-500" />
          </div>

          {/* Mesaj */}
          <p className="text-slate-200/90 text-xl sm:text-2xl leading-relaxed max-w-xl">
            Two colors. Ten rounds. Every choice counts.
          </p>

          {/* Aici vom adauga butonul cu regulile jocului dupa ce finalizam layout-ul */}
        </section>

        {/* DREAPTA: Card cu butoanele principale */}
        <section className="md:col-span-5 w-full">
          <div className="rounded-3xl bg-slate-950/65 backdrop-blur-xl border border-white/10 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.85)] overflow-hidden">
            {/* Linie fina de accent sus */}
            <div className="h-1.5 w-full bg-gradient-to-r from-[#991b1b] via-slate-600 to-[#1e3a8a]" />

            <div className="p-8 sm:p-10 flex flex-col gap-5">
              <Link
                href="/create"
                className="group flex items-center justify-between w-full py-6 px-7 rounded-2xl bg-gradient-to-r from-[#881616] to-[#b91c1c] hover:from-[#991b1b] hover:to-[#dc2626] border border-red-500/30 border-b-4 border-b-red-950 active:border-b-2 active:translate-y-0.5 transition-all font-bold text-xl shadow-lg shadow-red-950/50"
              >
                <span>Start new game</span>
                <span className="text-sm font-mono px-3 py-1.5 rounded-lg bg-black/25 text-red-100 group-hover:translate-x-1 transition-transform">
                  Host →
                </span>
              </Link>

              <Link
                href="/join"
                className="group flex items-center justify-between w-full py-6 px-7 rounded-2xl bg-gradient-to-r from-[#172e6e] to-[#1d4ed8] hover:from-[#1e3a8a] hover:to-[#2563eb] border border-blue-400/30 border-b-4 border-b-blue-950 active:border-b-2 active:translate-y-0.5 transition-all font-bold text-xl shadow-lg shadow-blue-950/50"
              >
                <span>Join game</span>
                <span className="text-sm font-mono px-3 py-1.5 rounded-lg bg-black/25 text-blue-100 group-hover:translate-x-1 transition-transform">
                  Code →
                </span>
              </Link>

              <Link
                href="/games"
                className="group flex items-center justify-between w-full py-5 px-7 rounded-2xl bg-slate-900/80 hover:bg-slate-800/90 border border-white/10 hover:border-white/20 transition-all font-semibold text-xl text-slate-100"
              >
                <span>Browse games</span>
                <span className="text-sm font-mono text-slate-400 group-hover:text-white group-hover:translate-x-1 transition-all">
                  List →
                </span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}