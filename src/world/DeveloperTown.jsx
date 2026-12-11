import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ACESFilmicToneMapping,
  BackSide,
  CatmullRomCurve3,
  Color,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PCFSoftShadowMap,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  Vector3,
} from 'three';
import { PerformanceProvider, usePerformance } from '../context/PerformanceContext';
import Character from './Character';
import { SkyDome } from './shaders';
import { createTownTextures } from './textures';
import { ValleyTerrain } from './terrain';
import { BuildersWorkshop, RohitHome, VillageBackdropAndFountain, WelcomeGate } from './buildings';
import { AchievementPark, CommunityCafe, CuriosityLibrary, FriendshipPlaza } from './locations';
import { ValleyFoliage } from './foliage';

const HERO_CAMERA = new Vector3(-6.85, 2.82, 10.95);
const HERO_TARGET = new Vector3(-6.05, 1.82, 0.25);

const TOUR_CAMERA_CURVE = new CatmullRomCurve3(
  [
    new Vector3(-4.45, 2.65, 9.85), // 0: Welcome Gate
    new Vector3(1.95, 2.78, 8.95), // 1: Rohit's Home
    new Vector3(6.45, 2.88, 8.85), // 2: Builder's Workshop
    new Vector3(11.65, 2.95, 9.15), // 3: Curiosity Library
    new Vector3(17.1, 3.12, 9.15), // 4: Achievement Park
    new Vector3(22.35, 2.95, 9.35), // 5: Community Café
    new Vector3(27.85, 3.42, 10.15), // 6: Friendship Plaza
  ],
  false,
  'catmullrom',
  0.45,
);

const TOUR_TARGET_CURVE = new CatmullRomCurve3(
  [
    new Vector3(-3.35, 1.78, 0.65),
    new Vector3(1.42, 1.68, -0.25),
    new Vector3(5.95, 1.72, -0.35),
    new Vector3(11.38, 1.78, -0.35),
    new Vector3(16.8, 1.62, -0.25),
    new Vector3(22.1, 1.66, -0.35),
    new Vector3(27.6, 1.54, 0.15),
  ],
  false,
  'catmullrom',
  0.45,
);

