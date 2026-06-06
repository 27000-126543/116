import { useRef } from 'react';
import { Group, Mesh, MeshStandardMaterial } from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useSceneStore } from '../../store/useSceneStore';

const ControlCenter = () => {
  const groupRef = useRef<Group>(null);
  const radarRef = useRef<Mesh>(null);
  const dishRef = useRef<Group>(null);
  const showLabels = useSceneStore(state => state.displayOptions.showLabels);

  useFrame((state, delta) => {
    if (radarRef.current) {
      radarRef.current.rotation.y += delta * 2;
    }
    if (dishRef.current) {
      dishRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.3;
    }
    if (groupRef.current) {
      const glow = groupRef.current.children[0] as Mesh;
      if (glow && glow.material) {
        const mat = glow.material as MeshStandardMaterial;
        mat.emissiveIntensity = 0.5 + Math.sin(state.clock.elapsedTime * 2) * 0.3;
      }
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <mesh position={[0, 10, 0]}>
        <cylinderGeometry args={[8, 10, 20, 16]} />
        <meshStandardMaterial
          color="#1a1a2e"
          metalness={0.8}
          roughness={0.2}
          emissive="#00d4ff"
          emissiveIntensity={0.3}
        />
      </mesh>

      <mesh position={[0, 22, 0]}>
        <cylinderGeometry args={[6, 8, 4, 16]} />
        <meshStandardMaterial
          color="#16213e"
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>

      <group position={[0, 24, 0]} ref={dishRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0, 5, 2, 16, 1, true]} />
          <meshStandardMaterial
            color="#e94560"
            metalness={0.9}
            roughness={0.1}
            side={2}
          />
        </mesh>
        <mesh position={[0, 1, 0]}>
          <sphereGeometry args={[0.5, 16, 16]} />
          <meshStandardMaterial
            color="#e94560"
            emissive="#e94560"
            emissiveIntensity={1}
          />
        </mesh>
      </group>

      <group position={[0, 28, 0]}>
        <mesh ref={radarRef}>
          <cylinderGeometry args={[0.1, 0.1, 3, 8]} />
          <meshStandardMaterial color="#2f3542" />
        </mesh>
        <mesh ref={radarRef} position={[2, 1.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.5, 2, 32, 1, 0, Math.PI / 2]} />
          <meshBasicMaterial
            color="#00ff88"
            transparent
            opacity={0.8}
            side={2}
          />
        </mesh>
      </group>

      {[4, 8, 12, 16].map((y, i) => (
        <mesh key={i} position={[0, y, 0]}>
          <boxGeometry args={[3, 0.3, 3]} />
          <meshStandardMaterial
            color="#00d4ff"
            emissive="#00d4ff"
            emissiveIntensity={0.8}
          />
        </mesh>
      ))}

      {showLabels && (
        <Html position={[0, 35, 0]} center distanceFactor={20}>
          <div style={{
            background: 'rgba(233, 69, 96, 0.9)',
            color: '#fff',
            padding: '6px 12px',
            borderRadius: '6px',
            fontSize: '12px',
            fontWeight: 'bold',
            whiteSpace: 'nowrap',
            boxShadow: '0 0 20px rgba(233, 69, 96, 0.5)',
          }}>
            管制中心 ATC
          </div>
        </Html>
      )}
    </group>
  );
};

export default ControlCenter;
