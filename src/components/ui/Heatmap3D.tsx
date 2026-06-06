import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, InstancedMesh, DynamicDrawUsage, Object3D } from 'three';
import { generateAirspaceDensity } from '@/utils/mockData';

function getDensityColor(density: number): Color {
  if (density < 0.2) return new Color('#22d3ee');
  if (density < 0.4) return new Color('#22c55e');
  if (density < 0.6) return new Color('#eab308');
  if (density < 0.8) return new Color('#f97316');
  return new Color('#ef4444');
}

export default function Heatmap3D() {
  const meshRef = useRef<InstancedMesh>(null);
  const dummy = useRef(new Object3D());

  const densityData = useMemo(() => generateAirspaceDensity(), []);

  const { positions, colors, sizes } = useMemo(() => {
    const positions: Array<[number, number, number]> = [];
    const colors: Color[] = [];
    const sizes: number[] = [];

    densityData.forEach(point => {
      if (point.density > 0.1) {
        positions.push([point.x, point.y, point.z]);
        colors.push(getDensityColor(point.density));
        sizes.push(5 + point.density * 10);
      }
    });

    return { positions, colors, sizes };
  }, [densityData]);

  useFrame(state => {
    if (!meshRef.current) return;

    const time = state.clock.elapsedTime;

    for (let i = 0; i < positions.length; i++) {
      const [x, y, z] = positions[i];
      const size = sizes[i] * (0.9 + Math.sin(time * 2 + i * 0.1) * 0.1);
      const opacity = 0.3 + colors[i].r * 0.4 + Math.sin(time * 1.5 + i * 0.05) * 0.1;

      dummy.current.position.set(x, y, z);
      dummy.current.scale.set(size, size, size);
      dummy.current.updateMatrix();

      meshRef.current.setMatrixAt(i, dummy.current.matrix);
      meshRef.current.setColorAt(i, colors[i].clone().multiplyScalar(0.7 + opacity * 0.5));
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, positions.length]}
      frustumCulled={false}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial
        transparent
        opacity={0.4}
        depthWrite={false}
      />
      <instancedBufferAttribute
        attach="instanceColor"
        args={[new Float32Array(positions.length * 3), 3]}
        usage={DynamicDrawUsage}
      />
    </instancedMesh>
  );
}
