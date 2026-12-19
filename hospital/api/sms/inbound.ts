import { createClient } from '@supabase/supabase-js';
import { DEMO_HOSPITALS, INCIDENT_TYPES } from '../../shared/data';
import { buildIncident, generateReportId } from '../../shared/routing';
import type { IncidentTypeId } from '../../shared/types';

function inferTypeId(text: string): IncidentTypeId {
  const upper = text.toUpperCase();
  if (upper.includes('BLEED') || upper.includes('HEMORRHAGE')) return 'severe_bleeding';
  if (upper.includes('UNCONSCIOUS') || upper.includes('BREATH')) return 'unconscious';
  if (upper.includes('MULTI')) return 'multi_vehicle';
  if (upper.includes('FRACTURE') || upper.includes('BURN')) return 'fracture_burns';
  return 'head_trauma';
}

export default async function handler(req: { method?: string; body?: Record<string, string> }, res: { status: (code: number) => { json: (data: unknown) => void } }) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const rawBody = (req.body?.Body || req.body?.message || req.body?.text || '').trim();
  const from = (req.body?.From || req.body?.sender || '').trim();
  if (!rawBody) {
    res.status(400).json({ error: 'Empty SMS body' });
    return;
  }

  // Parse: LIFEROUTE LR-7F42 | SEVERE BLEEDING | NH-83 Kinathukadavu | POL-MC
  const parts = rawBody.split('|').map((p) => p.trim());
  const firstTokens = (parts[0] || '').split(/\s+/);
  const idMatch = firstTokens.find((t) => /^LR-[A-Z0-9]+$/i.test(t));
  const reportId = idMatch ? idMatch.toUpperCase() : generateReportId();

  const typeId = inferTypeId(parts[1] || rawBody);
  const typeMeta = INCIDENT_TYPES.find((t) => t.id === typeId) ?? INCIDENT_TYPES[0];
  const location = parts[2] || rawBody;
  const hospCode = (parts[3] || '').toUpperCase();
  const targetHospital = DEMO_HOSPITALS.find((h) => h.code === hospCode) ?? DEMO_HOSPITALS[0];

  const incident = buildIncident({
    id: reportId,
    typeId,
    severity: typeMeta.defaultSeverity,
    location,
    lat: targetHospital.lat,
    lng: targetHospital.lng,
    selectedHospitalId: targetHospital.id,
    reporterContact: from || undefined,
    source: 'SMS',
  });

  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  if (url && key) {
    const supabase = createClient(url, key);
    // Deduplicate by report ID so delayed web request cannot create a duplicate
    await supabase.from('incidents').upsert({
      id: incident.id,
      payload: incident,
      created_at_ms: incident.createdAtMs,
    });
  }

  res.status(200).json({ ok: true, id: incident.id, hospitalCode: incident.hospitalCode });
}
