import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Bell,
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquare,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import type { Hospital, Incident, IncidentStatus, Severity } from '../types/liferoute';

interface HospitalDashboardProps {
  incidents: Incident[];
  hospitals: Hospital[];
  onUpdateStatus: (incidentId: string, nextStatus: IncidentStatus) => void;
  onResetDemo: () => void;
  onNewReport: () => void;
}

const STATUS_OPTIONS: Array<'All' | IncidentStatus> = [
  'All',
  'Matched',
  'En Route',
  'Acknowledged',
  'Arrived',
];

const SEVERITY_OPTIONS: Array<'All' | Severity> = ['All', 'Critical', 'Urgent', 'Moderate'];

export function HospitalDashboard({
  incidents,
  hospitals,
  onUpdateStatus,
  onResetDemo,
  onNewReport,
}: HospitalDashboardProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | IncidentStatus>('All');
  const [severityFilter, setSeverityFilter] = useState<'All' | Severity>('All');
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>(incidents[0]?.id ?? '');
  const [modalIncident, setModalIncident] = useState<Incident | null>(null);

  // Close modal on Escape key
  useEffect(() => {
    if (!modalIncident) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalIncident(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalIncident]);

  const filteredIncidents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return incidents.filter((inc) => {
      if (statusFilter !== 'All' && inc.status !== statusFilter) return false;
      if (severityFilter !== 'All' && inc.severity !== severityFilter) return false;
      if (!q) return true;
      return (
        inc.id.toLowerCase().includes(q) ||
        inc.location.toLowerCase().includes(q) ||
        inc.hospitalName.toLowerCase().includes(q) ||
        inc.typeLabel.toLowerCase().includes(q)
      );
    });
  }, [incidents, search, statusFilter, severityFilter]);

  const metrics = useMemo(() => {
    const active = incidents.filter((i) => i.status !== 'Arrived');
    const critical = active.filter((i) => i.severity === 'Critical');
    const avgEta =
      active.length > 0
        ? Math.round(active.reduce((sum, i) => sum + i.etaMinutes, 0) / active.length)
        : 0;
    const openBays = hospitals.reduce((sum, h) => sum + h.availableBays, 0);
    return {
      activeCount: active.length,
      criticalCount: critical.length,
      avgEta,
      openBays,
    };
  }, [incidents, hospitals]);

  const previewIncident =
    incidents.find((i) => i.id === selectedIncidentId) ?? filteredIncidents[0] ?? incidents[0];

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setSeverityFilter('All');
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold text-[#1A1D1B] sm:text-3xl">
              Hospital Coordination Dashboard
            </h1>
            <span className="rounded-full border border-[#D4CFC4] bg-[#F3EFE6] px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-[#4B544F]">
              Demo Data
            </span>
          </div>
          <p className="mt-1 text-sm text-[#4B544F]">
            Simulated incoming highway trauma cases, ETAs, and corridor hospital readiness.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E4DFD5] bg-white px-3.5 py-2 text-xs font-semibold text-[#4B544F] hover:bg-[#F3EFE6]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo
          </button>
          <button
            type="button"
            onClick={onNewReport}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#C83228] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A8251C]"
          >
            <Plus className="h-4 w-4" />
            New Demo Incident
          </button>
        </div>
      </div>

      {/* Summary Metrics (Demo Data) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-[#E4DFD5] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#6E7772]">
            <span>Active Cases</span>
            <Activity className="h-4 w-4 text-[#133C2E]" />
          </div>
          <p className="tabular-nums mt-2 font-display text-2xl font-extrabold text-[#1A1D1B] sm:text-3xl">
            {metrics.activeCount}
          </p>
          <p className="mt-0.5 text-[11px] text-[#6E7772]">Session demo feed</p>
        </div>

        <div className="rounded-2xl border border-[#E4DFD5] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#6E7772]">
            <span>Critical Cases</span>
            <AlertCircle className="h-4 w-4 text-[#C83228]" />
          </div>
          <p className="tabular-nums mt-2 font-display text-2xl font-extrabold text-[#C83228] sm:text-3xl">
            {metrics.criticalCount}
          </p>
          <p className="mt-0.5 text-[11px] text-[#6E7772]">Priority trauma prep</p>
        </div>

        <div className="rounded-2xl border border-[#E4DFD5] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#6E7772]">
            <span>Avg. Matched ETA</span>
            <Clock className="h-4 w-4 text-[#133C2E]" />
          </div>
          <p className="tabular-nums mt-2 font-display text-2xl font-extrabold text-[#133C2E] sm:text-3xl">
            {metrics.avgEta} min
          </p>
          <p className="mt-0.5 text-[11px] text-[#6E7772]">Sample route estimate</p>
        </div>

        <div className="rounded-2xl border border-[#E4DFD5] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#6E7772]">
            <span>Trauma Bays Open</span>
            <Building2 className="h-4 w-4 text-[#133C2E]" />
          </div>
          <p className="tabular-nums mt-2 font-display text-2xl font-extrabold text-[#1A1D1B] sm:text-3xl">
            {metrics.openBays}
          </p>
          <p className="mt-0.5 text-[11px] text-[#6E7772]">Across 4 demo facilities</p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Filters & Incident Feed */}
        <div className="space-y-4 lg:col-span-7">
          {/* Filter Bar */}
          <div className="space-y-3 rounded-2xl border border-[#E4DFD5] bg-white p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#6E7772]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by ID, highway location, or hospital..."
                className="min-h-[42px] w-full rounded-xl border border-[#D4CFC4] bg-[#FAF8F4] pr-4 pl-10 text-sm text-[#1A1D1B] placeholder:text-[#8A928D] focus:border-[#133C2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {STATUS_OPTIONS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    statusFilter === st
                      ? 'bg-[#133C2E] text-white'
                      : 'bg-[#FAF8F4] text-[#4B544F] hover:bg-[#F3EFE6]'
                  }`}
                >
                  {st}
                </button>
              ))}
              <span className="mx-1 hidden h-4 w-px bg-[#E4DFD5] sm:inline-block" />
              {SEVERITY_OPTIONS.map((sev) => (
                <button
                  key={sev}
                  type="button"
                  onClick={() => setSeverityFilter(sev)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    severityFilter === sev
                      ? 'bg-[#1A1D1B] text-white'
                      : 'bg-[#FAF8F4] text-[#4B544F] hover:bg-[#F3EFE6]'
                  }`}
                >
                  {sev === 'All' ? 'All Severities' : sev}
                </button>
              ))}
            </div>
          </div>

          {/* Incident Feed */}
          {filteredIncidents.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D4CFC4] bg-white p-10 text-center">
              <p className="font-display text-base font-bold text-[#1A1D1B]">
                No matching demo incidents
              </p>
              <p className="mt-1 text-sm text-[#6E7772]">
                Try clearing your search or status filters.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 inline-flex min-h-[42px] items-center rounded-xl bg-[#EAF2EE] px-4 py-2 text-xs font-semibold text-[#133C2E] hover:bg-[#DCE9E2]"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredIncidents.map((inc) => {
                const isSelected = previewIncident?.id === inc.id;
                return (
                  <article
                    key={inc.id}
                    onClick={() => setSelectedIncidentId(inc.id)}
                    className={`cursor-pointer rounded-2xl border bg-white p-4 transition-all sm:p-5 ${
                      isSelected
                        ? 'border-[#133C2E] ring-2 ring-[#133C2E]/15'
                        : 'border-[#E4DFD5] hover:border-[#C5BFB2]'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-code text-xs font-bold text-[#4B544F]">
                          {inc.id}
                        </span>
                        {inc.isUserSubmitted && (
                          <span className="rounded-full bg-[#133C2E] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                            New Demo
                          </span>
                        )}
                        <SeverityBadge severity={inc.severity} />
                        <StatusBadge status={inc.status} />
                      </div>

                      <div className="flex items-center gap-1.5 rounded-lg bg-[#EAF2EE] px-2.5 py-1 text-xs font-bold text-[#133C2E]">
                        <Clock className="h-3.5 w-3.5" />
                        <span className="tabular-nums">ETA {inc.etaMinutes} min</span>
                      </div>
                    </div>

                    <div className="mt-3 space-y-1">
                      <h3 className="font-display text-base font-bold text-[#1A1D1B]">
                        {inc.typeLabel}
                      </h3>
                      <p className="flex items-start gap-1.5 text-sm text-[#4B544F]">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#6E7772]" />
                        <span>{inc.location}</span>
                      </p>
                      {inc.landmark && (
                        <p className="pl-5.5 text-xs text-[#6E7772]">Note: {inc.landmark}</p>
                      )}
                    </div>

                    <div className="mt-3 rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] p-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[#133C2E]">
                          Receiving: {inc.hospitalName}
                        </span>
                        <span className="text-[#6E7772]">
                          {inc.channel} • {inc.createdAt}
                        </span>
                      </div>
                      <p className="mt-1 text-[#4B544F]">{inc.matchReason}</p>
                    </div>

                    {/* Handover Action Buttons */}
                    <div
                      className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E4DFD5] pt-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex flex-wrap gap-2">
                        {(inc.status === 'Matched' || inc.status === 'Reported') && (
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(inc.id, 'Acknowledged')}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#133C2E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0E2D22]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Acknowledge Case
                          </button>
                        )}
                        {inc.status === 'Acknowledged' && (
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(inc.id, 'En Route')}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#EAF2EE] px-3 py-1.5 text-xs font-semibold text-[#133C2E] hover:bg-[#DCE9E2]"
                          >
                            Mark En Route
                          </button>
                        )}
                        {inc.status === 'En Route' && (
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(inc.id, 'Arrived')}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#133C2E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0E2D22]"
                          >
                            Mark Arrived
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setModalIncident(inc)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E4DFD5] bg-white px-3 py-1.5 text-xs font-semibold text-[#1A1D1B] hover:bg-[#F3EFE6]"
                      >
                        <Bell className="h-3.5 w-3.5 text-[#133C2E]" />
                        Notification &amp; SMS
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Hospital Readiness + Sample Notification Preview */}
        <div className="space-y-6 lg:col-span-5">
          {/* Sample Notification Preview */}
          {previewIncident && (
            <section className="rounded-2xl border border-[#E4DFD5] bg-white p-5">
              <div className="flex items-center justify-between gap-2 border-b border-[#E4DFD5] pb-3">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-[#C83228]" />
                  <h2 className="font-display text-sm font-bold text-[#1A1D1B]">
                    Pre-Arrival Notification Preview
                  </h2>
                </div>
                <span className="font-mono-code text-xs font-semibold text-[#6E7772]">
                  {previewIncident.id}
                </span>
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-xl border border-[#D4DFD9] bg-[#EAF2EE]/60 p-3.5 text-xs">
                  <p className="font-semibold text-[#133C2E]">
                    Incoming {previewIncident.severity} Case • ETA {previewIncident.etaMinutes} min
                  </p>
                  <p className="mt-1 font-medium text-[#1A1D1B]">
                    {previewIncident.typeLabel} — {previewIncident.hospitalName}
                  </p>
                  <p className="mt-0.5 text-[#4B544F]">{previewIncident.location}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#1A1D1B]">
                    Trauma Bay Prep Checklist:
                  </p>
                  <ul className="mt-1.5 space-y-1.5">
                    {previewIncident.prepChecklist.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-xs text-[#4B544F]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#133C2E]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#1A1D1B]">
                    <MessageSquare className="h-3.5 w-3.5 text-[#133C2E]" />
                    Sample SMS Payload (Demo)
                  </p>
                  <div className="rounded-lg bg-[#18201C] p-3 font-mono-code text-[11px] leading-relaxed text-[#E6F2EC] break-all">
                    {previewIncident.compactSms}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Hospital Readiness */}
          <section className="rounded-2xl border border-[#E4DFD5] bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#1A1D1B]">
                Corridor Hospital Readiness (Demo)
              </h2>
              <span className="text-[11px] font-medium text-[#6E7772]">
                {hospitals.length} facilities
              </span>
            </div>

            <div className="space-y-3">
              {hospitals.map((hosp) => (
                <div
                  key={hosp.id}
                  className="rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-sm font-bold text-[#1A1D1B]">{hosp.name}</p>
                      <p className="text-xs text-[#6E7772]">
                        {hosp.level} • {hosp.corridor}
                      </p>
                    </div>
                    <ReadinessBadge status={hosp.readiness} />
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="tabular-nums font-semibold text-[#133C2E]">
                      {hosp.availableBays}/{hosp.totalBays} trauma bays open
                    </span>
                    <span className="text-[#4B544F]">{hosp.onCallTeam}</span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1">
                    {hosp.capabilities.map((cap) => (
                      <span
                        key={cap}
                        className="rounded-md border border-[#E4DFD5] bg-white px-2 py-0.5 text-[11px] font-medium text-[#4B544F]"
                      >
                        {cap}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Notification & SMS Modal */}
      {modalIncident && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
          onClick={() => setModalIncident(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#E4DFD5] bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E4DFD5] pb-4">
              <div>
                <span className="font-mono-code text-xs font-semibold text-[#6E7772]">
                  {modalIncident.id} • Simulated Pre-Arrival Alert
                </span>
                <h3 id="modal-title" className="mt-1 font-display text-lg font-bold text-[#1A1D1B]">
                  {modalIncident.hospitalName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalIncident(null)}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#4B544F] hover:bg-[#F3EFE6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#FAF8F4] p-3.5 text-xs">
                <div>
                  <span className="text-[#6E7772]">Incident Type</span>
                  <p className="mt-0.5 font-semibold text-[#1A1D1B]">{modalIncident.typeLabel}</p>
                </div>
                <div>
                  <span className="text-[#6E7772]">Estimated Arrival</span>
                  <p className="tabular-nums mt-0.5 font-bold text-[#133C2E]">
                    {modalIncident.etaMinutes} minutes
                  </p>
                </div>
                <div className="col-span-2">
                  <span className="text-[#6E7772]">Location</span>
                  <p className="mt-0.5 font-medium text-[#1A1D1B]">{modalIncident.location}</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#1A1D1B]">Compact SMS Format (Demo)</p>
                <div className="mt-1.5 rounded-xl bg-[#18201C] p-3.5 font-mono-code text-xs leading-relaxed text-[#E6F2EC] break-all">
                  {modalIncident.compactSms}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#1A1D1B]">Preparedness Checklist</p>
                <ul className="mt-1.5 space-y-1.5">
                  {modalIncident.prepChecklist.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-xs text-[#4B544F]">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#133C2E]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setModalIncident(null)}
                className="min-h-[42px] rounded-xl bg-[#133C2E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0E2D22]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SeverityBadge({ severity }: { severity: Severity }) {
  const styles =
    severity === 'Critical'
      ? 'bg-[#FDF0EE] text-[#C83228] border-[#F2C9C5]'
      : severity === 'Urgent'
        ? 'bg-[#FEF7EC] text-[#B45309] border-[#F5DCB4]'
        : 'bg-[#EAF2EE] text-[#133C2E] border-[#D4DFD9]';

  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles}`}>
      {severity}
    </span>
  );
}

function StatusBadge({ status }: { status: IncidentStatus }) {
  const styles =
    status === 'Acknowledged' || status === 'Arrived'
      ? 'bg-[#EAF2EE] text-[#133C2E]'
      : status === 'En Route'
        ? 'bg-[#E0F2FE] text-[#0369A1]'
        : 'bg-[#F3EFE6] text-[#4B544F]';

  return (
    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${styles}`}>
      {status}
    </span>
  );
}

function ReadinessBadge({ status }: { status: Hospital['readiness'] }) {
  const styles =
    status === 'Ready'
      ? 'bg-[#EAF2EE] text-[#133C2E]'
      : status === 'Busy'
        ? 'bg-[#FEF7EC] text-[#B45309]'
        : 'bg-[#FDF0EE] text-[#C83228]';

  return (
    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${styles}`}>
      {status}
    </span>
  );
}
