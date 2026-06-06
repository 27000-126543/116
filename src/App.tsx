import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import Login from '@/pages/Login';
import MainConsole from '@/pages/MainConsole';
import RoutePlanning from '@/pages/RoutePlanning';
import ApprovalManagement from '@/pages/ApprovalManagement';
import Statistics from '@/pages/Statistics';
import AccidentReplay from '@/pages/AccidentReplay';
import Settings from '@/pages/Settings';
import { useAuthStore } from '@/store/useAuthStore';
import { useFlightSimulation } from '@/hooks/useFlightSimulation';
import { useCollisionDetection } from '@/hooks/useCollisionDetection';
import { useWeatherMonitor } from '@/hooks/useWeatherMonitor';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const currentUser = useAuthStore((state) => state.currentUser);
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function AppContent() {
  const currentUser = useAuthStore((state) => state.currentUser);

  useFlightSimulation();
  useCollisionDetection();
  useWeatherMonitor();

  if (!currentUser) {
    return <Login />;
  }

  return (
    <Routes>
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route path="/" element={<MainConsole />} />
      <Route path="/planning" element={<RoutePlanning />} />
      <Route path="/approval" element={<ApprovalManagement />} />
      <Route path="/statistics" element={<Statistics />} />
      <Route path="/replay" element={<AccidentReplay />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
