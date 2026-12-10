import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { CatmullRomCurve3, MathUtils, PMREMGenerator, PCFSoftShadowMap, Vector3 } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { PerformanceProvider, usePerformance } from '../context/PerformanceContext';
import Character from './Character';
import { SkyDome } from './shaders';
import { createTownTextures } from './textures';
import { ValleyTerrain } from './terrain';
import { BuildersWorkshop, RohitHome, VillageBackdropAndFountain, WelcomeGate } from './buildings';
import { ValleyFoliage } from './foliage';

const HERO_CAMERA = new Vector3(-6.85, 2.82, 10.95);
const HERO_TARGET = new Vector3(-6.05, 1.82, 0.25);

const TOUR_CAMERA_CURVE = new CatmullRomCurve3(
  [
    new Vector3(-4.45, 2.65, 9.85),
    new Vector3(-1.3, 2.82, 9.25),
    new Vector3(1.75, 2.75, 8.65),
    new Vector3(4.15, 2.85, 8.55),
    new Vector3(6.45, 2.85, 8.5),
  ],
  false,
  'catmullrom',
  0.45,
);

const TOUR_TARGET_CURVE = new CatmullRomCurve3(
  [
    new Vector3(-3.35, 1.78, 0.65),
    new Vector3(-1.05, 1.68, 0.2),
    new Vector3(1.25, 1.65, -0.3),
    new Vector3(3.6, 1.68, -0.32),
    new Vector3(5.9, 1.7, -0.35),
  ],
  false,
  'catmullrom',
  0.45,
);

function SceneEnvironment({ onReady }) {
  const { gl, scene } = useThree();
  const notified = useRef(false);

  useEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const envRT = pmrem.fromScene(room, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.5;
    room.dispose();
    pmrem.dispose();

    return () => {
      scene.environment = null;
      envRT.dispose();
    };
  }, [gl, scene]);

  useFrame(() => {
    if (!notified.current && onReady) {
      notified.current = true;
      onReady();
    }
  });

  return null;
}

function Director({ mode, progress, reduced, stop, pointer }) {
  const { camera, size, invalidate } = useThree();
  const vectors = useMemo(
    () => ({
      position: new Vector3(),
      focus: new Vector3(),
      current: new Vector3(),
    }),
    [],
  );
  const initial = useRef(true);

  useEffect(() => {
    invalidate();
  }, [stop, reduced, invalidate, size, mode]);

  useFrame((_, delta) => {
    const { position, focus, current } = vectors;
    if (mode === 'hero') {
      position.copy(HERO_CAMERA);
      focus.copy(HERO_TARGET);
      if (!reduced && pointer?.current) {
        position.x += pointer.current.x * 0.22;
        position.y += pointer.current.y * 0.14;
      }
      if (size.width / size.height < 1.15) {
        position.set(-4.0, 2.7, 11.45);
        focus.set(-3.55, 1.78, 0.75);
      }
    } else {
      const u = MathUtils.clamp((progress?.current ?? 0) / 2, 0, 1);
      TOUR_CAMERA_CURVE.getPointAt(u, position);
      TOUR_TARGET_CURVE.getPointAt(u, focus);
      if (size.width / size.height < 1.15) {
        position.z += 2.1;
        position.y += 0.55;
      }
    }

    const alpha = initial.current || reduced ? 1 : 1 - Math.exp(-5.2 * Math.min(delta, 0.12));
    camera.position.lerp(position, alpha);
    current.lerp(focus, alpha);
    camera.lookAt(current);
    initial.current = false;
  });

  return null;
}

function QualityMonitor() {
  const { tier, downgradeTier } = usePerformance();
  const elapsed = useRef(0);
  const frames = useRef(0);

  useFrame((_, dt) => {
    if (dt > 2 || dt <= 0) return;
    elapsed.current += dt;
    frames.current++;
    if (elapsed.current > 3) {
      if (frames.current / elapsed.current < 24 && tier !== 'LOW') downgradeTier();
      elapsed.current = 0;
      frames.current = 0;
    }
  });
  return null;
}

function ContextEvents({ onLoss }) {
  const { gl } = useThree();
  useEffect(() => {
    const canvas = gl.domElement;
    function lost(e) {
      e.preventDefault();
      if (onLoss) onLoss();
    }
    canvas.addEventListener('webglcontextlost', lost);
    return () => canvas.removeEventListener('webglcontextlost', lost);
  }, [gl, onLoss]);
  return null;
}

function TownCanvas({
  mode = 'tour',
  progress,
  stop = 'gate',
  reduced = false,
  visible = true,
  onLoss,
  onPick,
  onReady,
  pointer,
}) {
  const { tier, settings } = usePerformance();
  const [textures] = useState(() => createTownTextures());
  const shadows = tier === 'HIGH';

  useEffect(() => () => textures.dispose(), [textures]);

  return (
    <Canvas
      camera={{ fov: 36, near: 0.1, far: 140, position: HERO_CAMERA.toArray() }}
      dpr={tier === 'LOW' ? 0.85 : settings.dpr}
      shadows={shadows ? { type: PCFSoftShadowMap } : false}
      frameloop={visible ? (reduced ? 'demand' : 'always') : 'never'}
      gl={{
        antialias: settings.antialias,
        powerPreference: settings.powerPreference,
      }}
      fallback={<p>3D rendering is unavailable. Use the town guide below.</p>}
    >
      <color attach="background" args={['#cfe4df']} />
      <fogExp2 attach="fog" args={['#d8e8e0', 0.0072]} />

      <SkyDome />

      {/* Three-point golden-hour lighting rig */}
      <hemisphereLight args={['#dff0ff', '#9c7e5b', 1.25]} />
      <directionalLight
        position={[-7.5, 11.5, 8.5]}
        intensity={2.25}
        color="#ffe1b0"
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        shadow-camera-near={1}
        shadow-camera-far={34}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />
      {/* Warm golden-hour rim light separating roofs, trees, and character from distant peaks */}
      <directionalLight position={[9, 6, -10]} intensity={0.75} color="#ffd089" />

      <SceneEnvironment onReady={onReady} />
      <Director mode={mode} progress={progress} stop={stop} reduced={reduced} pointer={pointer} />
      <QualityMonitor />
      <ContextEvents onLoss={onLoss} />

      <ValleyTerrain textures={textures} reduced={reduced} />
      <WelcomeGate textures={textures} onPick={onPick} />
      <RohitHome textures={textures} onPick={onPick} />
      <BuildersWorkshop textures={textures} onPick={onPick} />
      <VillageBackdropAndFountain textures={textures} />
      <ValleyFoliage textures={textures} reduced={reduced} />
      <Character textures={textures} reduced={reduced} stop={mode === 'hero' ? 'hero' : stop} />
    </Canvas>
  );
}

export default function DeveloperTown(props) {
  return (
    <PerformanceProvider>
      <TownCanvas {...props} />
    </PerformanceProvider>
  );
}
