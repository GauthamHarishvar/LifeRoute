import { useEffect, useState } from 'react';
import { EmergencyRequestDemo } from './components/EmergencyRequestDemo';
import { HospitalDashboard } from './components/HospitalDashboard';
import { type AppView, Navbar } from './components/Navbar';
import { OfficialWebsite } from './components/OfficialWebsite';
import { DEMO_HOSPITALS, INITIAL_DEMO_INCIDENTS } from './data/demoData';
import type { Incident, IncidentStatus } from './types/liferoute';

const STORAGE_KEY = 'liferoute_demo_incidents_v1';

function loadInitialIncidents(): Incident[] {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Incident[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to default demo incidents
  }
  return INITIAL_DEMO_INCIDENTS;
}

export function App() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [incidents, setIncidents] = useState<Incident[]>(loadInitialIncidents);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(incidents));
    } catch {
      // Ignore storage errors
    }
  }, [incidents]);

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleIncidentCreated = (newIncident: Incident) => {
    setIncidents((prev) => [newIncident, ...prev]);
  };

  const handleUpdateStatus = (incidentId: string, nextStatus: IncidentStatus) => {
    setIncidents((prev) =>
      prev.map((inc) => (inc.id === incidentId ? { ...inc, status: nextStatus } : inc))
    );
  };

  const handleResetDemo = () => {
    setIncidents(INITIAL_DEMO_INCIDENTS);
  };

  const activeIncidentCount = incidents.filter((i) => i.status !== 'Arrived').length;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FAF8F4] text-[#1A1D1B]">
      <Navbar
        activeView={activeView}
        onNavigate={handleNavigate}
        activeIncidentCount={activeIncidentCount}
      />

      <main>
        {activeView === 'home' && <OfficialWebsite onNavigate={handleNavigate} />}

        {activeView === 'report' && (
          <EmergencyRequestDemo
            onIncidentCreated={handleIncidentCreated}
            onOpenDashboard={() => handleNavigate('dashboard')}
          />
        )}

        {activeView === 'dashboard' && (
          <HospitalDashboard
            incidents={incidents}
            hospitals={DEMO_HOSPITALS}
            onUpdateStatus={handleUpdateStatus}
            onResetDemo={handleResetDemo}
            onNewReport={() => handleNavigate('report')}
          />
        )}
      </main>
    </div>
  );
}

export default App;
