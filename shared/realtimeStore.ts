import type { SupabaseClient } from '@supabase/supabase-js';
import { INITIAL_DEMO_INCIDENTS } from './data';
import type { Incident, IncidentStatus } from './types';

const STORAGE_KEY = 'liferoute_incidents_v3';
const CHANNEL_NAME = 'liferoute_realtime_sync';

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
        // Seed initial demo incidents into Supabase once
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
    window.removeEventListener('storage', handleStorage);
    bc?.close();
  };
}
