import type { SupabaseClient } from '@supabase/supabase-js';
import { DEMO_HOSPITALS, INITIAL_DEMO_INCIDENTS } from './data';
import { computeReadiness } from './routing';
import type { Hospital, Incident, IncidentStatus } from './types';

const STORAGE_KEY = 'liferoute_state_v4';
const CHANNEL_NAME = 'liferoute_realtime_sync';
const LOCAL_SYNC_URL = 'http://localhost:4000';

let supabase: SupabaseClient | null = null;
export let isRealtimeConfigured = false;

export function initRealtimeClient(client: SupabaseClient | null) {
  supabase = client;
  isRealtimeConfigured = Boolean(client);
}

export interface SyncState {
  incidents: Incident[];
  hospitals: Hospital[];
}

interface DbIncidentRow {
  id: string;
  payload: Incident;
  created_at_ms: number;
}

interface DbHospitalRow {
  id: string;
  payload: Hospital;
}

function isLocalhost(): boolean {
  return (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  );
}

function readLocalState(): SyncState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SyncState;
      if (parsed && Array.isArray(parsed.incidents) && Array.isArray(parsed.hospitals)) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return { incidents: INITIAL_DEMO_INCIDENTS, hospitals: DEMO_HOSPITALS };
}

function writeLocalState(state: SyncState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

function broadcastLocal(state: SyncState) {
  writeLocalState(state);
  try {
    const bc = new BroadcastChannel(CHANNEL_NAME);
    bc.postMessage({ type: 'SYNC_STATE', state });
    bc.close();
  } catch {
    // ignore
  }
}

export async function fetchSyncState(): Promise<SyncState> {
  if (supabase) {
    const [incRes, hospRes] = await Promise.all([
      supabase
        .from('incidents')
        .select('id, payload, created_at_ms')
        .order('created_at_ms', { ascending: false })
        .limit(50),
      supabase.from('hospitals').select('id, payload'),
    ]);

    let incidents = INITIAL_DEMO_INCIDENTS;
    if (!incRes.error && incRes.data) {
      if (incRes.data.length === 0) {
        await supabase.from('incidents').upsert(
          INITIAL_DEMO_INCIDENTS.map((inc) => ({
            id: inc.id,
            payload: inc,
            created_at_ms: inc.createdAtMs,
          }))
        );
      } else {
        incidents = (incRes.data as DbIncidentRow[]).map((row) => row.payload);
      }
    }

    let hospitals = DEMO_HOSPITALS;
    if (!hospRes.error && hospRes.data) {
      if (hospRes.data.length === 0) {
        await supabase.from('hospitals').upsert(
          DEMO_HOSPITALS.map((h) => ({ id: h.id, payload: h }))
        );
      } else {
        const map = new Map(
          (hospRes.data as DbHospitalRow[]).map((row) => [row.id, row.payload])
        );
        hospitals = DEMO_HOSPITALS.map((base) => map.get(base.id) ?? base);
      }
    }

    return { incidents, hospitals };
  }

  if (isLocalhost()) {
    try {
      const res = await fetch(`${LOCAL_SYNC_URL}/state`);
      if (res.ok) {
        const state = (await res.json()) as SyncState;
        writeLocalState(state);
        return state;
      }
    } catch {
      // Fallback to localStorage
    }
  }

  return readLocalState();
}

export async function publishIncident(incident: Incident): Promise<SyncState> {
  if (supabase) {
    const current = await fetchSyncState();
    const nextHospitals = current.hospitals.map((h) => {
      if (h.id !== incident.hospitalId) return h;
      const nextBays = Math.max(0, h.availableBays - 1);
      return { ...h, availableBays: nextBays, readiness: computeReadiness(nextBays) };
    });
    const updatedHospital = nextHospitals.find((h) => h.id === incident.hospitalId);

    await supabase.from('incidents').upsert({
      id: incident.id,
      payload: incident,
      created_at_ms: incident.createdAtMs,
    });
    if (updatedHospital) {
      await supabase
        .from('hospitals')
        .upsert({ id: updatedHospital.id, payload: updatedHospital });
    }

    return {
      incidents: [incident, ...current.incidents.filter((i) => i.id !== incident.id)],
      hospitals: nextHospitals,
    };
  }

  if (isLocalhost()) {
    try {
      const res = await fetch(`${LOCAL_SYNC_URL}/incidents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(incident),
      });
      if (res.ok) {
        const state = (await res.json()) as SyncState;
        writeLocalState(state);
        return state;
      }
    } catch {
      // Fallback below
    }
  }

  const prev = readLocalState();
  const nextHospitals = prev.hospitals.map((h) => {
    if (h.id !== incident.hospitalId) return h;
    const nextBays = Math.max(0, h.availableBays - 1);
    return { ...h, availableBays: nextBays, readiness: computeReadiness(nextBays) };
  });
  const next: SyncState = {
    incidents: [incident, ...prev.incidents.filter((i) => i.id !== incident.id)],
    hospitals: nextHospitals,
  };
  broadcastLocal(next);
  return next;
}

export async function updateIncidentStatus(
  incidentId: string,
  status: IncidentStatus,
  currentState: SyncState
): Promise<SyncState> {
  const prevInc = currentState.incidents.find((i) => i.id === incidentId);
  const updatedIncidents = currentState.incidents.map((inc) =>
    inc.id === incidentId ? { ...inc, status } : inc
  );
  const target = updatedIncidents.find((i) => i.id === incidentId);

  let updatedHospitals = currentState.hospitals;
  if (prevInc && prevInc.status !== 'Arrived' && status === 'Arrived') {
    updatedHospitals = currentState.hospitals.map((h) => {
      if (h.id !== prevInc.hospitalId) return h;
      const nextBays = Math.min(h.totalBays, h.availableBays + 1);
      return { ...h, availableBays: nextBays, readiness: computeReadiness(nextBays) };
    });
  }

  if (supabase && target) {
    await supabase.from('incidents').update({ payload: target }).eq('id', incidentId);
    if (prevInc && prevInc.status !== 'Arrived' && status === 'Arrived') {
      const updatedHosp = updatedHospitals.find((h) => h.id === prevInc.hospitalId);
      if (updatedHosp) {
        await supabase
          .from('hospitals')
          .upsert({ id: updatedHosp.id, payload: updatedHosp });
      }
    }
    return { incidents: updatedIncidents, hospitals: updatedHospitals };
  }

  if (isLocalhost()) {
    try {
      const res = await fetch(`${LOCAL_SYNC_URL}/incidents/${encodeURIComponent(incidentId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const state = (await res.json()) as SyncState;
        writeLocalState(state);
        return state;
      }
    } catch {
      // Fallback below
    }
  }

  const next: SyncState = { incidents: updatedIncidents, hospitals: updatedHospitals };
  broadcastLocal(next);
  return next;
}

export async function updateHospitalBays(
  hospitalId: string,
  availableBays: number,
  currentState: SyncState
): Promise<SyncState> {
  const updatedHospitals = currentState.hospitals.map((h) => {
    if (h.id !== hospitalId) return h;
    const clamped = Math.max(0, Math.min(h.totalBays, availableBays));
    return { ...h, availableBays: clamped, readiness: computeReadiness(clamped) };
  });

  if (supabase) {
    const target = updatedHospitals.find((h) => h.id === hospitalId);
    if (target) {
      await supabase.from('hospitals').upsert({ id: target.id, payload: target });
    }
    return { ...currentState, hospitals: updatedHospitals };
  }

  if (isLocalhost()) {
    try {
      const res = await fetch(`${LOCAL_SYNC_URL}/hospitals/${encodeURIComponent(hospitalId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ availableBays }),
      });
      if (res.ok) {
        const state = (await res.json()) as SyncState;
        writeLocalState(state);
        return state;
      }
    } catch {
      // Fallback below
    }
  }

  const next: SyncState = { ...currentState, hospitals: updatedHospitals };
  broadcastLocal(next);
  return next;
}

export async function resetDemoIncidents(): Promise<SyncState> {
  if (supabase) {
    await Promise.all([
      supabase.from('incidents').delete().neq('id', ''),
      supabase.from('hospitals').delete().neq('id', ''),
    ]);
    await Promise.all([
      supabase.from('incidents').upsert(
        INITIAL_DEMO_INCIDENTS.map((inc) => ({
          id: inc.id,
          payload: inc,
          created_at_ms: inc.createdAtMs,
        }))
      ),
      supabase.from('hospitals').upsert(
        DEMO_HOSPITALS.map((h) => ({ id: h.id, payload: h }))
      ),
    ]);
    return { incidents: INITIAL_DEMO_INCIDENTS, hospitals: DEMO_HOSPITALS };
  }

  if (isLocalhost()) {
    try {
      const res = await fetch(`${LOCAL_SYNC_URL}/reset`, { method: 'POST' });
      if (res.ok) {
        const state = (await res.json()) as SyncState;
        writeLocalState(state);
        return state;
      }
    } catch {
      // Fallback below
    }
  }

  const next: SyncState = { incidents: INITIAL_DEMO_INCIDENTS, hospitals: DEMO_HOSPITALS };
  broadcastLocal(next);
  return next;
}

export function subscribeToSyncState(onUpdate: (state: SyncState) => void): () => void {
  if (supabase) {
    const channel = supabase
      .channel('liferoute-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'incidents' },
        async () => {
          const fresh = await fetchSyncState();
          onUpdate(fresh);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'hospitals' },
        async () => {
          const fresh = await fetchSyncState();
          onUpdate(fresh);
        }
      )
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  }

  let es: EventSource | null = null;
  if (isLocalhost() && typeof EventSource !== 'undefined') {
    try {
      es = new EventSource(`${LOCAL_SYNC_URL}/events`);
      es.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data) as SyncState;
          if (parsed && Array.isArray(parsed.incidents) && Array.isArray(parsed.hospitals)) {
            writeLocalState(parsed);
            onUpdate(parsed);
          }
        } catch {
          // ignore
        }
      };
    } catch {
      // ignore
    }
  }

  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      onUpdate(readLocalState());
    }
  };
  window.addEventListener('storage', handleStorage);

  let bc: BroadcastChannel | null = null;
  try {
    bc = new BroadcastChannel(CHANNEL_NAME);
    bc.onmessage = (e) => {
      if (e.data?.type === 'SYNC_STATE' && e.data.state) {
        onUpdate(e.data.state as SyncState);
      }
    };
  } catch {
    // ignore
  }

  return () => {
    es?.close();
    window.removeEventListener('storage', handleStorage);
    bc?.close();
  };
}
