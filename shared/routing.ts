import { DEMO_HOSPITALS, INCIDENT_TYPES } from './data';
import type { Hospital, Incident, IncidentTypeId, Severity } from './types';

function sanitizeToken(text: string, maxLen = 12): string {
  return (
    text
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, maxLen) || 'HWY-LOC'
  );
}

export function previewMatchAndSms(
  typeId: IncidentTypeId,
  severity: Severity,
  location: string,
  incidentId = 'INC-NEW',
  hospitals: Hospital[] = DEMO_HOSPITALS
) {
  const typeMeta = INCIDENT_TYPES.find((t) => t.id === typeId) ?? INCIDENT_TYPES[0];
  const required = typeMeta.requiredCapabilities;

  const scored = hospitals
    .map((h) => {
      const matched = required.filter((cap) => h.capabilities.includes(cap));
      const missing = required.length - matched.length;
      const readinessScore = h.readiness === 'Ready' ? 30 : h.readiness === 'Busy' ? 12 : 0;
      const bayScore = h.availableBays > 0 ? 15 : -25;
      const score = matched.length * 40 - missing * 60 + readinessScore + bayScore - h.baseEtaMin;
      return { hospital: h, score };
    })
    .sort((a, b) => b.score - a.score);

  const best = scored[0].hospital;
  const etaOffset = (location.trim().length % 4) - 1;
  const etaMinutes = Math.max(5, best.baseEtaMin + etaOffset);

  const bypassed = hospitals.find(
    (h) =>
      h.id !== best.id &&
      h.baseEtaMin < best.baseEtaMin &&
      required.some((cap) => !h.capabilities.includes(cap))
  );

  const matchReason = bypassed
    ? `${required.slice(0, 2).join(' + ')} ready (bypassed ${bypassed.baseEtaMin}m ${bypassed.code})`
    : `${required.slice(0, 2).join(' + ')} ready (${best.availableBays} bays open)`;

  const sevCode = severity === 'Critical' ? 'CRIT' : severity === 'Urgent' ? 'URG' : 'MOD';
  const locCode = sanitizeToken(location, 12);
  const compactSms = `LR1|${incidentId}|${sevCode}|${typeMeta.shortCode}|${locCode}|${best.code}|${etaMinutes}M`;

  return {
    hospital: best,
    etaMinutes,
    matchReason,
    compactSms,
    prepChecklist: typeMeta.prepChecklist,
    typeLabel: typeMeta.label,
  };
}

export function buildIncident(params: {
  typeId: IncidentTypeId;
  severity: Severity;
  location: string;
  landmark?: string;
  reporterContact?: string;
  channel: 'Web' | 'SMS';
}): Incident {
  const id = `INC-${Math.floor(410 + Math.random() * 580)}`;
  const match = previewMatchAndSms(params.typeId, params.severity, params.location, id);

  return {
    id,
    typeId: params.typeId,
    typeLabel: match.typeLabel,
    severity: params.severity,
    location: params.location.trim(),
    landmark: params.landmark?.trim() || undefined,
    reporterContact: params.reporterContact?.trim() || undefined,
    channel: params.channel,
    status: 'Matched',
    hospitalId: match.hospital.id,
    hospitalCode: match.hospital.code,
    hospitalName: match.hospital.name,
    etaMinutes: match.etaMinutes,
    matchReason: match.matchReason,
    compactSms: match.compactSms,
    prepChecklist: match.prepChecklist,
    createdAt: 'Just now',
    createdAtMs: Date.now(),
  };
}
