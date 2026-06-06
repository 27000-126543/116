import { useRef, useMemo } from 'react';
import { Group } from 'three';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Aircraft as AircraftType } from '../../types';
import { useSceneStore } from '../../store/useSceneStore';

interface AircraftProps {
  aircraft: AircraftType;
}

const Aircraft = ({ aircraft }: AircraftProps) => {
  const groupRef = useRef<Group>(null);
  const rotorRefs = useRef<(Group | null)[]>([null, null, null, null]);
  const selectedAircraftId = useSceneStore(state => state.selectedAircraftId);
  const setSelectedAircraft = useSceneStore(state => state.setSelectedAircraft);
  const showLabels = useSceneStore(state => state.displayOptions.showLabels);

  const isSelected = selectedAircraftId === aircraft.id;

  const bodyColor = useMemo(() => {
    switch (aircraft.status) {
      case 'charging': return '#2ed573';
      case 'emergency': return '#ff4757';
      default:
        if (aircraft.battery < 20) return '#ff7f50';
        return '#3742fa';
    }
  }, [aircraft.status, aircraft.battery]);

  const rotorPositions: [number, number, number][] = useMemo(() => [
    [1.2, 0.3, 1.2],
    [1.2, 0.3, -1.2],
    [-1.2, 0.3, 1.2],
    [-1.2, 0.3, -1.2],
  ], []);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.position.set(
        aircraft.position.x,
        aircraft.position.y,
        aircraft.position.z
      );
      groupRef.current.rotation.y = (aircraft.heading * Math.PI) / 180;
      
      if (aircraft.status === 'flying') {
        groupRef.current.position.y += Math.sin(state.clock.elapsedTime * 3) * 0.05;
      }
    }

    rotorRefs.current.forEach((rotor, i) => {
      if (rotor) {
        const speed = aircraft.status === 'charging' || aircraft.status === 'idle' ? 0.5 : 25;
        rotor.rotation.y += delta * speed * (i % 2 === 0 ? 1 : -1);
      }
    });
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    setSelectedAircraft(isSelected ? null : aircraft.id);
  };

  return (
    <group ref={groupRef} onClick={handleClick}>
      <mesh castShadow>
        <capsuleGeometry args={[0.5, 1.5, 4, 8]} />
        <meshStandardMaterial color={bodyColor} metalness={0.6} roughness={0.3} emissive={bodyColor} emissiveIntensity={isSelected ? 0.5 : 0.2} />
      </mesh>

      <mesh position={[0, 0.6, 0]}>
        <sphereGeometry args={[0.35, 16, 16]} />
        <meshStandardMaterial color="#1e90ff" transparent opacity={0.7} />
      </mesh>

      {rotorPositions.map((pos, i) => (
        <group key={i} ref={el => (rotorRefs.current[i] = el)} position={pos}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.2, 8]} />
            <meshStandardMaterial color="#2f3542" />
          </mesh>
          <mesh>
            <boxGeometry args={[1.8, 0.02, 0.08]} />
            <meshStandardMaterial color="#57606f" />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[1.8, 0.02, 0.08]} />
            <meshStandardMaterial color="#57606f" />
          </mesh>
        </group>
      ))}

      {isSelected && (
        <mesh position={[0, -0.8, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.5, 1.8, 32]} />
          <meshBasicMaterial color="#ffd700" transparent opacity={0.8} />
        </mesh>
      )}

      {showLabels && (
        <Html position={[0, 2.5, 0]} center distanceFactor={15}>
          <div style={{
            background: 'rgba(0,0,0,0.8)',
            color: '#fff',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '10px',
            whiteSpace: 'nowrap',
            border: `1px solid ${bodyColor}`,
          }}>
            {aircraft.number}
            <div style={{ fontSize: '8px', opacity: 0.8 }}>
              {aircraft.battery.toFixed(0)}%
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};

export default Aircraft;