function SceneEnvironment({ onReady, isSoftware = false }) {
  const { gl, scene } = useThree();
  const notified = useRef(false);

  useEffect(() => {
    if (isSoftware) {
      scene.environment = null;
      return;
    }
    const pmrem = new PMREMGenerator(gl);
    const envScene = new Scene();
    envScene.background = new Color('#b5d7e8');

    const domeGeo = new SphereGeometry(8, 16, 12);
    const upperMat = new MeshBasicMaterial({ color: '#8ac2e4', side: BackSide });
    const dome = new Mesh(domeGeo, upperMat);
    envScene.add(dome);

    const sunGeo = new SphereGeometry(1.4, 12, 8);
    const sunMat = new MeshBasicMaterial({ color: '#fff1c9' });
    const sun = new Mesh(sunGeo, sunMat);
    sun.position.set(-4, 4.5, -5);
    envScene.add(sun);

    const groundGeo = new SphereGeometry(5, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    const groundMat = new MeshBasicMaterial({ color: '#7ea25d', side: BackSide });
    const ground = new Mesh(groundGeo, groundMat);
    envScene.add(ground);

    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.34;

    domeGeo.dispose();
    upperMat.dispose();
    sunGeo.dispose();
    sunMat.dispose();
    groundGeo.dispose();
    groundMat.dispose();
    pmrem.dispose();

    return () => {
      scene.environment = null;
      envRT.dispose();
    };
  }, [gl, scene, isSoftware]);

  useFrame(() => {
    if (!notified.current && onReady) {
      notified.current = true;
      onReady();
    }
  });

  return null;
}

function Director({ mode, progress, reduced, stop, pointer, keyLightRef }) {
  const { camera, gl, size, invalidate } = useThree();
  const vectors = useMemo(
    () => ({
      position: new Vector3(),
      focus: new Vector3(),
      current: new Vector3(),
      offset: new Vector3(),
    }),
    [],
  );
  const initial = useRef(true);
  const orbit = useRef({ targetYaw: 0, targetPitch: 0, yaw: 0, pitch: 0 });
  const drag = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    baseYaw: 0,
    basePitch: 0,
  });

  const isMobileFixed =
    size.width < 768 ||
    (typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches);

  useEffect(() => {
    orbit.current.targetYaw = 0;
    orbit.current.targetPitch = 0;
    invalidate();
  }, [stop, reduced, invalidate, size, mode]);

  useEffect(() => {
    const dom = gl.domElement;
    if (!dom) return;

    if (isMobileFixed || reduced) {
      dom.style.touchAction = 'pan-y';
      dom.style.cursor = 'default';
      return;
    }

    dom.style.touchAction = 'none';
    dom.style.cursor = 'grab';

    const onDown = (e) => {
      if (e.button !== 0 || e.pointerType === 'touch') return;
      drag.current = {
        active: true,
        moved: false,
        startX: e.clientX,
        startY: e.clientY,
        baseYaw: orbit.current.targetYaw,
        basePitch: orbit.current.targetPitch,
      };
      dom.style.cursor = 'grabbing';
      dom.setPointerCapture?.(e.pointerId);
    };

    const onMove = (e) => {
      if (!drag.current.active) return;
      const dx = e.clientX - drag.current.startX;
      const dy = e.clientY - drag.current.startY;
      if (Math.hypot(dx, dy) > 5) drag.current.moved = true;
      orbit.current.targetYaw = MathUtils.clamp(drag.current.baseYaw - dx * 0.0042, -0.52, 0.52);
      orbit.current.targetPitch = MathUtils.clamp(
        drag.current.basePitch + dy * 0.0028,
        -0.18,
        0.32,
      );
    };

    const onUp = (e) => {
      if (!drag.current.active) return;
      drag.current.active = false;
      dom.style.cursor = 'grab';
      dom.releasePointerCapture?.(e.pointerId);
    };

    const onReset = () => {
      orbit.current.targetYaw = 0;
      orbit.current.targetPitch = 0;
    };

    dom.addEventListener('pointerdown', onDown);
    dom.addEventListener('pointermove', onMove);
    dom.addEventListener('pointerup', onUp);
    dom.addEventListener('pointercancel', onUp);
    dom.addEventListener('dblclick', onReset);

    return () => {
      dom.removeEventListener('pointerdown', onDown);
      dom.removeEventListener('pointermove', onMove);
      dom.removeEventListener('pointerup', onUp);
      dom.removeEventListener('pointercancel', onUp);
      dom.removeEventListener('dblclick', onReset);
    };
  }, [gl, isMobileFixed, reduced]);

  useFrame((_, delta) => {
    const { position, focus, current, offset } = vectors;
    if (mode === 'hero') {
      position.copy(HERO_CAMERA);
      focus.copy(HERO_TARGET);
      if (!reduced && !isMobileFixed && pointer?.current) {
        position.x += pointer.current.x * 0.22;
        position.y += pointer.current.y * 0.14;
      }
      if (size.width / size.height < 1.15) {
        position.set(-4.0, 2.7, 11.45);
        focus.set(-3.55, 1.78, 0.75);
      }
    } else {
      const u = MathUtils.clamp((progress?.current ?? 0) / 6, 0, 1);
      TOUR_CAMERA_CURVE.getPointAt(u, position);
      TOUR_TARGET_CURVE.getPointAt(u, focus);
      if (size.width / size.height < 1.15) {
        // Carefully composed fixed mobile portrait framing
        position.z += 2.35;
        position.y += 0.6;
      }
    }

    const alpha = initial.current || reduced ? 1 : 1 - Math.exp(-5.2 * Math.min(delta, 0.12));

    if (!isMobileFixed && !reduced) {
      orbit.current.yaw = MathUtils.lerp(orbit.current.yaw, orbit.current.targetYaw, alpha);
      orbit.current.pitch = MathUtils.lerp(orbit.current.pitch, orbit.current.targetPitch, alpha);

      if (Math.abs(orbit.current.yaw) > 0.0005 || Math.abs(orbit.current.pitch) > 0.0005) {
        offset.copy(position).sub(focus);
        const radius = offset.length();
        const baseAz = Math.atan2(offset.x, offset.z) + orbit.current.yaw;
        const baseEl = Math.asin(MathUtils.clamp(offset.y / radius, -0.95, 0.95));
        const clampedEl = MathUtils.clamp(baseEl + orbit.current.pitch, 0.12, 0.78);
        offset.set(
          radius * Math.cos(clampedEl) * Math.sin(baseAz),
          radius * Math.sin(clampedEl),
          radius * Math.cos(clampedEl) * Math.cos(baseAz),
        );
        position.copy(focus).add(offset);
      }
    }

    camera.position.lerp(position, alpha);
    current.lerp(focus, alpha);
    camera.lookAt(current);

    if (keyLightRef?.current) {
      keyLightRef.current.position.x = current.x - 4.5;
      keyLightRef.current.target.position.set(current.x, 0, current.z);
      keyLightRef.current.target.updateMatrixWorld();
    }

    initial.current = false;
  });

  return null;
}

