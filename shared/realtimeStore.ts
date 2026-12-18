import type { SupabaseClient } from '@supabase/supabase-js';
import { INITIAL_DEMO_INCIDENTS } from './data';
import type { Incident, IncidentStatus } from './types';

const STORAGE_KEY = 'liferoute_incidents_v3';
const CHANNEL_NAME = 'liferoute_realtime_sync';
const LOCAL_SYNC_URL = 'http://localhost:4000';

let supabase: SupabaseClient | null = null;
export let isRealtimeConfigured = false;

export function initRealtimeClient(client: SupabaseClient | null) {
  supabase = client;
  isRealtimeConfigured = Boolean(client);
}

interface DbIncidentRow {
  id: string;
  payload: Incident;
  created_at_ms: number;
}

function isLocalhost(): boolean {
  return (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  );
}

function readLocalIncidents(): Incident[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Incident[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return INITIAL_DEMO_INCIDENTS;
}

function writeLocalIncidents(incidents: Incident[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(incidents));
  } catch {
    // ignore
  }
}

export async function fetchIncidents(): Promise<Incident[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('incidents')
      .select('id, payload, created_at_ms')
      .order('created_at_ms', { ascending: false })
      .limit(50);

    if (!error && data) {
      if (data.length === 0) {
        await supabase.from('incidents').upsert(
          INITIAL_DEMO_INCIDENTS.map((inc) => ({
            id: inc.id,
            payload: inc,
            created_at_ms: inc.createdAtMs,
          }))
        );
        return INITIAL_DEMO_INCIDENTS;
      }
      return (data as DbIncidentRow[]).map((row) => row.payload);
    }
  }

  if (isLocalhost()) {
    try {
      const res = await fetch(`${LOCAL_SYNC_URL}/incidents`);
      if (res.ok) {
        const list = (await res.json()) as Incident[];
        writeLocalIncidents(list);
        return list;
      }
    } catch {
      // Fallback to localStorage if sync server isn't running
    }
  }

  return readLocalIncidents();
}

export async function publishIncident(incident: Incident): Promise<void> {
  if (supabase) {
    await supabase.from('incidents').upsert({
      id: incident.id,
      payload: incident,
      created_at_ms: incident.createdAtMs,
    });
    return;
  }

  if (isLocalhost()) {
    try {
      const res = await fetch(`${LOCAL_SYNC_URL}/incidents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(incident),
      });
      if (res.ok) return;
    } catch {
      // Fallback below
    }
  }

  const next = [incident, ...readLocalIncidents().filter((i) => i.id !== incident.id)];
  writeLocalIncidents(next);
  try {
    const bc = new BroadcastChannel(CHANNEL_NAME);
    bc.postMessage({ type: 'SYNC', incidents: next });
    bc.close();
  } catch {
    // ignore
  }
}

export async function updateIncidentStatus(
  incidentId: string,
  status: IncidentStatus,
  currentList: Incident[]
): Promise<Incident[]> {
  const updated = currentList.map((inc) => (inc.id === incidentId ? { ...inc, status } : inc));
  const target = updated.find((i) => i.id === incidentId);

  if (supabase && target) {
    await supabase
      .from('incidents')
      .update({ payload: target })
      .eq('id', incidentId);
    return updated;
  }

  if (isLocalhost()) {
    try {
      const res = await fetch(`${LOCAL_SYNC_URL}/incidents/${encodeURIComponent(incidentId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) return updated;
    } catch {
      // Fallback below
    }
  }

  writeLocalIncidents(updated);
  try {
    const bc = new BroadcastChannel(CHANNEL_NAME);
    bc.postMessage({ type: 'SYNC', incidents: updated });
    bc.close();
  } catch {
    // ignore
  }
  return updated;
}

export async function resetDemoIncidents(): Promise<Incident[]> {
  if (supabase) {
    await supabase.from('incidents').delete().neq('id', '');
    await supabase.from('incidents').upsert(
      INITIAL_DEMO_INCIDENTS.map((inc) => ({
        id: inc.id,
        payload: inc,
        created_at_ms: inc.createdAtMs,
      }))
    );
    return INITIAL_DEMO_INCIDENTS;
  }

  if (isLocalhost()) {
    try {
      const res = await fetch(`${LOCAL_SYNC_URL}/reset`, { method: 'POST' });
      if (res.ok) return (await res.json()) as Incident[];
    } catch {
      // Fallback below
    }
  }

  writeLocalIncidents(INITIAL_DEMO_INCIDENTS);
  try {
    const bc = new BroadcastChannel(CHANNEL_NAME);
    bc.postMessage({ type: 'SYNC', incidents: INITIAL_DEMO_INCIDENTS });
    bc.close();
  } catch {
    // ignore
  }
  return INITIAL_DEMO_INCIDENTS;
}

export function subscribeToIncidents(onUpdate: (incidents: Incident[]) => void): () => void {
  if (supabase) {
    const channel = supabase
      .channel('incidents-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'incidents' },
        async () => {
          const fresh = await fetchIncidents();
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
          const parsed = JSON.parse(event.data) as Incident[];
          if (Array.isArray(parsed)) {
            writeLocalIncidents(parsed);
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
      onUpdate(readLocalIncidents());
    }
  };
  window.addEventListener('storage', handleStorage);

  let bc: BroadcastChannel | null = null;
  try {
    bc = new BroadcastChannel(CHANNEL_NAME);
    bc.onmessage = (e) => {
      if (e.data?.type === 'SYNC' && Array.isArray(e.data.incidents)) {
        onUpdate(e.data.incidents);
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
