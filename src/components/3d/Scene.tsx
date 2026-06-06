import { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Sky, Stars, PerspectiveCamera } from '@react-three/drei';
import { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useAircraftStore } from '../../store/useAircraftStore';
import { useSceneStore } from '../../store/useSceneStore';
import City from './City';
import Aircraft from './Aircraft';
import LandingPad from './LandingPad';
import AirCorridor from './AirCorridor';
import ControlCenter from './ControlCenter';
import NoFlyZone from './NoFlyZone';
import RouteTrail from './RouteTrail';
import GuideArrow from '../ui/GuideArrow';
import Heatmap3D from '../ui/Heatmap3D';

const CameraController = () => {
  const { camera } = useThree();
  const cameraMode = useSceneStore(state => state.cameraMode);
  const cameraTarget = useSceneStore(state => state.cameraTarget);
  const selectedAircraftId = useSceneStore(state => state.selectedAircraftId);
  const aircraft = useAircraftStore(state => state.aircraft);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  useFrame(() => {
    if (cameraMode === 'follow' && selectedAircraftId) {
      const target = aircraft.find(a => a.id === selectedAircraftId);
      if (target) {
        const targetPos = {
          x: target.position.x,
          y: target.position.y,
          z: target.position.z,
        };
        camera.position.lerp(
          {
            x: targetPos.x + 15,
            y: targetPos.y + 10,
            z: targetPos.z + 15,
          },
          0.05
        );
        if (controlsRef.current) {
          controlsRef.current.target.lerp(
            { x: targetPos.x, y: targetPos.y, z: targetPos.z },
            0.05
          );
        }
      }
    } else if (cameraMode === 'top-down') {
      camera.position.lerp({ x: 0, y: 150, z: 0.01 }, 0.05);
      if (controlsRef.current) {
        controlsRef.current.target.lerp({ x: 0, y: 0, z: 0 }, 0.05);
      }
    } else {
      if (controlsRef.current) {
        controlsRef.current.target.lerp(cameraTarget, 0.05);
      }
    }
  });

  return <OrbitControls ref={controlsRef} makeDefault enableDamping dampingFactor={0.05} />;
};

const SceneContent = () => {
  const timeOfDay = useSceneStore(state => state.timeOfDay);
  const displayOptions = useSceneStore(state => state.displayOptions);
  const { aircraft, landingPads, noFlyZones } = useAircraftStore();

  const sunPosition = {
    day: [100, 50, 100],
    sunset: [100, 20, 100],
    night: [-100, -50, -100],
  }[timeOfDay] as [number, number, number];

  const ambientIntensity = {
    day: 0.6,
    sunset: 0.3,
    night: 0.1,
  }[timeOfDay];

  return (
    <>
      <PerspectiveCamera makeDefault position={[80, 60, 80]} fov={50} />
      <CameraController />

      <Sky sunPosition={sunPosition} turbidity={10} rayleigh={2} mieCoefficient={0.005} mieDirectionalG={0.8} />
      
      {timeOfDay === 'night' && <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />}

      <ambientLight intensity={ambientIntensity} />
      <directionalLight
        position={sunPosition}
        intensity={timeOfDay === 'night' ? 0.2 : 1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-100}
        shadow-camera-right={100}
        shadow-camera-top={100}
        shadow-camera-bottom={-100}
      />
      <hemisphereLight args={['#87ceeb', '#2d3436', 0.3]} />

      <fog attach="fog" args={[timeOfDay === 'night' ? '#0a0a1a' : '#b8d4e8', 100, 300]} />

      {displayOptions.showGrid && <City />}

      <ControlCenter />

      {displayOptions.showAircraft && aircraft.map(a => (
        <Aircraft key={a.id} aircraft={a} />
      ))}

      {displayOptions.showLandingPads && landingPads.map(pad => (
        <LandingPad key={pad.id} pad={pad} />
      ))}

      {displayOptions.showRoutes && (
        <>
          {aircraft.filter(a => a.route.length > 1).map(a => (
            <RouteTrail key={`route-${a.id}`} points={a.route} />
          ))}
          <AirCorridor />
        </>
      )}

      {displayOptions.showNoFlyZones && noFlyZones.map(zone => (
        <NoFlyZone key={zone.id} zone={zone} />
      ))}

      <GuideArrow />
      <Heatmap3D />
    </>
  );
};

const Scene = () => {
  return (
    <Canvas
      shadows
      gl={{ antialias: true, alpha: false }}
      dpr={[1, 2]}
    >
      <SceneContent />
    </Canvas>
  );
};

export default Scene;
