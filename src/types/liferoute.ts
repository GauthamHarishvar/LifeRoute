export type IncidentTypeId =
  | 'head_trauma'
  | 'severe_bleeding'
  | 'unconscious'
  | 'multi_vehicle'
  | 'fracture_burns';

export type Severity = 'Critical' | 'Urgent' | 'Moderate';

export type IncidentStatus =
  | 'Reported'
  | 'Matched'
  | 'En Route'
  | 'Acknowledged'
  | 'Arrived';

export type ReadinessStatus = 'Ready' | 'Busy' | 'Limited';

export type Capability =
  | 'CT Scan'
  | 'Trauma OT'
  | 'Blood Bank'
  | 'Neurosurgery'
  | 'ICU / Ventilator'
  | 'Orthopedics'
  | 'Basic Stabilization';

export interface IncidentTypeOption {
  id: IncidentTypeId;
  label: string;
  shortCode: string;
  defaultSeverity: Severity;
  requiredCapabilities: Capability[];
  prepChecklist: string[];
  description: string;
}

export interface Hospital {
  id: string;
  code: string;
  name: string;
  corridor: string;
  level: string;
  distanceKm: number;
  baseEtaMin: number;
  capabilities: Capability[];
  readiness: ReadinessStatus;
  availableBays: number;
  totalBays: number;
  onCallTeam: string;
}

export interface Incident {
  id: string;
  typeId: IncidentTypeId;
  typeLabel: string;
  severity: Severity;
  location: string;
  landmark?: string;
  reporterContact?: string;
  channel: 'Web Portal' | 'SMS Fallback';
  status: IncidentStatus;
  hospitalId: string;
  hospitalName: string;
  etaMinutes: number;
  matchReason: string;
  compactSms: string;
  prepChecklist: string[];
  createdAt: string;
  isUserSubmitted?: boolean;
}
