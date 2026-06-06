import { useMemo } from 'react';
import Dashboard from '@/components/layout/Dashboard';
import Scene from '@/components/3d/Scene';
import Navigation from '@/components/ui/Navigation';
import AircraftPanel from '@/components/ui/AircraftPanel';
import LandingPadPanel from '@/components/ui/LandingPadPanel';
import DispatchScreen from '@/components/ui/DispatchScreen';
import { useAlertModal } from '@/components/ui/AlertModal';
import { useSceneStore } from '@/store/useSceneStore';
import { useAircraftStore } from '@/store/useAircraftStore';

export default function MainConsole() {
  const { selectedAircraftId, setSelectedAircraft } = useSceneStore();
  const { aircraft, landingPads } = useAircraftStore();
  const { AlertModalComponent } = useAlertModal();

  const selected = aircraft.find((a) => a.id === selectedAircraftId);

  const LeftPanel = () => (
    <div className="p-4 space-y-4 h-full overflow-y-auto">
      <AircraftPanel />
      <LandingPadPanel />
    </div>
  );

  const RightPanel = () => (
    <div className="p-4 space-y-4 h-full overflow-y-auto">
      <DispatchScreen />
    </div>
  );

  return (
    <div className="h-full w-full flex flex-col bg-dark-950">
      <Navigation />
      <div className="flex-1 overflow-hidden">
        <Dashboard
          leftPanel={<LeftPanel />}
          rightPanel={<RightPanel />}
          selectedAircraftId={selectedAircraftId}
          onSelectAircraft={setSelectedAircraft}
        >
          <Scene />
        </Dashboard>
      </div>
      {AlertModalComponent}
    </div>
  );
}
