import { useRef, useMemo } from 'react';
import { CatmullRomCurve3, Vector3, TubeGeometry, MeshStandardMaterial, Color, Mesh } from 'three';
import { useFrame } from '@react-three/fiber';
import { useAircraftStore } from '../../store/useAircraftStore';

const AirCorridor = () => {
  const meshRef = useRef<Mesh>(null);
  const landingPads = useAircraftStore(state => state.landingPads);

  const curvePoints = useMemo(() => {
    if (landingPads.length < 2) return [];
    
    const points: Vector3[] = [];
    for (let i = 0; i < landingPads.length; i++) {
      const pad = landingPads[i];
      points.push(new Vector3(pad.position.x, 15, pad.position.z));
    }
    points.push(new Vector3(landingPads[0].position.x, 15, landingPads[0].position.z));
    
    return points;
  }, [landingPads]);

  const curve = useMemo(() => {
    if (curvePoints.length < 3) return null;
    return new CatmullRomCurve3(curvePoints, true, 'catmullrom', 0.5);
  }, [curvePoints]);

  const tubeGeometry = useMemo(() => {
    if (!curve) return null;
    return new TubeGeometry(curve, 200, 2, 16, true);
  }, [curve]);

  useFrame((state) => {
    if (meshRef.current) {
      const material = meshRef.current.material as MeshStandardMaterial;
      const time = state.clock.elapsedTime;
      
      const color1 = new Color('#00d4ff');
      const color2 = new Color('#7c3aed');
      const mixedColor = color1.clone().lerp(color2, Math.sin(time * 0.5) * 0.5 + 0.5);
      
      material.emissive = mixedColor;
      material.emissiveIntensity = 0.3 + Math.sin(time * 2) * 0.2;
    }
  });

  if (!tubeGeometry) return null;

  return (
    <group>
      <mesh ref={meshRef} geometry={tubeGeometry}>
        <meshStandardMaterial
          color="#1e3a5f"
          emissive="#00d4ff"
          emissiveIntensity={0.3}
          transparent
          opacity={0.25}
          side={2}
          metalness={0.3}
          roughness={0.5}
        />
      </mesh>
      
      <mesh geometry={tubeGeometry}>
        <meshBasicMaterial
          color="#00d4ff"
          transparent
          opacity={0.1}
          side={2}
          wireframe
        />
      </mesh>
    </group>
  );
};

export default AirCorridor;
