import { useRef } from 'react';
import { Group, Mesh, MeshBasicMaterial } from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { NoFlyZone as NoFlyZoneType } from '../../types';
import { useSceneStore } from '../../store/useSceneStore';

interface NoFlyZoneProps {
  zone: NoFlyZoneType;
}

const NoFlyZone = ({ zone }: NoFlyZoneProps) => {
  const groupRef = useRef<Group>(null);
  const pulseRef = useRef<Mesh>(null);
  const showLabels = useSceneStore(state => state.displayOptions.showLabels);

  useFrame((state) => {
    if (pulseRef.current) {
      const scale = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.1;
      pulseRef.current.scale.setScalar(scale);
      
      const material = pulseRef.current.material as MeshBasicMaterial;
      material.opacity = 0.2 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
    }
    
    if (groupRef.current) {
      const outerSphere = groupRef.current.children[2] as Mesh;
      if (outerSphere && outerSphere.material) {
        const mat = outerSphere.material as MeshBasicMaterial;
        mat.opacity = 0.08 + Math.sin(state.clock.elapsedTime * 1.5) * 0.04;
      }
    }
  });

  return (
    <group ref={groupRef} position={[zone.center.x, zone.center.y, zone.center.z]}>
      <mesh ref={pulseRef}>
        <sphereGeometry args={[zone.radius, 32, 32]} />
        <meshBasicMaterial
          color={zone.color}
          transparent
          opacity={0.25}
          side={2}
        />
      </mesh>

      <mesh>
        <sphereGeometry args={[zone.radius, 32, 32]} />
        <meshBasicMaterial
          color={zone.color}
          transparent
          opacity={0.1}
          wireframe
        />
      </mesh>

      <mesh>
        <sphereGeometry args={[zone.radius * 1.2, 32, 32]} />
        <meshBasicMaterial
          color={zone.color}
          transparent
          opacity={0.05}
          side={2}
        />
      </mesh>

      {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((angle, i) => (
        <mesh key={i} rotation={[Math.PI / 2, 0, angle]}>
          <ringGeometry args={[zone.radius - 0.3, zone.radius + 0.3, 32, 1, 0, Math.PI / 2]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.6} />
        </mesh>
      ))}

      {showLabels && (
        <Html position={[0, zone.radius + 3, 0]} center distanceFactor={20}>
          <div style={{
            background: 'rgba(255, 71, 87, 0.9)',
            color: '#fff',
            padding: '6px 10px',
            borderRadius: '4px',
            fontSize: '10px',
            whiteSpace: 'nowrap',
            fontWeight: 'bold',
            boxShadow: `0 0 15px ${zone.color}`,
          }}>
            禁飞区
            <div style={{ fontSize: '8px', fontWeight: 'normal', marginTop: '2px', maxWidth: '150px', whiteSpace: 'normal' }}>
              {zone.reason}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};

export default NoFlyZone;
