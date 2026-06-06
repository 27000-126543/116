import { useRef, useMemo } from 'react';
import { Group, Mesh, MeshStandardMaterial } from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { LandingPad as LandingPadType } from '../../types';
import { useSceneStore } from '../../store/useSceneStore';

interface LandingPadProps {
  pad: LandingPadType;
}

const LandingPad = ({ pad }: LandingPadProps) => {
  const groupRef = useRef<Group>(null);
  const chargerRef = useRef<Mesh>(null);
  const showLabels = useSceneStore(state => state.displayOptions.showLabels);

  const borderColor = useMemo(() => {
    switch (pad.status) {
      case 'available': return '#2ed573';
      case 'occupied':
      case 'charging': return '#ff4757';
      case 'maintenance': return '#ffa502';
      case 'reserved': return '#70a1ff';
      default: return '#747d8c';
    }
  }, [pad.status]);

  useFrame((state) => {
    if (chargerRef.current) {
      const mat = chargerRef.current.material as MeshStandardMaterial;
      if (pad.status === 'charging') {
        mat.emissiveIntensity = 0.5 + Math.sin(state.clock.elapsedTime * 5) * 0.5;
      } else if (pad.status === 'maintenance') {
        mat.emissiveIntensity = 0.3 + Math.sin(state.clock.elapsedTime * 2) * 0.2;
      } else {
        mat.emissiveIntensity = pad.status === 'available' ? 0.6 : 0.2;
      }
    }
  });

  return (
    <group ref={groupRef} position={[pad.position.x, pad.position.y, pad.position.z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[8, 64]} />
        <meshStandardMaterial color="#2f3542" metalness={0.5} roughness={0.5} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[6.5, 8, 64]} />
        <meshBasicMaterial color={borderColor} transparent opacity={0.9} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[7.2, 7.6, 64]} />
        <meshBasicMaterial color={borderColor} transparent opacity={0.5} />
      </mesh>

      <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <mesh>
          <planeGeometry args={[1.5, 4]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <planeGeometry args={[1.5, 4]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>

      <mesh position={[5, 0.5, 0]} ref={chargerRef}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#ffd93d"
          emissive="#ffd93d"
          emissiveIntensity={0.5}
        />
      </mesh>

      <mesh position={[5, 1.2, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 1, 8]} />
        <meshStandardMaterial color="#57606f" />
      </mesh>

      <mesh position={[5, 1.8, 0]}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial
          color={pad.status === 'charging' ? '#2ed573' : '#57606f'}
          emissive={pad.status === 'charging' ? '#2ed573' : '#000000'}
          emissiveIntensity={pad.status === 'charging' ? 0.8 : 0}
        />
      </mesh>

      {showLabels && (
        <Html position={[0, 3, 0]} center distanceFactor={15}>
          <div style={{
            background: 'rgba(0,0,0,0.85)',
            color: '#fff',
            padding: '6px 10px',
            borderRadius: '6px',
            fontSize: '10px',
            whiteSpace: 'nowrap',
            border: `1px solid ${borderColor}`,
            boxShadow: `0 0 10px ${borderColor}40`,
          }}>
            <div style={{ fontWeight: 'bold', marginBottom: '3px' }}>{pad.name}</div>
            <div style={{ fontSize: '8px', color: borderColor, display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{
                display: 'inline-block',
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: borderColor,
                boxShadow: `0 0 4px ${borderColor}`,
              }} />
              {pad.status.toUpperCase()}
            </div>
            <div style={{ fontSize: '8px', color: '#ffd93d', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '3px' }}>
              ⚡ {pad.chargerPower}kW
            </div>
            {pad.estimatedFreeTime > 0 && (
              <div style={{ fontSize: '8px', color: '#888', marginTop: '1px' }}>
                空闲: {pad.estimatedFreeTime}分钟
              </div>
            )}
          </div>
        </Html>
      )}
    </group>
  );
};

export default LandingPad;
