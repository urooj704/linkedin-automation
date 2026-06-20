type LogoProps = {
  className?: string;
  showWordmark?: boolean;
};

export default function Logo({ className = "", showWordmark = true }: LogoProps) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="relative h-9 w-9 shrink-0">
        <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-500 to-amber-500 shadow-lg shadow-emerald-500/30" />
        <div className="absolute inset-[1.5px] rounded-[10px] bg-gradient-to-br from-slate-950 to-slate-900 flex items-center justify-center">
          <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
              <linearGradient id="pulse-grad" x1="0" y1="0" x2="24" y2="24">
                <stop offset="0%" stopColor="#34d399" />
                <stop offset="55%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#fb7185" />
              </linearGradient>
            </defs>
            <path d="M5 12c0-3 2.5-5 5-5s5 2 5 5-2.5 5-5 5" stroke="url(#pulse-grad)" strokeWidth="2" strokeLinecap="round" fill="none"/>
            <path d="M19 12c0 3-2.5 5-5 5s-5-2-5-5 2.5-5 5-5" stroke="url(#pulse-grad)" strokeWidth="2" strokeLinecap="round" fill="none"/>
          </svg>
        </div>
      </div>
      {showWordmark && (
        <span className="text-lg font-semibold tracking-tight text-white">
          Pulse
          <span className="ml-0.5 text-emerald-400">.</span>
        </span>
      )}
    </div>
  );
}
