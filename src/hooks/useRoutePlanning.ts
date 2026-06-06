import { useState, useCallback, useRef, useEffect } from 'react';
import { useAircraftStore } from '../store/useAircraftStore';
import { planRoute } from '../utils/routePlanner';
import type { Position3D, RoutePoint } from '../types';

interface PlanningState {
  isPlanning: boolean;
  progress: number;
  previewRoute: RoutePoint[] | null;
  error: string | null;
}

export function useRoutePlanning(aircraftId: string) {
  const { aircraft: allAircraft, noFlyZones, updateAircraftPosition } = useAircraftStore();
  const [state, setState] = useState<PlanningState>({
    isPlanning: false,
    progress: 0,
    previewRoute: null,
    error: null,
  });
  const planningRef = useRef<boolean>(false);

  const currentAircraft = allAircraft.find(ac => ac.id === aircraftId);

  const calculateRouteDistance = (route: RoutePoint[]): number => {
    let distance = 0;
    for (let i = 1; i < route.length; i++) {
      distance += Math.sqrt(
        Math.pow(route[i].x - route[i - 1].x, 2) +
        Math.pow(route[i].y - route[i - 1].y, 2)
      );
    }
    return Math.round(distance);
  };

  const planFlightRoute = useCallback(async (
    start: Position3D, end: Position3D) => {
    if (planningRef.current) return;
    planningRef.current = true;

    setState(prev => ({ ...prev, isPlanning: true, progress: 0, error: null }));

    try {
      for (let i = 0; i <= 100; i += 20) {
        await new Promise(resolve => setTimeout(resolve, 50));
        setState(prev => ({ ...prev, progress: i }));
      }

      const obstacles: Position3D[] = [];
      const otherRoutes = allAircraft
        .filter(ac => ac.id !== aircraftId && ac.route.length > 0)
        .map(ac => ac.route);

      const route = planRoute(start, end, noFlyZones, obstacles, otherRoutes);

      if (route.length > 0) {
        setState(prev => ({
          ...prev,
          isPlanning: false,
          progress: 100,
          previewRoute: route,
        }));
      } else {
        setState(prev => ({
          ...prev,
          isPlanning: false,
          progress: 100,
          error: '无法找到可行航线',
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        isPlanning: false,
        progress: 0,
        error: error instanceof Error ? error.message : '航线规划失败',
      }));
    } finally {
      planningRef.current = false;
    }
  }, [aircraftId, noFlyZones, allAircraft]);

  const clearPreview = useCallback(() => {
    setState(prev => ({ ...prev, previewRoute: null, error: null }));
  }, []);

  const applyRoute = useCallback(() => {
    if (!state.previewRoute || !currentAircraft) return false;

    updateAircraftPosition(aircraftId, state.previewRoute[0]);

    setState(prev => ({ ...prev, previewRoute: null }));
    return true;
  }, [state.previewRoute, currentAircraft, aircraftId]);

  useEffect(() => {
    return () => {
      planningRef.current = false;
    };
  }, []);

  return {
    isPlanning: state.isPlanning,
    progress: state.progress,
    previewRoute: state.previewRoute,
    error: state.error,
    routeDistance: state.previewRoute ? calculateRouteDistance(state.previewRoute) : 0,
    planFlightRoute,
    clearPreview,
    applyRoute,
  };
}
