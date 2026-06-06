import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { ArrowHelper, Vector3, Color } from 'three';
import { useAircraftStore } from '@/store/useAircraftStore';
import { useSceneStore } from '@/store/useSceneStore';

function calculateDistance(pos1: { x: number; y: number; z: number }, pos2: { x: number; y: number; z: number }) {
  return Math.sqrt(
    Math.pow(pos1.x - pos2.x, 2) +
    Math.pow(pos1.y - pos2.y, 2) +
    Math.pow(pos1.z - pos2.z, 2)
  );
}

export default function GuideArrow() {
  const { aircraft, landingPads } = useAircraftStore();
  const { isGuideArrowActive } = useSceneStore();
  const arrowRefs = useRef<Map<string, ArrowHelper>>(new Map());

  const lowBatteryAircraft = useMemo(() => {
    return aircraft.filter(a => a.battery < 20 && a.status === 'flying');
  }, [aircraft]);

  const availablePads = useMemo(() => {
    return landingPads.filter(p => p.status === 'available');
  }, [landingPads]);

  const guides = useMemo(() => {
    return lowBatteryAircraft.map(ac => {
      let nearestPad = availablePads[0];
      let minDist = Infinity;

      availablePads.forEach(pad => {
        const dist = calculateDistance(ac.position, pad.position);
        if (dist < minDist) {
          minDist = dist;
          nearestPad = pad;
        }
      });

      return {
        aircraft: ac,
        targetPad: nearestPad,
        distance: minDist,
      };
    });
  }, [lowBatteryAircraft, availablePads]);

  useFrame(state => {
    if (!isGuideArrowActive) return;

    const time = state.clock.elapsedTime;
    const pulseScale = 1 + Math.sin(time * 3) * 0.2;

    guides.forEach(({ aircraft: ac, targetPad }) => {
      const key = `${ac.id}-${targetPad.id}`;
      const arrow = arrowRefs.current.get(key);

      if (arrow) {
        const start = new Vector3(ac.position.x, ac.position.y + 5, ac.position.z);
        const end = new Vector3(targetPad.position.x, targetPad.position.y + 2, targetPad.position.z);
        const direction = end.clone().sub(start).normalize();
        const distance = start.distanceTo(end);

        arrow.position.copy(start);
        arrow.setDirection(direction);
        arrow.setLength(distance * pulseScale, 2 * pulseScale, 1 * pulseScale);

        const color = new Color('#22c55e');
        const intensity = 0.5 + Math.sin(time * 4) * 0.5;
        arrow.setColor(color.clone().multiplyScalar(intensity + 0.5));
      }
    });
  });

  if (!isGuideArrowActive || guides.length === 0) return null;

  return (
    <group>
      {guides.map(({ aircraft: ac, targetPad }) => {
        const key = `${ac.id}-${targetPad.id}`;
        const start = new Vector3(ac.position.x, ac.position.y + 5, ac.position.z);
        const end = new Vector3(targetPad.position.x, targetPad.position.y + 2, targetPad.position.z);
        const direction = end.clone().sub(start).normalize();
        const distance = start.distanceTo(end);

        return (
          <group key={key}>
            <arrowHelper
              ref={el => {
                if (el) arrowRefs.current.set(key, el);
              }}
              args={[direction, new Vector3(0, 0, 0), distance, new Color('#22c55e'), 2, 1]}
              position={[start.x, start.y, start.z]}
            />
            <mesh position={[targetPad.position.x, targetPad.position.y + 0.1, targetPad.position.z]}>
              <ringGeometry args={[8, 10, 32]} />
              <meshBasicMaterial
                color="#22c55e"
                transparent
                opacity={0.3 + Math.sin(Date.now() * 0.005) * 0.2}
                side={2}
              />
            </mesh>
            <mesh position={[targetPad.position.x, targetPad.position.y + 0.15, targetPad.position.z]}>
              <ringGeometry args={[6, 8, 32]} />
              <meshBasicMaterial
                color="#22c55e"
                transparent
                opacity={0.2 + Math.sin(Date.now() * 0.003 + 1) * 0.15}
                side={2}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
