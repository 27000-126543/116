import { useRef, useMemo } from 'react';
import { Vector3, Color } from 'three';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import type { Line2 } from 'three-stdlib';
import { RoutePoint } from '../../types';

interface RouteTrailProps {
  points: RoutePoint[];
  color?: string;
  showProgress?: boolean;
}

const RouteTrail = ({ points, color = '#00d4ff', showProgress = true }: RouteTrailProps) => {
  const lineRef = useRef<Line2 | null>(null);

  const linePoints = useMemo(() => {
    if (points.length < 2) return [];
    return points.map(p => new Vector3(p.x, p.y, p.z));
  }, [points]);

  const gradientColors = useMemo(() => {
    const colors: Color[] = [];
    for (let i = 0; i < linePoints.length; i++) {
      const t = i / (linePoints.length - 1);
      const c1 = new Color('#ff6b6b');
      const c2 = new Color('#ffd93d');
      const c3 = new Color('#6bcb77');
      const c4 = new Color('#4d96ff');
      
      let color: Color;
      if (t < 0.33) {
        color = c1.clone().lerp(c2, t / 0.33);
      } else if (t < 0.66) {
        color = c2.clone().lerp(c3, (t - 0.33) / 0.33);
      } else {
        color = c3.clone().lerp(c4, (t - 0.66) / 0.34);
      }
      colors.push(color);
    }
    return colors;
  }, [linePoints.length]);

  useFrame((state) => {
    if (lineRef.current && showProgress) {
      const time = state.clock.elapsedTime;
      const progress = (time * 0.3) % 1;
      
      const mat = lineRef.current.material as unknown as { uniforms?: { [key: string]: { value: number } } };
      if (mat.uniforms) {
        mat.uniforms.dashOffset = { value: progress * 10 };
      }
    }
  });

  if (linePoints.length < 2) return null;

  return (
    <group>
      <Line
        ref={lineRef}
        points={linePoints}
        color={color}
        lineWidth={3}
        transparent
        opacity={0.6}
      />

      <Line
        points={linePoints}
        color="#ffffff"
        lineWidth={1}
        transparent
        opacity={0.3}
        dashed
        dashSize={1}
        gapSize={0.5}
      />

      {linePoints.map((point, i) => (
        <mesh key={i} position={point}>
          <sphereGeometry args={[0.3, 8, 8]} />
          <meshBasicMaterial
            color={gradientColors[i] || color}
            transparent
            opacity={0.8}
          />
        </mesh>
      ))}

      {linePoints.length > 0 && (
        <>
          <mesh position={linePoints[0]}>
            <sphereGeometry args={[0.6, 16, 16]} />
            <meshBasicMaterial color="#2ed573" transparent opacity={0.9} />
          </mesh>
          <mesh position={linePoints[linePoints.length - 1]}>
            <sphereGeometry args={[0.6, 16, 16]} />
            <meshBasicMaterial color="#ff4757" transparent opacity={0.9} />
          </mesh>
        </>
      )}
    </group>
  );
};

export default RouteTrail;
