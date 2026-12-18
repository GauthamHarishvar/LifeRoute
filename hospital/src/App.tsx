import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Building2,
  CheckCircle2,
  Clock,
  Lock,
  LogOut,
  MapPin,
  MessageSquare,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { DEMO_HOSPITALS } from '../../shared/data';
import {
  fetchIncidents,
  isRealtimeConfigured,
  resetDemoIncidents,
  subscribeToIncidents,
  updateIncidentStatus,
} from '../../shared/realtimeStore';
import type { Hospital, Incident, IncidentStatus, Severity } from '../../shared/types';

const AUTH_STORAGE_KEY = 'liferoute_hospital_auth_id';

export function App() {
  const [hospitals, setHospitals] = useState<Hospital[]>(DEMO_HOSPITALS);
  const [loggedInId, setLoggedInId] = useState<string | null>(() => {
    try {
      return window.sessionStorage.getItem(AUTH_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  // Login form state
  const [selectedCode, setSelectedCode] = useState<string>('KMC-T1');
  const [passcode, setPasscode] = useState<string>('1234');
  const [loginError, setLoginError] = useState<string>('');

  // Dashboard state
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [scope, setScope] = useState<'mine' | 'all'>('mine');

  const currentHospital = useMemo(
    () => hospitals.find((h) => h.id === loggedInId) ?? null,
    [hospitals, loggedInId]
  );

  useEffect(() => {
    fetchIncidents().then(setIncidents);
    const unsub = subscribeToIncidents(setIncidents);
    return unsub;
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const match = hospitals.find(
      (h) => h.code.toLowerCase() === selectedCode.trim().toLowerCase()
    );
    if (!match || passcode.trim() !== match.passcode) {
      setLoginError('Invalid hospital code or demo passcode (try 1234).');
      return;
    }
    setLoginError('');
    setLoggedInId(match.id);
    try {
      window.sessionStorage.setItem(AUTH_STORAGE_KEY, match.id);
    } catch {
      // ignore
    }
  };

  const handleQuickLogin = (hospitalId: string) => {
    setLoginError('');
    setLoggedInId(hospitalId);
    try {
      window.sessionStorage.setItem(AUTH_STORAGE_KEY, hospitalId);
    } catch {
      // ignore
    }
  };

  const handleLogout = () => {
    setLoggedInId(null);
    try {
      window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleAdjustBays = (delta: number) => {
    if (!currentHospital) return;
    setHospitals((prev) =>
      prev.map((h) => {
        if (h.id !== currentHospital.id) return h;
        const nextBays = Math.max(0, Math.min(h.totalBays, h.availableBays + delta));
        const nextReadiness =
          nextBays === 0 ? 'Limited' : nextBays === 1 ? 'Busy' : 'Ready';
        return { ...h, availableBays: nextBays, readiness: nextReadiness };
      })
    );
  };

  const handleStatusChange = async (id: string, nextStatus: IncidentStatus) => {
    const updated = await updateIncidentStatus(id, nextStatus, incidents);
    setIncidents(updated);
  };

  const handleReset = async () => {
    const fresh = await resetDemoIncidents();
    setIncidents(fresh);
  };

  if (!currentHospital) {
    return (
      <div className="flex min-h-screen flex-col justify-center bg-[#FAF8F4] px-4 py-8">
        <div className="mx-auto w-full max-w-md space-y-5">
          {/* Brand */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#133C2E] text-white">
                <Activity className="h-5 w-5" />
              </span>
              <div>
                <h1 className="font-display text-lg font-bold text-[#133C2E]">
                  LifeRoute Hospital
                </h1>
                <p className="text-xs text-[#6E7772]">Authorized Trauma Unit Portal</p>
              </div>
            </div>
            <span className="rounded-full bg-[#F3EFE6] px-2.5 py-1 text-[10px] font-bold uppercase text-[#4B544F]">
              Demo
            </span>
          </div>

          {/* Login Form */}
          <form
            onSubmit={handleLogin}
            className="space-y-4 rounded-2xl border border-[#E4DFD5] bg-white p-5 shadow-xs sm:p-6"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-[#1A1D1B]">
              <Lock className="h-4 w-4 text-[#133C2E]" />
              Hospital Staff Sign-In
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="hosp-code"
                  className="mb-1 block text-xs font-semibold text-[#4B544F]"
                >
                  Hospital ID
                </label>
                <select
                  id="hosp-code"
                  value={selectedCode}
                  onChange={(e) => setSelectedCode(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-[#D4CFC4] bg-[#FAF8F4] px-3 text-sm font-medium text-[#1A1D1B] focus:border-[#133C2E] focus:bg-white focus:outline-none"
                >
                  {hospitals.map((h) => (
                    <option key={h.id} value={h.code}>
                      {h.code} — {h.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="passcode"
                  className="mb-1 block text-xs font-semibold text-[#4B544F]"
                >
                  Passcode <span className="font-normal text-[#6E7772]">(Demo: 1234)</span>
                </label>
                <input
                  id="passcode"
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter passcode"
                  className="min-h-[46px] w-full rounded-xl border border-[#D4CFC4] bg-[#FAF8F4] px-3 text-sm text-[#1A1D1B] focus:border-[#133C2E] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {loginError && <p className="text-xs font-semibold text-[#C83228]">{loginError}</p>}

            <button
              type="submit"
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#133C2E] text-sm font-bold text-white hover:bg-[#0E2D22]"
            >
              <ShieldCheck className="h-4 w-4" />
              Open Hospital Dashboard
            </button>
          </form>

          {/* 1-Tap Quick Demo Access */}
          <div className="space-y-2">
            <p className="text-center text-[11px] font-semibold uppercase tracking-wider text-[#6E7772]">
              Quick Demo Switch
            </p>
            <div className="grid grid-cols-2 gap-2">
              {hospitals.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => handleQuickLogin(h.id)}
                  className="rounded-xl border border-[#E4DFD5] bg-white p-3 text-left transition-colors hover:border-[#133C2E] hover:bg-[#EAF2EE]/40"
                >
                  <span className="font-mono-code text-[11px] font-bold text-[#133C2E]">
                    {h.code}
                  </span>
                  <p className="mt-0.5 truncate text-xs font-semibold text-[#1A1D1B]">{h.name}</p>
                  <p className="text-[10px] text-[#6E7772]">{h.level}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const myIncidents = incidents.filter((i) => i.hospitalId === currentHospital.id);
  const displayedIncidents = scope === 'mine' ? myIncidents : incidents;
  const activeMineCount = myIncidents.filter((i) => i.status !== 'Arrived').length;

  return (
    <div className="min-h-screen bg-[#FAF8F4] pb-12 text-[#1A1D1B]">
      {/* Per-Hospital Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E4DFD5] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#133C2E] text-white">
              <Building2 className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="truncate font-display text-sm font-bold text-[#1A1D1B] sm:text-base">
                  {currentHospital.name}
                </h1>
                <span className="hidden rounded-md bg-[#EAF2EE] px-2 py-0.5 font-mono-code text-[10px] font-bold text-[#133C2E] sm:inline">
                  {currentHospital.code}
                </span>
              </div>
              <p className="truncate text-[11px] text-[#6E7772]">
                {currentHospital.level} • {currentHospital.corridor}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                isRealtimeConfigured
                  ? 'bg-[#EAF2EE] text-[#133C2E]'
                  : 'bg-[#F3EFE6] text-[#4B544F]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isRealtimeConfigured ? 'bg-[#133C2E]' : 'bg-[#6E7772]'
                }`}
              />
              {isRealtimeConfigured ? 'Live' : 'Demo'}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] px-3 text-xs font-semibold text-[#4B544F] hover:bg-[#F3EFE6]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Switch</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-4 px-4 pt-5">
        {/* Hospital Readiness Strip */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E4DFD5] bg-white p-4">
            <span className="text-[11px] font-semibold uppercase text-[#6E7772]">
              Incoming to {currentHospital.code}
            </span>
            <p className="tabular-nums mt-1 font-display text-2xl font-extrabold text-[#C83228]">
              {activeMineCount}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E4DFD5] bg-white p-4">
            <span className="text-[11px] font-semibold uppercase text-[#6E7772]">
              Trauma Bays Open
            </span>
            <div className="mt-1 flex items-center justify-between gap-2">
              <p className="tabular-nums font-display text-2xl font-extrabold text-[#133C2E]">
                {currentHospital.availableBays}/{currentHospital.totalBays}
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleAdjustBays(-1)}
                  aria-label="Decrease open bays"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4DFD5] bg-[#FAF8F4] text-[#1A1D1B]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleAdjustBays(1)}
                  aria-label="Increase open bays"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4DFD5] bg-[#FAF8F4] text-[#1A1D1B]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="col-span-2 rounded-2xl border border-[#E4DFD5] bg-white p-4 sm:col-span-1">
            <span className="text-[11px] font-semibold uppercase text-[#6E7772]">
              On-Call Team
            </span>
            <p className="mt-1 text-sm font-bold text-[#1A1D1B]">{currentHospital.onCallTeam}</p>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {currentHospital.capabilities.slice(0, 3).map((cap) => (
                <span
                  key={cap}
                  className="rounded-md bg-[#EAF2EE] px-2 py-0.5 text-[10px] font-semibold text-[#133C2E]"
                >
                  {cap}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Scope Toggle + Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl border border-[#E4DFD5] bg-white p-1">
            <button
              type="button"
              onClick={() => setScope('mine')}
              className={`min-h-[38px] rounded-lg px-3.5 text-xs font-bold transition-colors ${
                scope === 'mine' ? 'bg-[#133C2E] text-white' : 'text-[#4B544F]'
              }`}
            >
              My Hospital ({myIncidents.length})
            </button>
            <button
              type="button"
              onClick={() => setScope('all')}
              className={`min-h-[38px] rounded-lg px-3.5 text-xs font-bold transition-colors ${
                scope === 'all' ? 'bg-[#133C2E] text-white' : 'text-[#4B544F]'
              }`}
            >
              All Network ({incidents.length})
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#E4DFD5] bg-white px-3 text-xs font-semibold text-[#4B544F] hover:bg-[#F3EFE6]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo
          </button>
        </div>

        {/* Incident Feed */}
        {displayedIncidents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D4CFC4] bg-white p-10 text-center">
            <p className="font-display text-base font-bold text-[#1A1D1B]">
              No incoming cases for {currentHospital.code}
            </p>
            <p className="mt-1 text-xs text-[#6E7772]">
              New emergencies routed here will appear automatically in real time.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayedIncidents.map((inc) => (
              <article
                key={inc.id}
                className="space-y-3 rounded-2xl border border-[#E4DFD5] bg-white p-4 shadow-xs sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono-code text-xs font-bold text-[#4B544F]">
                      {inc.id}
                    </span>
                    <SeverityPill severity={inc.severity} />
                    <span className="rounded-full bg-[#F3EFE6] px-2.5 py-0.5 text-[11px] font-semibold text-[#4B544F]">
                      {inc.status}
                    </span>
                    {inc.channel === 'SMS' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#18201C] px-2.5 py-0.5 text-[10px] font-bold text-[#6EE7B7]">
                        <MessageSquare className="h-3 w-3" />
                        SMS
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 rounded-lg bg-[#EAF2EE] px-2.5 py-1 text-xs font-extrabold text-[#133C2E]">
                    <Clock className="h-3.5 w-3.5" />
                    <span className="tabular-nums">{inc.etaMinutes} min</span>
                  </div>
                </div>

                <div>
                  <h2 className="font-display text-base font-bold text-[#1A1D1B]">
                    {inc.typeLabel}
                    {scope === 'all' && (
                      <span className="ml-2 text-xs font-semibold text-[#133C2E]">
                        → {inc.hospitalCode}
                      </span>
                    )}
                  </h2>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-[#4B544F]">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#6E7772]" />
                    {inc.location}
                  </p>
                </div>

                {/* SMS Payload Preview (especially clear for SMS mode) */}
                {inc.channel === 'SMS' && (
                  <div className="rounded-xl bg-[#18201C] px-3 py-2 font-mono-code text-[11px] text-[#E6F2EC] break-all">
                    {inc.compactSms}
                  </div>
                )}

                {/* Prep Checklist */}
                <div className="flex flex-wrap gap-1.5">
                  {inc.prepChecklist.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E4DFD5] bg-[#FAF8F4] px-2 py-1 text-[11px] font-medium text-[#1A1D1B]"
                    >
                      <CheckCircle2 className="h-3 w-3 text-[#133C2E]" />
                      {item}
                    </span>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4DFD5] pt-3">
                  <span className="text-[11px] text-[#6E7772]">{inc.createdAt}</span>

                  <div className="flex flex-wrap gap-2">
                    {inc.status === 'Matched' && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(inc.id, 'Acknowledged')}
                        className="min-h-[40px] rounded-xl bg-[#133C2E] px-4 text-xs font-bold text-white hover:bg-[#0E2D22]"
                      >
                        Acknowledge
                      </button>
                    )}
                    {inc.status === 'Acknowledged' && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(inc.id, 'En Route')}
                        className="min-h-[40px] rounded-xl bg-[#EAF2EE] px-4 text-xs font-bold text-[#133C2E]"
                      >
                        Mark En Route
                      </button>
                    )}
                    {inc.status === 'En Route' && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(inc.id, 'Arrived')}
                        className="min-h-[40px] rounded-xl bg-[#133C2E] px-4 text-xs font-bold text-white"
                      >
                        Mark Arrived
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function SeverityPill({ severity }: { severity: Severity }) {
  const cls =
    severity === 'Critical'
      ? 'bg-[#FDF0EE] text-[#C83228]'
      : severity === 'Urgent'
        ? 'bg-[#FEF7EC] text-[#B45309]'
        : 'bg-[#EAF2EE] text-[#133C2E]';
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${cls}`}>{severity}</span>
  );
}

export default App;
