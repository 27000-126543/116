import { useRef, useMemo } from 'react';
import { InstancedMesh, Object3D, Color, MeshStandardMaterial } from 'three';
import { useFrame } from '@react-three/fiber';

interface BuildingData {
  position: [number, number, number];
  height: number;
  width: number;
  depth: number;
}

const City = () => {
  const buildingsRef = useRef<InstancedMesh>(null);
  const windowsRef = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);

  const buildingData = useMemo<BuildingData[]>(() => {
    const data: BuildingData[] = [];
    const spacing = 20;

    for (let x = -80; x <= 80; x += spacing) {
      for (let z = -80; z <= 80; z += spacing) {
        if (Math.abs(x) < 15 && Math.abs(z) < 15) continue;
        
        const height = 5 + Math.random() * 35;
        const width = 4 + Math.random() * 8;
        const depth = 4 + Math.random() * 8;
        
        data.push({
          position: [x + (Math.random() - 0.5) * 3, height / 2, z + (Math.random() - 0.5) * 3],
          height,
          width,
          depth,
        });
      }
    }
    return data;
  }, []);

  const windowData = useMemo(() => {
    const windows: { position: [number, number, number]; emissive: Color }[] = [];
    
    buildingData.forEach(building => {
      const floors = Math.floor(building.height / 3);
      for (let floor = 1; floor < floors - 1; floor++) {
        for (let side = 0; side < 4; side++) {
          const windowsPerSide = Math.floor(building.width / 2);
          for (let w = 0; w < windowsPerSide; w++) {
            if (Math.random() > 0.6) continue;
            
            const y = floor * 3;
            let x = 0, z = 0;
            const offset = (w - windowsPerSide / 2 + 0.5) * 2;
            
            switch (side) {
              case 0: x = offset; z = building.depth / 2 + 0.01; break;
              case 1: x = offset; z = -building.depth / 2 - 0.01; break;
              case 2: z = offset; x = building.width / 2 + 0.01; break;
              case 3: z = offset; x = -building.width / 2 - 0.01; break;
            }
            
            const emissive = new Color().setHSL(0.12 + Math.random() * 0.08, 0.8, 0.5 + Math.random() * 0.3);
            windows.push({
              position: [building.position[0] + x, y, building.position[2] + z],
              emissive,
            });
          }
        }
      }
    });
    return windows;
  }, [buildingData]);

  useFrame((state) => {
    if (windowsRef.current) {
      const time = state.clock.elapsedTime;
      for (let i = 0; i < windowData.length; i++) {
        const flicker = 0.7 + Math.sin(time * 2 + i * 0.5) * 0.3;
        dummy.position.set(...windowData[i].position);
        dummy.scale.setScalar(0.8 + Math.sin(time + i) * 0.1);
        dummy.updateMatrix();
        windowsRef.current.setMatrixAt(i, dummy.matrix);
        const mat = windowsRef.current.material as MeshStandardMaterial;
        mat.emissiveIntensity = flicker;
      }
      windowsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#1a1a2e" />
      </mesh>
      
      <gridHelper args={[200, 40, '#2d3436', '#2d3436']} position={[0, 0.01, 0]} />
      
      <instancedMesh
        ref={buildingsRef}
        args={[undefined, undefined, buildingData.length]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#2d3436" metalness={0.3} roughness={0.7} />
        {buildingData.map((building, i) => {
          dummy.position.set(...building.position);
          dummy.scale.set(building.width, building.height, building.depth);
          dummy.updateMatrix();
          buildingsRef.current?.setMatrixAt(i, dummy.matrix);
          return null;
        })}
      </instancedMesh>
      
      <instancedMesh
        ref={windowsRef}
        args={[undefined, undefined, windowData.length]}
      >
        <planeGeometry args={[1.2, 1.8]} />
        <meshStandardMaterial
          color="#ffd93d"
          emissive="#ffd93d"
          emissiveIntensity={0.8}
          transparent
          opacity={0.9}
        />
      </instancedMesh>
    </group>
  );
};

export default City;
