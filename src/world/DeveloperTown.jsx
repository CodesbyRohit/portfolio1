import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { CanvasTexture, SRGBColorSpace, Vector3, MathUtils } from 'three';
import { PerformanceProvider, usePerformance } from '../context/PerformanceContext';
import Character from './Character';
import Solids from './Solids';
import { centers, makeValley, kit } from './model';
const targetPoints = [
  [-5.45, 1.7, 1.12],
  [0, 1.26, 0.0],
  [5.25, 1.22, 0.15],
];
const cameraPoints = [
  [-4, 2.6, 9.15],
  [2.86, 3.06, 7.73],
  [8.26, 2.98, 7.55],
];
function Director({ progress, reduced, stop }) {
  const { camera, size, invalidate } = useThree();
  const vectors = useMemo(
    () => ({
      position: new Vector3(),
      focus: new Vector3(),
      current: new Vector3(),
      a: new Vector3(),
      b: new Vector3(),
    }),
    [],
  );
  const initial = useRef(true);
  useEffect(() => {
    invalidate();
  }, [stop, reduced, invalidate, size]);
  useFrame((_, delta) => {
    const p = MathUtils.clamp(progress.current, 0, 2),
      i = Math.min(1, Math.floor(p)),
      t = p - i;
    const { a, b, position, focus, current } = vectors;
    position.lerpVectors(a.fromArray(cameraPoints[i]), b.fromArray(cameraPoints[i + 1]), t);
    focus.lerpVectors(a.fromArray(targetPoints[i]), b.fromArray(targetPoints[i + 1]), t);
    if (size.width / size.height < 1.2) {
      position.z += 1.95;
      position.y += 0.6;
    }
    const alpha = initial.current || reduced ? 1 : 1 - Math.exp(-5 * Math.min(delta, 0.15));
    camera.position.lerp(position, alpha);
    current.lerp(focus, alpha);
    camera.lookAt(current);
    initial.current = false;
  });
  return null;
}
function QualityMonitor() {
  const { tier, downgradeTier } = usePerformance();
  const elapsed = useRef(0),
    frames = useRef(0);
  useFrame((_, dt) => {
    if (dt > 2 || dt <= 0) return;
    elapsed.current += dt;
    frames.current++;
    if (elapsed.current > 3) {
      if (frames.current / elapsed.current < 27 && tier !== 'LOW') downgradeTier();
      elapsed.current = 0;
      frames.current = 0;
    }
  });
  return null;
}
function GateSign() {
  const label = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 384;
    c.height = 96;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#bc925f';
    ctx.fillRect(0, 0, 384, 96);
    ctx.fillStyle = '#362b20';
    ctx.textAlign = 'center';
    ctx.font = 'bold 54px Georgia';
    ctx.fillText('Welcome', 192, 66);
    const tex = new CanvasTexture(c);
    tex.colorSpace = SRGBColorSpace;
    return tex;
  }, []);
  useEffect(() => () => label.dispose(), [label]);
  return (
    <mesh position={[centers.gate, 2.14, 1.243]}>
      <planeGeometry args={[1.34, 0.36]} />
      <meshBasicMaterial map={label} />
    </mesh>
  );
}
function Birds({ reduced }) {
  const flock = useRef();
  const birds = useMemo(() => {
    const k = kit();
    for (let i = 0; i < 6; i++)
      for (const s of [-1, 1])
        k.put(
          'ball',
          '#545e52',
          i * 1.2 + s * 0.14,
          Math.sin(i) * 0.37,
          i % 2,
          0.35,
          0.065,
          0.15,
          0,
          0,
          s * 0.34,
        );
    return k.parts;
  }, []);
  useFrame(({ clock }) => {
    if (!reduced) flock.current.position.x = -6 + Math.sin(clock.elapsedTime * 0.13) * 2;
  });
  return (
    <group ref={flock} position={[-6, 5.3, -5]}>
      <Solids parts={birds} shadows={false} />
    </group>
  );
}
function ContextEvents({ onLoss }) {
  const { gl } = useThree();
  useEffect(() => {
    const canvas = gl.domElement;
    function lost(e) {
      e.preventDefault();
      onLoss();
    }
    canvas.addEventListener('webglcontextlost', lost);
    return () => canvas.removeEventListener('webglcontextlost', lost);
  }, [gl, onLoss]);
  return null;
}
function TownCanvas({ progress, stop, reduced, visible, onLoss, onPick }) {
  const { tier, settings } = usePerformance(),
    parts = useMemo(makeValley, []);
  const shadows = tier === 'HIGH';
  return (
    <Canvas
      camera={{ fov: 38, near: 0.1, far: 100, position: cameraPoints[0] }}
      dpr={tier === 'LOW' ? 0.85 : settings.dpr}
      shadows={shadows}
      frameloop={visible ? (reduced ? 'demand' : 'always') : 'never'}
      gl={{ antialias: settings.antialias, powerPreference: settings.powerPreference }}
      fallback={<p>3D rendering is unavailable. Use the town guide below.</p>}
    >
      <color attach="background" args={['#c8dfdc']} />
      <fog attach="fog" args={['#b7d1c4', 10, 36]} />
      <hemisphereLight args={['#eaf3ff', '#c1a383', 1.65]} />
      <directionalLight
        position={[-5, 10, 7]}
        intensity={2.15}
        color="#ffe2b7"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-normalBias={0.035}
      />
      <Director progress={progress} stop={stop} reduced={reduced} />
      <QualityMonitor />
      <ContextEvents onLoss={onLoss} />
      <Solids parts={parts} low={tier === 'LOW'} />
      <Character reduced={reduced} stop={stop} />
      <GateSign />
      <Birds reduced={reduced} />
      {Object.entries(centers).map(([id, x]) => (
        <mesh
          key={id}
          position={[x, 1.45, id === 'gate' ? 1.25 : -0.25]}
          onClick={(e) => {
            e.stopPropagation();
            onPick(id);
          }}
        >
          <boxGeometry args={[3.2, 3.2, 3.1]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
        </mesh>
      ))}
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
