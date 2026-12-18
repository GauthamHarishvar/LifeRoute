import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Lock,
  LogOut,
  MapPin,
  MessageSquare,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { DEMO_HOSPITALS } from '../../shared/data';
import {
  fetchIncidents,
  isRealtimeConfigured,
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
  const [statusFilter, setStatusFilter] = useState<'All' | IncidentStatus>('All');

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
      setLoginError('Invalid hospital ID or access code.');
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

  if (!currentHospital) {
    return (
      <div className="flex min-h-screen flex-col justify-center bg-[#FAF8F4] px-4 py-10">
        <div className="mx-auto w-full max-w-md space-y-6">
          {/* Header */}
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#133C2E] text-white shadow-sm">
              <Activity className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-xl font-extrabold tracking-tight text-[#133C2E]">
                LifeRoute Hospital
              </h1>
              <p className="text-xs text-[#6E7772]">Trauma Bay &amp; Pre-Arrival Coordination</p>
            </div>
          </div>

          {/* Login Card */}
          <form
            onSubmit={handleLogin}
            className="space-y-5 rounded-3xl border border-[#E4DFD5] bg-white p-6 shadow-sm sm:p-7"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1A1D1B]">
                <Lock className="h-4 w-4 text-[#133C2E]" />
                Hospital Sign-In
              </div>
              <span className="rounded-full bg-[#EAF2EE] px-2.5 py-0.5 text-[11px] font-semibold text-[#133C2E]">
                Authorized Units
              </span>
            </div>

            <div className="space-y-3.5">
              <div>
                <label
                  htmlFor="hosp-code"
                  className="mb-1.5 block text-xs font-semibold text-[#4B544F]"
                >
                  Select Facility
                </label>
                <select
                  id="hosp-code"
                  value={selectedCode}
                  onChange={(e) => setSelectedCode(e.target.value)}
                  className="min-h-[48px] w-full rounded-xl border border-[#D4CFC4] bg-[#FAF8F4] px-3.5 text-sm font-medium text-[#1A1D1B] focus:border-[#133C2E] focus:bg-white focus:outline-none"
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
                  className="mb-1.5 block text-xs font-semibold text-[#4B544F]"
                >
                  Access Passcode
                </label>
                <input
                  id="passcode"
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter facility passcode"
                  className="min-h-[48px] w-full rounded-xl border border-[#D4CFC4] bg-[#FAF8F4] px-3.5 text-sm text-[#1A1D1B] focus:border-[#133C2E] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {loginError && <p className="text-xs font-semibold text-[#C83228]">{loginError}</p>}

            <button
              type="submit"
              className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#133C2E] text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#0E2D22]"
            >
              <ShieldCheck className="h-4 w-4" />
              Enter Trauma Portal
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Direct Facility Access Cards */}
          <div className="space-y-2.5">
            <p className="text-center text-[11px] font-semibold uppercase tracking-wider text-[#6E7772]">
              Quick Facility Access
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {hospitals.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => handleQuickLogin(h.id)}
                  className="group rounded-2xl border border-[#E4DFD5] bg-white p-3.5 text-left transition-all hover:border-[#133C2E] hover:shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-code text-[11px] font-bold text-[#133C2E]">
                      {h.code}
                    </span>
                    <span className="text-[10px] font-semibold text-[#6E7772]">
                      {h.availableBays} bays
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs font-bold text-[#1A1D1B] group-hover:text-[#133C2E]">
                    {h.name}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#6E7772]">{h.level}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const myIncidents = incidents.filter((i) => i.hospitalId === currentHospital.id);
  const baseList = scope === 'mine' ? myIncidents : incidents;
  const displayedIncidents =
    statusFilter === 'All' ? baseList : baseList.filter((i) => i.status === statusFilter);

  const activeMine = myIncidents.filter((i) => i.status !== 'Arrived');
  const criticalMineCount = activeMine.filter((i) => i.severity === 'Critical').length;
  const avgEta =
    activeMine.length > 0
      ? Math.round(activeMine.reduce((sum, i) => sum + i.etaMinutes, 0) / activeMine.length)
      : 0;

  return (
    <div className="min-h-screen bg-[#FAF8F4] pb-14 text-[#1A1D1B]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E4DFD5] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#133C2E] text-white">
              <Activity className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-extrabold tracking-tight text-[#133C2E] sm:text-base">
                  LifeRoute
                </span>
                <span className="rounded-md bg-[#EAF2EE] px-2 py-0.5 font-mono-code text-[11px] font-bold text-[#133C2E]">
                  {currentHospital.code}
                </span>
              </div>
              <p className="truncate text-[11px] text-[#6E7772]">{currentHospital.name}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
                isRealtimeConfigured
                  ? 'bg-[#EAF2EE] text-[#133C2E]'
                  : 'bg-[#F3EFE6] text-[#4B544F]'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isRealtimeConfigured ? 'bg-[#10B981]' : 'bg-[#133C2E]'
                }`}
              />
              {isRealtimeConfigured ? 'Live Sync' : 'Connected'}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] px-3 text-xs font-semibold text-[#4B544F] transition-colors hover:bg-[#F3EFE6] hover:text-[#1A1D1B]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Switch Facility</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 pt-6 sm:px-6">
        {/* Per-Hospital Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-[#133C2E] p-6 text-white shadow-sm sm:p-7">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[11px] font-semibold text-[#A7F3D0]">
                <Sparkles className="h-3 w-3" />
                {currentHospital.level} • {currentHospital.corridor}
              </div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                {currentHospital.name}
              </h1>
              <p className="flex items-center gap-2 text-xs text-white/80 sm:text-sm">
                <Stethoscope className="h-4 w-4 text-[#A7F3D0]" />
                On-Call: {currentHospital.onCallTeam}
              </p>
            </div>

            {/* Interactive Trauma Bay Capacity */}
            <div className="flex flex-col gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs sm:min-w-[260px]">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-white/80">
                  Trauma Bays Open
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    currentHospital.readiness === 'Ready'
                      ? 'bg-[#A7F3D0] text-[#064E3B]'
                      : currentHospital.readiness === 'Busy'
                        ? 'bg-[#FDE68A] text-[#78350F]'
                        : 'bg-[#FECACA] text-[#7F1D1D]'
                  }`}
                >
                  {currentHospital.readiness}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="flex items-baseline gap-1">
                  <span className="tabular-nums font-display text-3xl font-extrabold">
                    {currentHospital.availableBays}
                  </span>
                  <span className="text-sm text-white/70">/ {currentHospital.totalBays} bays</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleAdjustBays(-1)}
                    aria-label="Decrease open bays"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white transition-colors hover:bg-white/25"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAdjustBays(1)}
                    aria-label="Increase open bays"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white transition-colors hover:bg-white/25"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Visual bay dots */}
              <div className="flex gap-1.5">
                {Array.from({ length: currentHospital.totalBays }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-2 flex-1 rounded-full transition-colors ${
                      idx < currentHospital.availableBays ? 'bg-[#6EE7B7]' : 'bg-white/20'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* KPI Metric Row */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <MetricCard
            label={`Incoming (${currentHospital.code})`}
            value={String(activeMine.length)}
            icon={<Building2 className="h-4 w-4 text-[#133C2E]" />}
          />
          <MetricCard
            label="Critical Priority"
            value={String(criticalMineCount)}
            accent="red"
            icon={<AlertCircle className="h-4 w-4 text-[#C83228]" />}
          />
          <MetricCard
            label="Avg. Arrival ETA"
            value={activeMine.length > 0 ? `${avgEta} min` : '—'}
            accent="green"
            icon={<Clock className="h-4 w-4 text-[#133C2E]" />}
          />
          <MetricCard
            label="Active Capabilities"
            value={String(currentHospital.capabilities.length)}
            icon={<CheckCircle2 className="h-4 w-4 text-[#133C2E]" />}
          />
        </section>

        {/* Main 2-Column Content */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Incident Feed */}
          <div className="space-y-4 lg:col-span-8">
            {/* Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E4DFD5] bg-white p-3">
              <div className="inline-flex rounded-xl bg-[#FAF8F4] p-1">
                <button
                  type="button"
                  onClick={() => setScope('mine')}
                  className={`min-h-[38px] rounded-lg px-3.5 text-xs font-bold transition-colors ${
                    scope === 'mine'
                      ? 'bg-[#133C2E] text-white shadow-xs'
                      : 'text-[#4B544F] hover:text-[#1A1D1B]'
                  }`}
                >
                  My Hospital ({myIncidents.length})
                </button>
                <button
                  type="button"
                  onClick={() => setScope('all')}
                  className={`min-h-[38px] rounded-lg px-3.5 text-xs font-bold transition-colors ${
                    scope === 'all'
                      ? 'bg-[#133C2E] text-white shadow-xs'
                      : 'text-[#4B544F] hover:text-[#1A1D1B]'
                  }`}
                >
                  All Network ({incidents.length})
                </button>
              </div>

              <div className="flex flex-wrap gap-1">
                {(['All', 'Matched', 'Acknowledged', 'En Route', 'Arrived'] as const).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        statusFilter === st
                          ? 'bg-[#EAF2EE] text-[#133C2E]'
                          : 'text-[#6E7772] hover:bg-[#FAF8F4]'
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Feed Cards */}
            {displayedIncidents.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D4CFC4] bg-white p-12 text-center">
                <p className="font-display text-base font-bold text-[#1A1D1B]">
                  No incoming cases matching this view
                </p>
                <p className="mt-1 text-xs text-[#6E7772]">
                  New emergency alerts routed to {currentHospital.name} will appear here live.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {displayedIncidents.map((inc) => {
                  const borderAccent =
                    inc.severity === 'Critical'
                      ? 'border-l-[#C83228]'
                      : inc.severity === 'Urgent'
                        ? 'border-l-[#D97706]'
                        : 'border-l-[#133C2E]';

                  return (
                    <article
                      key={inc.id}
                      className={`space-y-3.5 rounded-2xl border border-[#E4DFD5] border-l-4 ${borderAccent} bg-white p-4 shadow-xs transition-shadow hover:shadow-sm sm:p-5`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-code text-xs font-bold text-[#4B544F]">
                            {inc.id}
                          </span>
                          <SeverityPill severity={inc.severity} />
                          <StatusPill status={inc.status} />
                          {inc.channel === 'SMS' && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#18201C] px-2.5 py-0.5 text-[10px] font-bold text-[#6EE7B7]">
                              <MessageSquare className="h-3 w-3" />
                              SMS Alert
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 rounded-xl bg-[#EAF2EE] px-3 py-1.5 text-xs font-extrabold text-[#133C2E]">
                          <Clock className="h-3.5 w-3.5" />
                          <span className="tabular-nums">ETA {inc.etaMinutes} min</span>
                        </div>
                      </div>

                      <div>
                        <div className="flex flex-wrap items-baseline gap-2">
                          <h2 className="font-display text-lg font-bold text-[#1A1D1B]">
                            {inc.typeLabel}
                          </h2>
                          {scope === 'all' && (
                            <span className="rounded-md bg-[#FAF8F4] px-2 py-0.5 text-xs font-semibold text-[#133C2E]">
                              → {inc.hospitalName}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-[#4B544F]">
                          <MapPin className="h-4 w-4 shrink-0 text-[#6E7772]" />
                          {inc.location}
                        </p>
                      </div>

                      {inc.channel === 'SMS' && (
                        <div className="rounded-xl bg-[#18201C] px-3.5 py-2.5 font-mono-code text-[11px] text-[#E6F2EC] break-all">
                          {inc.compactSms}
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1.5">
                        {inc.prepChecklist.map((item) => (
                          <span
                            key={item}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DFD5] bg-[#FAF8F4] px-2.5 py-1 text-xs font-medium text-[#1A1D1B]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#133C2E]" />
                            {item}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4DFD5] pt-3">
                        <span className="text-xs text-[#6E7772]">
                          {inc.createdAt} • {inc.matchReason}
                        </span>

                        <div className="flex flex-wrap gap-2">
                          {inc.status === 'Matched' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(inc.id, 'Acknowledged')}
                              className="min-h-[40px] rounded-xl bg-[#133C2E] px-4 text-xs font-bold text-white transition-colors hover:bg-[#0E2D22]"
                            >
                              Acknowledge Case
                            </button>
                          )}
                          {inc.status === 'Acknowledged' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(inc.id, 'En Route')}
                              className="min-h-[40px] rounded-xl bg-[#EAF2EE] px-4 text-xs font-bold text-[#133C2E] hover:bg-[#DCE9E2]"
                            >
                              Mark En Route
                            </button>
                          )}
                          {inc.status === 'En Route' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(inc.id, 'Arrived')}
                              className="min-h-[40px] rounded-xl bg-[#133C2E] px-4 text-xs font-bold text-white hover:bg-[#0E2D22]"
                            >
                              Mark Arrived
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Sidebar: Facility Capabilities & Corridor Network */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-[#E4DFD5] bg-white p-5">
              <h3 className="font-display text-sm font-bold text-[#1A1D1B]">
                {currentHospital.code} Capabilities
              </h3>
              <p className="mt-0.5 text-xs text-[#6E7772]">
                Verified equipment &amp; specialist coverage
              </p>
              <div className="mt-3.5 grid grid-cols-1 gap-2">
                {currentHospital.capabilities.map((cap) => (
                  <div
                    key={cap}
                    className="flex items-center gap-2 rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] px-3 py-2 text-xs font-semibold text-[#1A1D1B]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#133C2E]" />
                    {cap}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E4DFD5] bg-white p-5">
              <h3 className="font-display text-sm font-bold text-[#1A1D1B]">Corridor Network</h3>
              <p className="mt-0.5 text-xs text-[#6E7772]">Nearby trauma &amp; stabilization units</p>
              <div className="mt-3.5 space-y-2.5">
                {hospitals
                  .filter((h) => h.id !== currentHospital.id)
                  .map((h) => (
                    <div
                      key={h.id}
                      className="flex items-center justify-between rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#1A1D1B]">{h.name}</p>
                        <p className="text-[11px] text-[#6E7772]">
                          {h.code} • {h.level}
                        </p>
                      </div>
                      <span className="tabular-nums shrink-0 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[#133C2E]">
                        {h.availableBays} bays
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

function MetricCard({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  accent?: 'red' | 'green';
}) {
  const valColor =
    accent === 'red'
      ? 'text-[#C83228]'
      : accent === 'green'
        ? 'text-[#133C2E]'
        : 'text-[#1A1D1B]';
  return (
    <div className="rounded-2xl border border-[#E4DFD5] bg-white p-4 shadow-xs">
      <div className="flex items-center justify-between text-xs font-medium text-[#6E7772]">
        <span className="truncate">{label}</span>
        {icon}
      </div>
      <p className={`tabular-nums mt-2 font-display text-2xl font-extrabold sm:text-3xl ${valColor}`}>
        {value}
      </p>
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

function StatusPill({ status }: { status: IncidentStatus }) {
  const cls =
    status === 'Acknowledged' || status === 'Arrived'
      ? 'bg-[#EAF2EE] text-[#133C2E]'
      : status === 'En Route'
        ? 'bg-[#E0F2FE] text-[#0369A1]'
        : 'bg-[#F3EFE6] text-[#4B544F]';
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${cls}`}>{status}</span>
  );
}

export default App;
