import { useEffect, useRef, useState } from 'react';
import { useAircraftStore } from '../store/useAircraftStore';
import type { Weather } from '../types';

interface WeatherAlert {
  type: 'wind' | 'visibility';
  message: string;
  severity: 'warning' | 'danger';
  suggestedAction: string;
}

export function useWeatherMonitor() {
  const { weather, updateWeather, addCollisionAlert } = useAircraftStore();
  const [alerts, setAlerts] = useState<WeatherAlert[]>([]);
  const [shouldDelayTakeoff, setShouldDelayTakeoff] = useState(false);
  const animationRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);
  const lastUpdateRef = useRef<number>(0);
  const alertCooldownRef = useRef<Map<string, number>>(new Map());

  const checkWeatherConditions = (currentWeather: Weather): WeatherAlert[] => {
    const newAlerts: WeatherAlert[] = [];
    const now = Date.now();

    if (currentWeather.windSpeed > 12) {
      const lastAlert = alertCooldownRef.current.get('wind') || 0;
      if (now - lastAlert > 30000) {
        alertCooldownRef.current.set('wind', now);
        newAlerts.push({
          type: 'wind',
          message: `风速过大: ${currentWeather.windSpeed.toFixed(1)}m/s，超过安全阈值12m/s`,
          severity: currentWeather.windSpeed > 15 ? 'danger' : 'warning',
          suggestedAction: '建议延迟起飞，等待风速降低',
        });
      }
    }

    if (currentWeather.visibility < 1) {
      const lastAlert = alertCooldownRef.current.get('visibility') || 0;
      if (now - lastAlert > 30000) {
        alertCooldownRef.current.set('visibility', now);
        newAlerts.push({
          type: 'visibility',
          message: `能见度不足: ${currentWeather.visibility.toFixed(2)}km，低于安全阈值1km`,
          severity: currentWeather.visibility < 0.5 ? 'danger' : 'warning',
          suggestedAction: '建议延迟起飞，等待能见度改善',
        });
      }
    }

    return newAlerts;
  };

  const animate = (time: number) => {
    if (lastTimeRef.current === 0) lastTimeRef.current = time;
    const deltaTime = time - lastTimeRef.current;

    if (deltaTime >= 1000) {
      lastTimeRef.current = time;

      if (time - lastUpdateRef.current >= 5000) {
        updateWeather();
        lastUpdateRef.current = time;
      }

      const newAlerts = checkWeatherConditions(weather);
      if (newAlerts.length > 0) {
        setAlerts(prev => {
          const existingTypes = prev.map(a => a.type);
          const uniqueAlerts = newAlerts.filter(a => !existingTypes.includes(a.type));
          return [...prev, ...uniqueAlerts];
        });
        setShouldDelayTakeoff(true);

        newAlerts.forEach(alert => {
          addCollisionAlert({
            aircraftId1: 'system',
            aircraftId2: 'weather',
            probability: alert.severity === 'danger' ? 0.95 : 0.7,
            estimatedTime: Date.now(),
            position: { x: 0, y: 0, z: 0 },
            suggestion: alert.suggestedAction,
            resolved: false,
          });
        });
      } else {
        setShouldDelayTakeoff(false);
      }
    }

    animationRef.current = requestAnimationFrame(animate);
  };

  const dismissAlert = (type: string) => {
    setAlerts(prev => prev.filter(a => a.type !== type));
  };

  const clearAllAlerts = () => {
    setAlerts([]);
    setShouldDelayTakeoff(false);
  };

  useEffect(() => {
    const initialAlerts = checkWeatherConditions(weather);
    setAlerts(initialAlerts);
    setShouldDelayTakeoff(initialAlerts.length > 0);

    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [weather]);

  return {
    weather,
    alerts,
    shouldDelayTakeoff,
    dismissAlert,
    clearAllAlerts,
  };
}
