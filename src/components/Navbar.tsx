import { Activity, AlertCircle, Building2, ShieldCheck } from 'lucide-react';

export type AppView = 'home' | 'report' | 'dashboard';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  activeIncidentCount: number;
}

export function Navbar({ activeView, onNavigate, activeIncidentCount }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E4DFD5] bg-[#FAF8F4]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#133C2E] rounded-lg"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#133C2E] text-white shadow-xs">
            <Activity className="h-5 w-5" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold tracking-tight text-[#133C2E]">
                LifeRoute
              </span>
              <span className="rounded-full border border-[#D4CFC4] bg-[#F3EFE6] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#4B544F]">
                Demo
              </span>
            </div>
            <p className="hidden text-xs text-[#6E7772] sm:block">
              Capability-Aware Emergency Routing
            </p>
          </div>
        </button>

        {/* Navigation */}
        <nav className="flex items-center gap-1.5 sm:gap-2" aria-label="Primary">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
              activeView === 'home'
                ? 'bg-[#EAF2EE] text-[#133C2E]'
                : 'text-[#4B544F] hover:bg-[#F3EFE6] hover:text-[#1A1D1B]'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            Overview
          </button>

          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3 sm:px-4 py-2 text-sm font-medium transition-colors ${
              activeView === 'dashboard'
                ? 'bg-[#133C2E] text-white'
                : 'border border-[#E4DFD5] bg-white text-[#1A1D1B] hover:bg-[#F3EFE6]'
            }`}
          >
            <Building2 className="h-4 w-4 shrink-0" />
            <span className="hidden xs:inline sm:inline">Hospital</span>
            <span className="sm:hidden">Dashboard</span>
            <span className="hidden sm:inline">Dashboard</span>
            <span
              className={`tabular-nums rounded-full px-2 py-0.5 text-xs font-semibold ${
                activeView === 'dashboard'
                  ? 'bg-white/20 text-white'
                  : 'bg-[#EAF2EE] text-[#133C2E]'
              }`}
            >
              {activeIncidentCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('report')}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 sm:px-4 py-2 text-sm font-semibold transition-colors shadow-xs ${
              activeView === 'report'
                ? 'bg-[#A8251C] text-white ring-2 ring-[#C83228]/30'
                : 'bg-[#C83228] text-white hover:bg-[#A8251C]'
            }`}
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>Report Demo</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