function QualityMonitor({ visible, reduced, onSlowdown }) {
  const { tier, downgradeTier } = usePerformance();
  const frames = useRef(0);
  const lowWindows = useRef(0);
  const warmupUntil = useRef(performance.now() + 4000);
  const windowStart = useRef(performance.now());

  useEffect(() => {
    warmupUntil.current = performance.now() + 4000;
    windowStart.current = warmupUntil.current;
    frames.current = 0;
    lowWindows.current = 0;
  }, [visible, reduced]);

  useFrame((_, dt) => {
    if (!visible || reduced || dt <= 0) return;
    const now = performance.now();
    if (now < warmupUntil.current) {
      windowStart.current = now;
      frames.current = 0;
      return;
    }

    frames.current++;
    const span = (now - windowStart.current) / 1000;
    const targetSpan = tier === 'LOW' ? 7 : 3;
    if (span >= targetSpan) {
      const fps = frames.current / span;
      if (fps < 24 && tier !== 'LOW') {
        downgradeTier();
        lowWindows.current = 0;
      } else if (tier === 'LOW' && fps < 6) {
        lowWindows.current++;
        if (lowWindows.current >= 2) {
          onSlowdown?.();
        }
      } else {
        lowWindows.current = 0;
      }
      windowStart.current = now;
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
  onSlowdown,
  onPick,
  onReady,
  pointer,
}) {
  const { tier, isSoftware, settings } = usePerformance();
  const [textures] = useState(() => createTownTextures());
  const keyLightRef = useRef();
  const shadows = tier === 'HIGH';

  useEffect(() => () => textures.dispose(), [textures]);

  return (
    <Canvas
      camera={{ fov: 36, near: 0.1, far: 150, position: HERO_CAMERA.toArray() }}
      dpr={isSoftware ? 0.68 : tier === 'LOW' ? 0.85 : settings.dpr}
      shadows={shadows ? { type: PCFSoftShadowMap } : false}
      frameloop={visible ? (reduced ? 'demand' : 'always') : 'never'}
      gl={{
        antialias: settings.antialias,
        powerPreference: settings.powerPreference,
        toneMapping: ACESFilmicToneMapping,
        toneMappingExposure: 1.02,
      }}
      fallback={<p>3D rendering is unavailable. Use the town guide below.</p>}
    >
      <color attach="background" args={['#cfe4df']} />
      <fogExp2 attach="fog" args={['#d8e8e0', 0.0072]} />

      <SkyDome />

      <hemisphereLight args={['#dff0ff', '#8f7250', 0.98]} />
      <directionalLight
        ref={keyLightRef}
        position={[-7.5, 11.5, 8.5]}
        intensity={2.3}
        color="#ffe1b0"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        shadow-camera-near={1}
        shadow-camera-far={34}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />
      <directionalLight position={[14, 6, -12]} intensity={0.82} color="#ffd089" />

      <SceneEnvironment onReady={onReady} isSoftware={isSoftware} />
      <Director
        mode={mode}
        progress={progress}
        stop={stop}
        reduced={reduced}
        pointer={pointer}
        keyLightRef={keyLightRef}
      />
      <QualityMonitor visible={visible} reduced={reduced} onSlowdown={onSlowdown} />
      <ContextEvents onLoss={onLoss} />

      <ValleyTerrain textures={textures} reduced={reduced} />
      <WelcomeGate textures={textures} onPick={onPick} />
      <RohitHome textures={textures} reduced={reduced} onPick={onPick} />
      <BuildersWorkshop textures={textures} onPick={onPick} />
      <CuriosityLibrary textures={textures} onPick={onPick} />
      <AchievementPark textures={textures} onPick={onPick} />
      <CommunityCafe textures={textures} onPick={onPick} />
      <FriendshipPlaza textures={textures} reduced={reduced} onPick={onPick} />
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
