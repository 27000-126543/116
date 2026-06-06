import { useEffect, useRef, useState } from 'react';
import { useAircraftStore } from '../store/useAircraftStore';
import { calculateCollisionProbability } from '../utils/collisionDetector';
import type { Aircraft } from '../types';

export function useCollisionDetection() {
  const { aircraft, addCollisionAlert, updateAircraftPosition } = useAircraftStore();
  const [activeAlerts, setActiveAlerts] = useState<number>(0);
  const [lastCheck, setLastCheck] = useState<number>(0);
  const animationRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);
  const alertCooldownRef = useRef<Map<string, number>>(new Map());
  const routeCooldownRef = useRef<Map<string, number>>(new Map());

  const getFlyingAircraft = (): Aircraft[] => {
    return aircraft.filter(ac => ac.status === 'flying' || ac.status === 'returning');
  };

  const adjustAircraftRoute = (highPriority: Aircraft, lowPriority: Aircraft) => {
    const now = Date.now();
    const lastAdjust = routeCooldownRef.current.get(highPriority.id) || 0;
    if (now - lastAdjust < 5000) return;
    routeCooldownRef.current.set(highPriority.id, now);

    const newAltitudeAdjustment = highPriority.position.z + 30;
    updateAircraftPosition(highPriority.id, {
      ...highPriority.position,
      z: Math.min(300, newAltitudeAdjustment),
    });
  };

  const getAircraftPriority = (ac: Aircraft): number => {
    if (ac.status === 'emergency') return 100;
    if (ac.status === 'returning') return 80;
    if (ac.payload.weight > 50) return 60;
    return 40;
  };

  const detectCollisions = () => {
    const flyingAircraft = getFlyingAircraft();
    const now = Date.now();
    let alertsCount = 0;

    for (let i = 0; i < flyingAircraft.length; i++) {
      for (let j = i + 1; j < flyingAircraft.length; j++) {
        const ac1 = flyingAircraft[i];
        const ac2 = flyingAircraft[j];

        const result = calculateCollisionProbability(ac1, ac2, 30);

        if (result.probability > 0.8) {
          alertsCount++;
          const alertKey = `${ac1.id}-${ac2.id}`;
          const lastAlert = alertCooldownRef.current.get(alertKey) || 0;

          if (now - lastAlert > 10000) {
            alertCooldownRef.current.set(alertKey, now);

            const highPriority = getAircraftPriority(ac1) >= getAircraftPriority(ac2) ? ac1 : ac2;
            const lowPriority = highPriority.id === ac1.id ? ac2 : ac1;

            addCollisionAlert({
              aircraftId1: ac1.id,
              aircraftId2: ac2.id,
              probability: result.probability,
              estimatedTime: result.estimatedTime || now,
              position: result.position || { x: 0, y: 0, z: 0 },
              suggestion: `冲突概率${Math.round(result.probability * 100)}%，建议${highPriority.id}爬升规避`,
              resolved: false,
            });

            adjustAircraftRoute(highPriority, lowPriority);
          }
        }
      }
    }

    setActiveAlerts(alertsCount);
    setLastCheck(now);
  };

  const animate = (time: number) => {
    if (lastTimeRef.current === 0) lastTimeRef.current = time;
    const deltaTime = time - lastTimeRef.current;

    if (deltaTime >= 1000) {
      detectCollisions();
      lastTimeRef.current = time;
    }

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

  return { activeAlerts, lastCheck };
}
