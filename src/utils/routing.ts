import { DEMO_HOSPITALS, INCIDENT_TYPES } from '../data/demoData';
import type { Hospital, Incident, IncidentTypeId, Severity } from '../types/liferoute';

export interface MatchResult {
  hospital: Hospital;
  etaMinutes: number;
  matchReason: string;
  compactSms: string;
  prepChecklist: string[];
}

function sanitizeSmsToken(text: string, maxLen = 16): string {
  return text
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen) || 'HWY-LOC';
}

export function matchHospitalForIncident(
  typeId: IncidentTypeId,
  severity: Severity,
  location: string,
  incidentId: string,
  hospitals: Hospital[] = DEMO_HOSPITALS
): MatchResult {
  const typeMeta = INCIDENT_TYPES.find((t) => t.id === typeId) ?? INCIDENT_TYPES[0];
  const required = typeMeta.requiredCapabilities;

  // Score hospitals by capability coverage, readiness, and travel time
  const scored = hospitals.map((h) => {
    const matchedCaps = required.filter((cap) => h.capabilities.includes(cap));
    const missingCount = required.length - matchedCaps.length;
    const readinessScore = h.readiness === 'Ready' ? 30 : h.readiness === 'Busy' ? 12 : 0;
    const bayScore = h.availableBays > 0 ? 15 : -20;
    const capabilityScore = matchedCaps.length * 40 - missingCount * 60;
    const timePenalty = h.baseEtaMin;

    return {
      hospital: h,
      matchedCaps,
      missingCount,
      score: capabilityScore + readinessScore + bayScore - timePenalty,
    };
  });

  scored.sort((a, b) => b.score - a.score);
  const best = scored[0].hospital;

  // Slight deterministic ETA variation based on location length for demo realism
  const etaOffset = (location.trim().length % 4) - 1;
  const etaMinutes = Math.max(6, best.baseEtaMin + etaOffset);

  // Check if a closer hospital was bypassed due to missing capabilities
  const closerIncapable = hospitals.find(
    (h) =>
      h.id !== best.id &&
      h.baseEtaMin < best.baseEtaMin &&
      required.some((cap) => !h.capabilities.includes(cap))
  );

  const matchReason = closerIncapable
    ? `Matched for ${required.slice(0, 2).join(' & ')} (${best.availableBays} bays open). Bypassed ${closerIncapable.name} (${closerIncapable.baseEtaMin}m) to prevent secondary transfer.`
    : `Matched for ${required.slice(0, 2).join(' & ')} with ${best.readiness.toLowerCase()} trauma readiness (${best.availableBays} bays open).`;

  const sevCode = severity === 'Critical' ? 'CRIT' : severity === 'Urgent' ? 'URG' : 'MOD';
  const locCode = sanitizeSmsToken(location, 14);
  const prepCode = sanitizeSmsToken(required[0] ?? 'TRAUMA', 10);

  const compactSms = `LR1|${incidentId}|SEV:${sevCode}|TYPE:${typeMeta.shortCode}|LOC:${locCode}|HOSP:${best.code}|ETA:${etaMinutes}M|PREP:${prepCode}`;

  return {
    hospital: best,
    etaMinutes,
    matchReason,
    compactSms,
    prepChecklist: typeMeta.prepChecklist,
  };
}

export function createDemoIncident(params: {
  typeId: IncidentTypeId;
  severity: Severity;
  location: string;
  landmark?: string;
  reporterContact?: string;
  channel: 'Web Portal' | 'SMS Fallback';
}): Incident {
  const typeMeta = INCIDENT_TYPES.find((t) => t.id === params.typeId) ?? INCIDENT_TYPES[0];
  const id = `INC-${Math.floor(410 + Math.random() * 580)}`;
  const match = matchHospitalForIncident(params.typeId, params.severity, params.location, id);

  return {
    id,
    typeId: params.typeId,
    typeLabel: typeMeta.label,
    severity: params.severity,
    location: params.location.trim(),
    landmark: params.landmark?.trim() || undefined,
    reporterContact: params.reporterContact?.trim() || undefined,
    channel: params.channel,
    status: 'Matched',
    hospitalId: match.hospital.id,
    hospitalName: match.hospital.name,
    etaMinutes: match.etaMinutes,
    matchReason: match.matchReason,
    compactSms: match.compactSms,
    prepChecklist: match.prepChecklist,
    createdAt: 'Just now',
    isUserSubmitted: true,
  };
}
