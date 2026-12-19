export type IncidentTypeId =
  | 'head_trauma'
  | 'severe_bleeding'
  | 'unconscious'
  | 'multi_vehicle'
  | 'fracture_burns';

export type Severity = 'Critical' | 'Urgent' | 'Moderate';

export type IncidentStatus = 'Matched' | 'Acknowledged' | 'En Route' | 'Arrived';

export type ReadinessStatus = 'Ready' | 'Busy' | 'Limited' | 'Full';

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
  defaultSeverity: Severity;
  requiredCapabilities: Capability[];
  prepChecklist: string[];
}

export interface Hospital {
  id: string;
  code: string;
  passcode: string;
  name: string;
  corridor: string;
  level: string;
  lat: number;
  lng: number;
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
  lat?: number;
  lng?: number;
  landmark?: string;
  reporterContact?: string;
  source?: 'Web' | 'SMS';
  status: IncidentStatus;
  hospitalId: string;
  hospitalCode: string;
  hospitalName: string;
  etaMinutes: number;
  matchReason: string;
  prepChecklist: string[];
  createdAt: string;
  createdAtMs: number;
}
