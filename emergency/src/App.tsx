import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  RotateCcw,
} from 'lucide-react';
import {
  DEMO_HOSPITALS,
  INCIDENT_TYPES,
  QUICK_LOCATIONS,
  type QuickLocationPreset,
} from '../../shared/data';
import {
  fetchSyncState,
  isRealtimeConfigured,
  publishIncident,
  subscribeToSyncState,
} from '../../shared/realtimeStore';
import { buildIncident, rankHospitals } from '../../shared/routing';
import type { Hospital, Incident, IncidentTypeId, Severity } from '../../shared/types';
import { EmergencyMap } from './components/EmergencyMap';

async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (!res.ok) throw new Error('Geocode failed');
    const data = (await res.json()) as { display_name?: string };
    if (data.display_name) {
      return data.display_name.split(',').slice(0, 3).join(',').trim();
    }
  } catch {
    // Fallback to clean coordinates
  }
  return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
}

export function App() {
  const [hospitals, setHospitals] = useState<Hospital[]>(DEMO_HOSPITALS);
  const [typeId, setTypeId] = useState<IncidentTypeId>('head_trauma');
  const [severity, setSeverity] = useState<Severity>('Critical');
  const [location, setLocation] = useState<string>(QUICK_LOCATIONS[0].label);
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: QUICK_LOCATIONS[0].lat,
    lng: QUICK_LOCATIONS[0].lng,
  });
  const [selectedHospitalId, setSelectedHospitalId] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string>('');
  const [contact, setContact] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [sentIncident, setSentIncident] = useState<Incident | null>(null);

  // Sync live hospital bays + sentIncident status in real time
  useEffect(() => {
    fetchSyncState().then((state) => {
      setHospitals(state.hospitals);
    });
    const unsub = subscribeToSyncState((state) => {
      setHospitals(state.hospitals);
      setSentIncident((prev) => {
        if (!prev) return null;
        return state.incidents.find((i) => i.id === prev.id) ?? prev;
      });
    });
    return unsub;
  }, []);

  // Dynamically rank all hospitals from current pin coordinates + injury type + live bays
  const rankedHospitals = useMemo(
    () => rankHospitals(typeId, coords.lat, coords.lng, hospitals),
    [typeId, coords.lat, coords.lng, hospitals]
  );

  const allFull = useMemo(
    () => rankedHospitals.every((r) => r.isFull),
    [rankedHospitals]
  );

  // Auto-pick #1 open hospital unless user manually tapped another open one
  const activeHospital = useMemo(() => {
    if (selectedHospitalId) {
      const found = rankedHospitals.find(
        (r) => r.hospital.id === selectedHospitalId && !r.isFull
      );
      if (found) return found;
    }
    return rankedHospitals.find((r) => !r.isFull) ?? rankedHospitals[0];
  }, [rankedHospitals, selectedHospitalId]);

  const handleSelectType = (id: IncidentTypeId) => {
    setTypeId(id);
    setSelectedHospitalId(null);
    const meta = INCIDENT_TYPES.find((t) => t.id === id);
    if (meta) setSeverity(meta.defaultSeverity);
  };

  const handlePickPreset = (preset: QuickLocationPreset) => {
    setLocation(preset.label);
    setCoords({ lat: preset.lat, lng: preset.lng });
    setGpsStatus('');
    setError('');
  };

  const handleMapPick = async (lat: number, lng: number) => {
    setCoords({ lat, lng });
    setError('');
    setGpsStatus('Pin updated');
    const name = await reverseGeocode(lat, lng);
    setLocation(name);
  };

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('GPS unavailable on this browser');
      return;
    }
    setLocating(true);
    setGpsStatus('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ lat: latitude, lng: longitude });
        const name = await reverseGeocode(latitude, longitude);
        setLocation(name);
        setGpsStatus('GPS detected');
        setLocating(false);
        setError('');
      },
      () => {
        setLocating(false);
        setGpsStatus('Location permission denied — tap map instead');
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim()) {
      setError('Enter or pick a location on the map.');
      return;
    }
    if (allFull) {
      setError('All corridor hospitals are currently at full capacity.');
      return;
    }
    setError('');
    setSubmitting(true);
    const inc = buildIncident({
      typeId,
      severity,
      location,
      lat: coords.lat,
      lng: coords.lng,
      hospitals,
      selectedHospitalId: activeHospital.hospital.id,
      reporterContact: contact,
    });
    const nextState = await publishIncident(inc);
    setHospitals(nextState.hospitals);
    setSentIncident(inc);
    setSelectedHospitalId(null);
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] pb-12 text-[#1A1D1B]">
      {/* Minimal Header */}
      <header className="sticky top-0 z-[1100] border-b border-[#E4DFD5] bg-[#FAF8F4]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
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

      <main className="mx-auto max-w-2xl px-4 pt-5">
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
          /* Fast 1-Screen Emergency Form with Interactive Map & Dynamic Hospital Picker */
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

              {/* 2. Interactive Map + GPS Location */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="loc"
                    className="text-xs font-bold uppercase tracking-wider text-[#6E7772]"
                  >
                    2. Crash Location &amp; Nearby Hospitals
                  </label>
                  <button
                    type="button"
                    onClick={handleDetectGps}
                    disabled={locating}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#EAF2EE] px-3 py-1.5 text-xs font-bold text-[#133C2E] hover:bg-[#DCE9E2] disabled:opacity-60"
                  >
                    {locating ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Navigation className="h-3.5 w-3.5" />
                    )}
                    {locating ? 'Detecting...' : 'Detect My GPS'}
                  </button>
                </div>

                {/* Live Interactive Map */}
                <EmergencyMap
                  crashLat={coords.lat}
                  crashLng={coords.lng}
                  rankedHospitals={rankedHospitals}
                  selectedHospitalId={activeHospital.hospital.id}
                  onPickLocation={handleMapPick}
                  onSelectHospital={(id) => setSelectedHospitalId(id)}
                />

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
                    className="min-h-[46px] w-full rounded-xl border border-[#D4CFC4] bg-[#FAF8F4] pr-3 pl-10 text-sm text-[#1A1D1B] focus:border-[#133C2E] focus:bg-white focus:outline-none"
                  />
                </div>
                {gpsStatus && <p className="text-[11px] font-medium text-[#133C2E]">{gpsStatus}</p>}
                {error && <p className="text-xs font-semibold text-[#C83228]">{error}</p>}

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_LOCATIONS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handlePickPreset(preset)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                        location === preset.label
                          ? 'border-[#133C2E] bg-[#EAF2EE] text-[#133C2E]'
                          : 'border-[#E4DFD5] bg-[#FAF8F4] text-[#4B544F]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Dynamic Hospital Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#6E7772]">
                    3. Select Receiving Hospital
                  </span>
                  <span className="text-[11px] text-[#6E7772]">Live bays &amp; ETA</span>
                </div>

                {allFull && (
                  <div className="flex items-center gap-2 rounded-xl border border-[#F2C9C5] bg-[#FDF0EE] px-3.5 py-2.5 text-xs font-semibold text-[#C83228]">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    All corridor hospitals are full. Call 108/112 dispatch for overflow.
                  </div>
                )}

                <div className="grid gap-2 sm:grid-cols-2">
                  {rankedHospitals.map((item, idx) => {
                    const isSelected = !item.isFull && item.hospital.id === activeHospital.hospital.id;
                    return (
                      <button
                        key={item.hospital.id}
                        type="button"
                        disabled={item.isFull}
                        onClick={() => setSelectedHospitalId(item.hospital.id)}
                        className={`flex items-center justify-between gap-2 rounded-xl border p-3 text-left transition-all ${
                          item.isFull
                            ? 'cursor-not-allowed border-[#E4DFD5] bg-[#F3EFE6]/70 opacity-60'
                            : isSelected
                              ? 'border-[#133C2E] bg-[#EAF2EE] ring-2 ring-[#133C2E]/20'
                              : 'border-[#E4DFD5] bg-[#FAF8F4] hover:bg-[#F3EFE6]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <Building2 className="h-3.5 w-3.5 shrink-0 text-[#133C2E]" />
                            <span className="truncate text-xs font-bold text-[#1A1D1B]">
                              {item.hospital.name}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-[#4B544F]">
                            {idx === 0 && item.capable && !item.isFull ? 'Best Match • ' : ''}
                            {item.distanceKm} km • {item.matchReason}
                          </p>
                        </div>
                        <span
                          className={`tabular-nums shrink-0 rounded-lg px-2 py-1 text-xs font-extrabold ${
                            item.isFull
                              ? 'bg-[#FDF0EE] text-[#C83228]'
                              : isSelected
                                ? 'bg-[#133C2E] text-white'
                                : 'bg-white text-[#133C2E]'
                          }`}
                        >
                          {item.isFull ? 'Full' : `${item.etaMinutes}m`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Optional Contact */}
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

              {/* Primary Action */}
              <button
                type="submit"
                disabled={submitting || allFull}
                className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#C83228] px-5 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#A8251C] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ArrowRight className="h-5 w-5" />
                {submitting
                  ? 'Sending...'
                  : allFull
                    ? 'No Open Trauma Bays'
                    : `Alert ${activeHospital.hospital.code} (${activeHospital.etaMinutes}m ETA)`}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}

export default App;
