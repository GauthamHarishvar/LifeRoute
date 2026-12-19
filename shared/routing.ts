import { DEMO_HOSPITALS, INCIDENT_TYPES } from './data';
import type { Hospital, Incident, IncidentTypeId, Severity } from './types';

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export interface RankedHospital {
  hospital: Hospital;
  distanceKm: number;
  etaMinutes: number;
  capable: boolean;
  isFull: boolean;
  missingCapabilities: string[];
  matchReason: string;
  score: number;
}

export function computeReadiness(availableBays: number): Hospital['readiness'] {
  if (availableBays <= 0) return 'Full';
  if (availableBays === 1) return 'Busy';
  return 'Ready';
}

export function rankHospitals(
  typeId: IncidentTypeId,
  lat: number,
  lng: number,
  hospitals: Hospital[] = DEMO_HOSPITALS
): RankedHospital[] {
  const typeMeta = INCIDENT_TYPES.find((t) => t.id === typeId) ?? INCIDENT_TYPES[0];
  const required = typeMeta.requiredCapabilities;

  const ranked = hospitals.map((h) => {
    const distanceKm = Math.round(haversineKm(lat, lng, h.lat, h.lng) * 10) / 10;
    const etaMinutes = Math.max(4, Math.round((distanceKm / 48) * 60 + 3));

    const matched = required.filter((cap) => h.capabilities.includes(cap));
    const missingCapabilities = required.filter((cap) => !h.capabilities.includes(cap));
    const capable = missingCapabilities.length === 0;
    const isFull = h.availableBays <= 0;

    const readinessScore = h.readiness === 'Ready' ? 30 : h.readiness === 'Busy' ? 12 : 0;
    const bayScore = isFull ? -1000 : h.availableBays * 6 + 15;
    const score =
      matched.length * 45 - missingCapabilities.length * 70 + readinessScore + bayScore - etaMinutes;

    let matchReason: string;
    if (isFull) {
      matchReason = 'Full (0 bays left) — rerouting';
    } else if (!capable) {
      matchReason = `Missing ${missingCapabilities[0]}`;
    } else {
      matchReason = `${required.slice(0, 2).join(' + ')} ready (${h.availableBays} bays open)`;
    }

    return {
      hospital: h,
      distanceKm,
      etaMinutes,
      capable,
      isFull,
      missingCapabilities,
      matchReason,
      score,
    };
  });

  ranked.sort((a, b) => b.score - a.score);
  return ranked;
}

export function generateReportId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `LR-${code}`;
}

export function formatSmsReport(params: {
  id: string;
  typeLabel: string;
  location: string;
  hospitalCode: string;
}): string {
  const cleanLoc = params.location.trim().replace(/\s+/g, ' ').slice(0, 48);
  return `LIFEROUTE ${params.id} | ${params.typeLabel.toUpperCase()} | ${cleanLoc} | ${params.hospitalCode}`;
}

export function buildIncident(params: {
  id?: string;
  typeId: IncidentTypeId;
  severity: Severity;
  location: string;
  lat: number;
  lng: number;
  hospitals?: Hospital[];
  selectedHospitalId?: string;
  landmark?: string;
  reporterContact?: string;
  source?: 'Web' | 'SMS';
}): Incident {
  const typeMeta = INCIDENT_TYPES.find((t) => t.id === params.typeId) ?? INCIDENT_TYPES[0];
  const ranked = rankHospitals(params.typeId, params.lat, params.lng, params.hospitals);
  const chosen =
    (params.selectedHospitalId &&
      ranked.find((r) => r.hospital.id === params.selectedHospitalId && !r.isFull)) ||
    ranked.find((r) => !r.isFull) ||
    ranked[0];

  const id = params.id ?? generateReportId();

  return {
    id,
    typeId: params.typeId,
    typeLabel: typeMeta.label,
    severity: params.severity,
    location: params.location.trim(),
    lat: params.lat,
    lng: params.lng,
    landmark: params.landmark?.trim() || undefined,
    reporterContact: params.reporterContact?.trim() || undefined,
    source: params.source ?? 'Web',
    status: 'Matched',
    hospitalId: chosen.hospital.id,
    hospitalCode: chosen.hospital.code,
    hospitalName: chosen.hospital.name,
    etaMinutes: chosen.etaMinutes,
    matchReason: `${chosen.distanceKm} km • ${chosen.matchReason}`,
    prepChecklist: typeMeta.prepChecklist,
    createdAt: 'Just now',
    createdAtMs: Date.now(),
  };
}
