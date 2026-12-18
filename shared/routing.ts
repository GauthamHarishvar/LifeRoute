import { DEMO_HOSPITALS, INCIDENT_TYPES } from './data';
import type { Hospital, Incident, IncidentTypeId, Severity } from './types';

export function previewMatch(
  typeId: IncidentTypeId,
  location: string,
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

  return {
    hospital: best,
    etaMinutes,
    matchReason,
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
}): Incident {
  const id = `INC-${Math.floor(410 + Math.random() * 580)}`;
  const match = previewMatch(params.typeId, params.location);

  return {
    id,
    typeId: params.typeId,
    typeLabel: match.typeLabel,
    severity: params.severity,
    location: params.location.trim(),
    landmark: params.landmark?.trim() || undefined,
    reporterContact: params.reporterContact?.trim() || undefined,
    status: 'Matched',
    hospitalId: match.hospital.id,
    hospitalCode: match.hospital.code,
    hospitalName: match.hospital.name,
    etaMinutes: match.etaMinutes,
    matchReason: match.matchReason,
    prepChecklist: match.prepChecklist,
    createdAt: 'Just now',
    createdAtMs: Date.now(),
  };
}
