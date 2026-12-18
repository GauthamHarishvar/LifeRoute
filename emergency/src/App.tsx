import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  RotateCcw,
  Send,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { INCIDENT_TYPES, QUICK_LOCATIONS } from '../../shared/data';
import {
  isRealtimeConfigured,
  publishIncident,
  subscribeToIncidents,
} from '../../shared/realtimeStore';
import { buildIncident, previewMatchAndSms } from '../../shared/routing';
import type { Incident, IncidentTypeId, Severity } from '../../shared/types';

export function App() {
  const [mode, setMode] = useState<'Web' | 'SMS'>('Web');
  const [typeId, setTypeId] = useState<IncidentTypeId>('head_trauma');
  const [severity, setSeverity] = useState<Severity>('Critical');
  const [location, setLocation] = useState<string>(QUICK_LOCATIONS[0]);
  const [contact, setContact] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [sentIncident, setSentIncident] = useState<Incident | null>(null);
  const [copied, setCopied] = useState(false);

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
    () => previewMatchAndSms(typeId, severity, location || 'NH-48-KM42', 'INC-DEMO'),
    [typeId, severity, location]
  );

  const handleSelectType = (id: IncidentTypeId) => {
    setTypeId(id);
    const meta = INCIDENT_TYPES.find((t) => t.id === id);
    if (meta) setSeverity(meta.defaultSeverity);
  };

  const handleGps = () => {
    setLocation('NH-48 Km 42.6, Sriperumbudur (GPS)');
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
      channel: mode,
    });
    await publishIncident(inc);
    setSentIncident(inc);
    setSubmitting(false);
    setCopied(false);
  };

  const handleCopySms = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#1A1D1B] pb-12">
      {/* Minimal Header */}
      <header className="sticky top-0 z-30 border-b border-[#E4DFD5] bg-[#FAF8F4]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#133C2E] text-white">
              <Activity className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-base font-bold text-[#133C2E]">LifeRoute</span>
                <span className="rounded-full bg-[#F3EFE6] px-2 py-0.5 text-[10px] font-bold uppercase text-[#4B544F]">
                  Demo
                </span>
              </div>
              <p className="text-[11px] text-[#6E7772]">Report → Match → Prepare</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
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
              {isRealtimeConfigured ? 'Live Sync' : 'Local Demo'}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-4 pt-5 space-y-4">
        {/* Compact Demo Notice */}
        <div className="flex items-center gap-2.5 rounded-xl border border-[#F2C9C5] bg-[#FDF0EE] px-3.5 py-2.5 text-xs text-[#7F1D1D]">
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#C83228]" />
          <span>
            <strong>Demo only.</strong> Real emergency? Call <strong>108</strong> or{' '}
            <strong>112</strong>.
          </span>
        </div>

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

            {/* SMS Sent Card */}
            <div className="space-y-2 rounded-xl border border-[#2C3530] bg-[#18201C] p-4 text-white">
              <div className="flex items-center justify-between text-xs text-[#A3B8AE]">
                <span className="flex items-center gap-1.5 font-semibold">
                  <MessageSquare className="h-3.5 w-3.5" />
                  {sentIncident.channel === 'SMS' ? 'Offline SMS Sent' : 'SMS Backup Ready'}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopySms(sentIncident.compactSms)}
                  className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[11px] font-medium text-white hover:bg-white/20"
                >
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="font-mono-code text-xs leading-relaxed text-[#E6F2EC] break-all">
                {sentIncident.compactSms}
              </p>
              <p className="text-[11px] text-[#8FA89C]">
                {sentIncident.compactSms.length} / 160 chars • Sent to Hospital Dashboard
              </p>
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
          /* Fast 1-Screen Emergency Form + SMS Simulator */
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Mode Switcher: Web vs No-Internet SMS */}
            <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#E4DFD5] bg-white p-1.5">
              <button
                type="button"
                onClick={() => setMode('Web')}
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-xs font-bold transition-colors sm:text-sm ${
                  mode === 'Web'
                    ? 'bg-[#133C2E] text-white'
                    : 'text-[#4B544F] hover:bg-[#FAF8F4]'
                }`}
              >
                <Wifi className="h-4 w-4" />
                Web Report
              </button>
              <button
                type="button"
                onClick={() => setMode('SMS')}
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-xs font-bold transition-colors sm:text-sm ${
                  mode === 'SMS'
                    ? 'bg-[#133C2E] text-white'
                    : 'text-[#4B544F] hover:bg-[#FAF8F4]'
                }`}
              >
                <WifiOff className="h-4 w-4" />
                No Internet? SMS
              </button>
            </div>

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

              {/* Live SMS Feature Spotlight (Always visible in SMS Mode, compact preview otherwise) */}
              <div className="rounded-xl border border-[#2C3530] bg-[#18201C] p-3.5 text-white">
                <div className="flex items-center justify-between text-[11px] text-[#A3B8AE]">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <MessageSquare className="h-3.5 w-3.5 text-[#6EE7B7]" />
                    {mode === 'SMS' ? 'Offline SMS Payload (Ready to Send)' : 'Auto SMS Fallback'}
                  </span>
                  <span className="tabular-nums font-mono-code">
                    {livePreview.compactSms.length}/160 chars
                  </span>
                </div>
                <p className="mt-2 font-mono-code text-xs text-[#E6F2EC] break-all">
                  {livePreview.compactSms}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 text-[11px] text-[#A3B8AE]">
                  <span>
                    Match: <strong className="text-white">{livePreview.hospital.name}</strong>
                  </span>
                  <span className="tabular-nums font-bold text-[#6EE7B7]">
                    ETA {livePreview.etaMinutes} min
                  </span>
                </div>
              </div>

              {/* Primary Action */}
              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#C83228] px-5 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#A8251C] disabled:opacity-60"
              >
                {mode === 'SMS' ? <Send className="h-4 w-4" /> : <ArrowRight className="h-5 w-5" />}
                {submitting
                  ? 'Sending...'
                  : mode === 'SMS'
                    ? 'Simulate Offline SMS Send'
                    : 'Send Emergency Alert'}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}

export default App;
