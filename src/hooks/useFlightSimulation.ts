import { useEffect, useRef } from 'react';
import { useAircraftStore } from '../store/useAircraftStore';
import type { Aircraft, Position3D, RoutePoint } from '../types';

export function useFlightSimulation() {
  const { aircraft, updateAircraftPosition, updateAircraftStatus, addWorkOrder } = useAircraftStore();
  const animationRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);
  const batteryDrainRef = useRef<Map<string, number>>(new Map());
  const faultCooldownRef = useRef<Map<string, number>>(new Map());
  const routeProgressRef = useRef<Map<string, number>>(new Map());

  const updatePosition = (ac: Aircraft, deltaTime: number): Position3D => {
    if (ac.route.length === 0) {
      const headingRad = (ac.heading * Math.PI) / 180;
      const speedMs = (ac.speed * 1000) / 3600;
      const distance = speedMs * deltaTime;
      return {
        x: ac.position.x + Math.cos(headingRad) * distance,
        y: ac.position.y,
        z: ac.position.z + Math.sin(headingRad) * distance,
      };
    }

    let progress = routeProgressRef.current.get(ac.id) || 0;
    const currentPointIndex = Math.floor(progress);
    const nextPointIndex = Math.min(currentPointIndex + 1, ac.route.length - 1);
    
    if (currentPointIndex >= ac.route.length - 1) {
      return { ...ac.position };
    }

    const currentPoint: RoutePoint = ac.route[currentPointIndex];
    const nextPoint: RoutePoint = ac.route[nextPointIndex];
    const segmentProgress = progress - currentPointIndex;

    const speedMs = (ac.speed * 1000) / 3600;
    const distance = speedMs * deltaTime;
    const segmentLength = Math.sqrt(
      Math.pow(nextPoint.x - currentPoint.x, 2) +
      Math.pow(nextPoint.y - currentPoint.y, 2) +
      Math.pow(nextPoint.z - currentPoint.z, 2)
    );

    if (segmentLength > 0) {
      const progressIncrement = distance / segmentLength;
      progress = Math.min(progress + progressIncrement, ac.route.length - 1);
      routeProgressRef.current.set(ac.id, progress);
    }

    const t = Math.min(segmentProgress + (segmentLength > 0 ? distance / segmentLength : 0), 1);
    const newProgress = Math.min(progress + (segmentLength > 0 ? distance / segmentLength : 0), ac.route.length - 1);
    const newT = newProgress - Math.floor(newProgress);

    const targetPoint = ac.route[Math.min(Math.floor(newProgress) + 1, ac.route.length - 1)];
    const startPoint = ac.route[Math.floor(newProgress)];

    const newPos = {
      x: startPoint.x + (targetPoint.x - startPoint.x) * newT,
      y: startPoint.y + (targetPoint.y - startPoint.y) * newT,
      z: startPoint.z + (targetPoint.z - startPoint.z) * newT,
    };

    return newPos;
  };

  const hasReachedDestination = (ac: Aircraft): boolean => {
    if (ac.route.length === 0) return false;
    const progress = routeProgressRef.current.get(ac.id) || 0;
    return progress >= ac.route.length - 1 - 0.1;
  };

  const simulateFault = (ac: Aircraft) => {
    const now = Date.now();
    const lastFault = faultCooldownRef.current.get(ac.id) || 0;
    if (now - lastFault < 30000) return;
    if (Math.random() > 0.001) return;

    faultCooldownRef.current.set(ac.id, now);
    addWorkOrder({
      aircraftId: ac.id,
      technicianId: 'auto',
      type: 'fault_repair',
      description: '飞行器检测到系统故障，需要紧急维修',
      status: 'pending',
      priority: 'high',
      position: { ...ac.position },
    });
    updateAircraftStatus(ac.id, 'emergency');
  };

  const updateHeading = (ac: Aircraft): number => {
    if (ac.route.length === 0) return ac.heading;
    
    const progress = routeProgressRef.current.get(ac.id) || 0;
    const currentIndex = Math.floor(progress);
    const nextIndex = Math.min(currentIndex + 1, ac.route.length - 1);
    
    if (currentIndex >= ac.route.length - 1) return ac.heading;
    
    const current = ac.route[currentIndex];
    const next = ac.route[nextIndex];
    const dx = next.x - current.x;
    const dz = next.z - current.z;
    const heading = Math.atan2(dz, dx) * (180 / Math.PI);
    
    return heading;
  };

  const animate = (time: number) => {
    if (lastTimeRef.current === 0) lastTimeRef.current = time;
    const deltaTime = Math.min((time - lastTimeRef.current) / 1000, 0.1);
    lastTimeRef.current = time;

    aircraft.forEach(ac => {
      if (ac.status !== 'flying' && ac.status !== 'returning') return;

      const newPos = updatePosition(ac, deltaTime);
      const newHeading = updateHeading(ac);
      
      const aircraftState = useAircraftStore.getState().aircraft.find(a => a.id === ac.id);
      if (aircraftState) {
        useAircraftStore.setState(state => ({
          aircraft: state.aircraft.map(a =>
            a.id === ac.id
              ? { ...a, position: newPos, altitude: newPos.y, heading: newHeading }
              : a
          ),
        }));
      }

      const drainRate = 0.05 * deltaTime;
      const currentDrain = (batteryDrainRef.current.get(ac.id) || 0) + drainRate;
      batteryDrainRef.current.set(ac.id, currentDrain);

      if (currentDrain >= 1) {
        useAircraftStore.setState(state => {
          const target = state.aircraft.find(a => a.id === ac.id);
          if (!target) return state;
          
          const newBattery = Math.max(0, target.battery - 1);
          const newStatus = newBattery < 20 && target.status === 'flying' ? 'returning' : target.status;
          
          return {
            aircraft: state.aircraft.map(a =>
              a.id === ac.id ? { ...a, battery: newBattery, status: newStatus } : a
            ),
          };
        });
        batteryDrainRef.current.set(ac.id, 0);
      }

      const currentAircraft = useAircraftStore.getState().aircraft.find(a => a.id === ac.id);
      if (currentAircraft?.status === 'flying' && hasReachedDestination(ac)) {
        updateAircraftStatus(ac.id, 'landing');
      }

      if (currentAircraft?.status === 'flying') {
        simulateFault(ac);
      }
    });

    animationRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [aircraft]);

  return { isRunning: !!animationRef.current };
}
