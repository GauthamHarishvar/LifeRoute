import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  MapPin,
  Navigation,
  Phone,
  RotateCcw,
} from 'lucide-react';
import { INCIDENT_TYPES, QUICK_LOCATIONS } from '../../shared/data';
import {
  isRealtimeConfigured,
  publishIncident,
  subscribeToIncidents,
} from '../../shared/realtimeStore';
import { buildIncident, previewMatch } from '../../shared/routing';
import type { Incident, IncidentTypeId, Severity } from '../../shared/types';

export function App() {
  const [typeId, setTypeId] = useState<IncidentTypeId>('head_trauma');
  const [severity, setSeverity] = useState<Severity>('Critical');
  const [location, setLocation] = useState<string>(QUICK_LOCATIONS[0]);
  const [contact, setContact] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [sentIncident, setSentIncident] = useState<Incident | null>(null);

  // Keep sentIncident status synced in real time when Hospital acknowledges it
  useEffect(() => {
    if (!sentIncident) return;
    const unsub = subscribeToIncidents((all) => {
      const updated = all.find((i) => i.id === sentIncident.id);
      if (updated) {
        setSentIncident(updated);
      }
    });
    return unsub;
  }, [sentIncident?.id]);

  const livePreview = useMemo(
    () => previewMatch(typeId, location || 'NH-48 Km 42'),
    [typeId, location]
  );

  const handleSelectType = (id: IncidentTypeId) => {
    setTypeId(id);
    const meta = INCIDENT_TYPES.find((t) => t.id === id);
    if (meta) setSeverity(meta.defaultSeverity);
  };

  const handleGps = () => {
    setLocation('NH-48 Km 42.6, Sriperumbudur');
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim()) {
      setError('Enter or tap a location.');
      return;
    }
    setError('');
    setSubmitting(true);
    const inc = buildIncident({
      typeId,
      severity,
      location,
      reporterContact: contact,
    });
    await publishIncident(inc);
    setSentIncident(inc);
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] pb-12 text-[#1A1D1B]">
      {/* Minimal Header */}
      <header className="sticky top-0 z-30 border-b border-[#E4DFD5] bg-[#FAF8F4]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#133C2E] text-white shadow-xs">
              <Activity className="h-5 w-5" />
            </span>
            <div>
              <span className="font-display text-base font-bold text-[#133C2E]">LifeRoute</span>
              <p className="text-[11px] text-[#6E7772]">Report → Match → Prepare</p>
            </div>
          </div>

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
            {isRealtimeConfigured ? 'Live Sync' : 'Connected'}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-4 pt-5">
        {sentIncident ? (
          /* Confirmation View */
          <div className="space-y-4 rounded-2xl border border-[#E4DFD5] bg-white p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3 border-b border-[#E4DFD5] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-code text-xs font-bold text-[#6E7772]">
                    {sentIncident.id}
                  </span>
                  <span className="rounded-full bg-[#EAF2EE] px-2.5 py-0.5 text-[11px] font-bold text-[#133C2E]">
                    {sentIncident.status}
                  </span>
                </div>
                <h1 className="mt-1 font-display text-xl font-bold text-[#1A1D1B]">
                  {sentIncident.hospitalName}
                </h1>
                <p className="text-xs text-[#4B544F]">{sentIncident.matchReason}</p>
              </div>

              <div className="shrink-0 rounded-xl bg-[#EAF2EE] px-3.5 py-2 text-center">
                <span className="block text-[10px] font-bold uppercase text-[#4B544F]">ETA</span>
                <span className="tabular-nums font-display text-xl font-extrabold text-[#133C2E]">
                  {sentIncident.etaMinutes}m
                </span>
              </div>
            </div>

            {/* Prep Checklist */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6E7772]">
                Hospital Preparing
              </p>
              <div className="flex flex-wrap gap-1.5">
                {sentIncident.prepChecklist.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E4DFD5] bg-[#FAF8F4] px-2.5 py-1.5 text-xs font-medium text-[#1A1D1B]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#133C2E]" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSentIncident(null)}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] text-sm font-semibold text-[#1A1D1B] hover:bg-[#F3EFE6]"
            >
              <RotateCcw className="h-4 w-4" />
              New Emergency Report
            </button>
          </div>
        ) : (
          /* Fast 1-Screen Emergency Form */
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-5 rounded-2xl border border-[#E4DFD5] bg-white p-4 shadow-xs sm:p-6">
              {/* 1. Injury Type */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6E7772]">
                  1. Injury Type
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {INCIDENT_TYPES.map((t) => {
                    const selected = typeId === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleSelectType(t.id)}
                        className={`flex min-h-[52px] flex-col items-start justify-center rounded-xl border px-3 py-2.5 text-left transition-all ${
                          selected
                            ? 'border-[#133C2E] bg-[#EAF2EE] ring-2 ring-[#133C2E]/20'
                            : 'border-[#E4DFD5] bg-[#FAF8F4] hover:bg-[#F3EFE6]'
                        }`}
                      >
                        <span className="font-display text-sm font-bold text-[#1A1D1B]">
                          {t.label}
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase ${
                            t.defaultSeverity === 'Critical'
                              ? 'text-[#C83228]'
                              : t.defaultSeverity === 'Urgent'
                                ? 'text-[#B45309]'
                                : 'text-[#133C2E]'
                          }`}
                        >
                          {t.defaultSeverity}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Location */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="loc"
                    className="text-xs font-bold uppercase tracking-wider text-[#6E7772]"
                  >
                    2. Location
                  </label>
                  <button
                    type="button"
                    onClick={handleGps}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#EAF2EE] px-2.5 py-1 text-xs font-bold text-[#133C2E]"
                  >
                    <Navigation className="h-3 w-3" />
                    Use GPS
                  </button>
                </div>

                <div className="relative">
                  <MapPin className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#6E7772]" />
                  <input
                    id="loc"
                    type="text"
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Highway / Km / Landmark"
                    className="min-h-[48px] w-full rounded-xl border border-[#D4CFC4] bg-[#FAF8F4] pr-3 pl-10 text-sm text-[#1A1D1B] focus:border-[#133C2E] focus:bg-white focus:outline-none"
                  />
                </div>
                {error && <p className="text-xs font-semibold text-[#C83228]">{error}</p>}

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_LOCATIONS.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => {
                        setLocation(loc);
                        setError('');
                      }}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                        location === loc
                          ? 'border-[#133C2E] bg-[#EAF2EE] text-[#133C2E]'
                          : 'border-[#E4DFD5] bg-[#FAF8F4] text-[#4B544F]'
                      }`}
                    >
                      {loc}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Optional Contact */}
              <div className="relative">
                <Phone className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#6E7772]" />
                <input
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Phone / Caller name (Optional)"
                  className="min-h-[46px] w-full rounded-xl border border-[#D4CFC4] bg-[#FAF8F4] pr-3 pl-10 text-sm text-[#1A1D1B] focus:border-[#133C2E] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Live Match Preview */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#D4DFD9] bg-[#EAF2EE]/70 px-3.5 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Building2 className="h-4 w-4 shrink-0 text-[#133C2E]" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#133C2E]">
                      {livePreview.hospital.name}
                    </p>
                    <p className="truncate text-[11px] text-[#4B544F]">{livePreview.matchReason}</p>
                  </div>
                </div>
                <span className="tabular-nums shrink-0 rounded-lg bg-white px-2.5 py-1 text-xs font-extrabold text-[#133C2E]">
                  {livePreview.etaMinutes}m
                </span>
              </div>

              {/* Primary Action */}
              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#C83228] px-5 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#A8251C] disabled:opacity-60"
              >
                <ArrowRight className="h-5 w-5" />
                {submitting ? 'Sending...' : 'Send Emergency Alert'}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}

export default App;
