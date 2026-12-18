import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  RotateCcw,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { INCIDENT_TYPES, QUICK_LOCATIONS } from '../data/demoData';
import type { Incident, IncidentTypeId, Severity } from '../types/liferoute';
import { createDemoIncident } from '../utils/routing';

interface EmergencyRequestDemoProps {
  onIncidentCreated: (incident: Incident) => void;
  onOpenDashboard: () => void;
}

export function EmergencyRequestDemo({
  onIncidentCreated,
  onOpenDashboard,
}: EmergencyRequestDemoProps) {
  const [selectedType, setSelectedType] = useState<IncidentTypeId>('head_trauma');
  const [severity, setSeverity] = useState<Severity>('Critical');
  const [location, setLocation] = useState<string>(QUICK_LOCATIONS[0]);
  const [landmark, setLandmark] = useState<string>('');
  const [contact, setContact] = useState<string>('');
  const [channel, setChannel] = useState<'Web Portal' | 'SMS Fallback'>('Web Portal');
  const [error, setError] = useState<string>('');
  const [submittedIncident, setSubmittedIncident] = useState<Incident | null>(null);
  const [copiedSms, setCopiedSms] = useState(false);

  const handleSelectType = (typeId: IncidentTypeId) => {
    setSelectedType(typeId);
    const meta = INCIDENT_TYPES.find((t) => t.id === typeId);
    if (meta) {
      setSeverity(meta.defaultSeverity);
    }
  };

  const handleUseDemoGps = () => {
    setLocation('NH-48 Km 42.6, Sriperumbudur Flyover (Demo GPS)');
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim()) {
      setError('Please enter or tap a highway location so we can match a hospital.');
      return;
    }
    setError('');

    const newIncident = createDemoIncident({
      typeId: selectedType,
      severity,
      location,
      landmark,
      reporterContact: contact,
      channel,
    });

    onIncidentCreated(newIncident);
    setSubmittedIncident(newIncident);
    setCopiedSms(false);
  };

  const handleCopySms = async () => {
    if (!submittedIncident) return;
    try {
      await navigator.clipboard.writeText(submittedIncident.compactSms);
      setCopiedSms(true);
      setTimeout(() => setCopiedSms(false), 2000);
    } catch {
      // Fallback ignored if clipboard permission is unavailable
    }
  };

  const handleResetForm = () => {
    setSubmittedIncident(null);
    setLandmark('');
    setContact('');
    setError('');
  };

  if (submittedIncident) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Simulated Action Banner */}
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-[#F2C9C5] bg-[#FDF0EE] p-4 text-sm text-[#7F1D1D]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#C83228]" />
          <div>
            <p className="font-semibold">Simulated Demo Confirmation</p>
            <p className="mt-0.5 text-xs leading-relaxed text-[#991B1B]">
              This is a prototype demonstration. No real 108/112 dispatch, hospital alert, or SMS
              was sent to live phone numbers.
            </p>
          </div>
        </div>

        <div className="space-y-6 rounded-2xl border border-[#E4DFD5] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4DFD5] pb-5">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF2EE] text-[#133C2E]">
                <CheckCircle2 className="h-6 w-6" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-code text-xs font-semibold text-[#6E7772]">
                    {submittedIncident.id}
                  </span>
                  <span className="rounded-full bg-[#EAF2EE] px-2.5 py-0.5 text-xs font-semibold text-[#133C2E]">
                    Demo Incident Created
                  </span>
                </div>
                <h2 className="mt-1 font-display text-xl font-bold text-[#1A1D1B] sm:text-2xl">
                  Matched to {submittedIncident.hospitalName}
                </h2>
                <p className="mt-1 text-sm text-[#4B544F]">{submittedIncident.location}</p>
              </div>
            </div>

            <div className="rounded-xl border border-[#D4DFD9] bg-[#EAF2EE] px-4 py-2.5 text-right">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#4B544F]">
                Estimated Arrival
              </span>
              <span className="tabular-nums font-display text-2xl font-extrabold text-[#133C2E]">
                {submittedIncident.etaMinutes} min
              </span>
            </div>
          </div>

          {/* Why this hospital */}
          <div className="rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#133C2E]">
              Capability-Aware Routing Decision
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#1A1D1B]">
              {submittedIncident.matchReason}
            </p>
          </div>

          {/* Sample Compact SMS */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#133C2E]" />
                <span className="text-sm font-semibold text-[#1A1D1B]">
                  Sample Compact SMS ({submittedIncident.compactSms.length} chars)
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopySms}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DFD5] bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium text-[#1A1D1B] hover:bg-[#F3EFE6]"
              >
                {copiedSms ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#133C2E]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy SMS
                  </>
                )}
              </button>
            </div>

            <div className="rounded-xl border border-[#2C3530] bg-[#18201C] p-4 font-mono-code text-xs leading-relaxed text-[#E6F2EC] break-all sm:text-sm">
              {submittedIncident.compactSms}
            </div>
            <p className="text-xs text-[#6E7772]">
              Designed for low-bandwidth cellular fallback when mobile internet is unavailable.
            </p>
          </div>

          {/* Hospital Pre-Arrival Prep */}
          <div className="space-y-2.5">
            <p className="text-sm font-semibold text-[#1A1D1B]">
              Pre-Arrival Trauma Prep Sent to Hospital Dashboard (Demo)
            </p>
            <ul className="grid gap-2 sm:grid-cols-3">
              {submittedIncident.prepChecklist.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] px-3.5 py-2.5 text-xs font-medium text-[#1A1D1B]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#133C2E]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3 border-t border-[#E4DFD5] pt-5 sm:flex-row">
            <button
              type="button"
              onClick={onOpenDashboard}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#133C2E] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0E2D22]"
            >
              <Building2 className="h-4 w-4" />
              View Live in Hospital Dashboard
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleResetForm}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#E4DFD5] bg-white px-5 py-3 text-sm font-semibold text-[#1A1D1B] transition-colors hover:bg-[#F3EFE6]"
            >
              <RotateCcw className="h-4 w-4" />
              New Demo Report
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Clear Demo Disclaimer */}
      <div className="mb-6 flex items-start gap-3 rounded-xl border border-[#E4DFD5] bg-[#F3EFE6] p-4 text-sm text-[#4B544F]">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#C83228]" />
        <div>
          <p className="font-semibold text-[#1A1D1B]">
            Emergency Request Demo — Simulated Flow Only
          </p>
          <p className="mt-0.5 text-xs leading-relaxed">
            Built for fast 15-second reporting. Submitting creates a demo incident on the Hospital
            Dashboard and generates a sample SMS. Does not contact 108/112 or real hospitals.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-8 rounded-2xl border border-[#E4DFD5] bg-white p-5 shadow-sm sm:p-8"
        noValidate
      >
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-[#1A1D1B]">
            Report a Road Emergency
          </h1>
          <p className="text-sm text-[#4B544F]">
            Tap the injury type and location below to match the best-equipped hospital.
          </p>
        </div>

        {/* Step 1: Incident Type (Big 1-tap cards) */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-[#1A1D1B]">
            1. What happened? <span className="font-normal text-[#6E7772]">(Tap one)</span>
          </label>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {INCIDENT_TYPES.map((type) => {
              const isSelected = selectedType === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => handleSelectType(type.id)}
                  className={`flex min-h-[60px] flex-col items-start justify-center rounded-xl border p-3.5 text-left transition-all ${
                    isSelected
                      ? 'border-[#133C2E] bg-[#EAF2EE] ring-2 ring-[#133C2E]/20'
                      : 'border-[#E4DFD5] bg-[#FAF8F4] hover:border-[#C5BFB2] hover:bg-[#F3EFE6]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[#1A1D1B]">
                      {type.label}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        type.defaultSeverity === 'Critical'
                          ? 'bg-[#FDF0EE] text-[#C83228]'
                          : type.defaultSeverity === 'Urgent'
                            ? 'bg-[#FEF7EC] text-[#B45309]'
                            : 'bg-white text-[#4B544F]'
                      }`}
                    >
                      {type.defaultSeverity}
                    </span>
                  </div>
                  <span className="mt-1 text-xs text-[#4B544F]">{type.description}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Severity quick override */}
        <div className="space-y-2.5">
          <span className="block text-sm font-semibold text-[#1A1D1B]">
            Severity Level
          </span>
          <div className="grid grid-cols-3 gap-2.5">
            {(['Critical', 'Urgent', 'Moderate'] as Severity[]).map((level) => {
              const active = severity === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSeverity(level)}
                  className={`min-h-[46px] rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? level === 'Critical'
                        ? 'border-[#C83228] bg-[#C83228] text-white'
                        : level === 'Urgent'
                          ? 'border-[#B45309] bg-[#B45309] text-white'
                          : 'border-[#133C2E] bg-[#133C2E] text-white'
                      : 'border-[#E4DFD5] bg-[#FAF8F4] text-[#4B544F] hover:bg-[#F3EFE6]'
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Location */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="incident-location" className="text-sm font-semibold text-[#1A1D1B]">
              2. Where is the crash? <span className="text-[#C83228]">*</span>
            </label>
            <button
              type="button"
              onClick={handleUseDemoGps}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#EAF2EE] px-3 py-1.5 text-xs font-semibold text-[#133C2E] hover:bg-[#DCE9E2]"
            >
              <Navigation className="h-3.5 w-3.5" />
              Use Demo GPS
            </button>
          </div>

          <div className="relative">
            <MapPin className="pointer-events-none absolute top-3.5 left-3.5 h-5 w-5 text-[#6E7772]" />
            <input
              id="incident-location"
              type="text"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. NH-48 Km 42, near Sriperumbudur Toll"
              className="min-h-[48px] w-full rounded-xl border border-[#D4CFC4] bg-[#FAF8F4] pr-4 pl-11 text-sm text-[#1A1D1B] placeholder:text-[#8A928D] focus:border-[#133C2E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#133C2E]/15"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-[#C83228]" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {QUICK_LOCATIONS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setLocation(preset);
                  setError('');
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  location === preset
                    ? 'border-[#133C2E] bg-[#EAF2EE] text-[#133C2E]'
                    : 'border-[#E4DFD5] bg-[#FAF8F4] text-[#4B544F] hover:bg-[#F3EFE6]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* Step 3: Optional details + Channel */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="landmark" className="block text-sm font-medium text-[#1A1D1B]">
              Quick Note / Landmark <span className="text-xs text-[#6E7772]">(Optional)</span>
            </label>
            <input
              id="landmark"
              type="text"
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder="e.g. 2-wheeler rider, near petrol bunk"
              className="min-h-[46px] w-full rounded-xl border border-[#D4CFC4] bg-[#FAF8F4] px-3.5 text-sm text-[#1A1D1B] placeholder:text-[#8A928D] focus:border-[#133C2E] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact" className="block text-sm font-medium text-[#1A1D1B]">
              Caller Contact <span className="text-xs text-[#6E7772]">(Optional demo)</span>
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#6E7772]" />
              <input
                id="contact"
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="e.g. Bystander / 108 Unit (Demo)"
                className="min-h-[46px] w-full rounded-xl border border-[#D4CFC4] bg-[#FAF8F4] pr-3.5 pl-10 text-sm text-[#1A1D1B] placeholder:text-[#8A928D] focus:border-[#133C2E] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Connectivity mode toggle */}
        <div className="space-y-2">
          <span className="block text-xs font-semibold uppercase tracking-wider text-[#6E7772]">
            Simulated Transmission Mode
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setChannel('Web Portal')}
              className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                channel === 'Web Portal'
                  ? 'border-[#133C2E] bg-[#EAF2EE] text-[#133C2E]'
                  : 'border-[#E4DFD5] bg-[#FAF8F4] text-[#4B544F]'
              }`}
            >
              <Wifi className="h-4 w-4" />
              Web Portal (Data On)
            </button>
            <button
              type="button"
              onClick={() => setChannel('SMS Fallback')}
              className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                channel === 'SMS Fallback'
                  ? 'border-[#133C2E] bg-[#EAF2EE] text-[#133C2E]'
                  : 'border-[#E4DFD5] bg-[#FAF8F4] text-[#4B544F]'
              }`}
            >
              <WifiOff className="h-4 w-4" />
              SMS Fallback (Low Signal)
            </button>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#C83228] px-6 py-3.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#A8251C]"
        >
          Find Capable Hospital &amp; Send Demo Alert
          <ArrowRight className="h-5 w-5" />
        </button>
      </form>
    </div>
  );
}
