import { Component, memo, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Points, PointMaterial, Grid, Float } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { usePerformance } from '../../context/PerformanceContext';
import { useApp } from '../../context/AppContext';

// ─────────────────────────────────────────────────────────────────────────────
// MOUSE TRACKER
// Normalized pointer (-1..1) stored in a mutable ref. Nothing here triggers
// React state, so the whole scene tree renders exactly once per mount instead
// of ~60 times/second. The lerp happens inside useFrame (rendering loop), so
// animation stays buttery smooth while React stays idle.
// ─────────────────────────────────────────────────────────────────────────────
function useSceneMouse() {
  const mouse = useRef({ x: 0, y: 0 });
  const target = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e) => {
      target.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      };
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  const lerp = (factor) => {
    const t = target.current;
    const c = mouse.current;
    c.x += (t.x - c.x) * factor;
    c.y += (t.y - c.y) * factor;
  };

  return { mouse, lerp };
}

// ─────────────────────────────────────────────────────────────────────────────
// ENERGY CORE — rotating double-icosahedron with emissive heart
// Parallax applies to the OUTER group; Float floats an INNER group so the two
// transforms never fight over the same position.
// ─────────────────────────────────────────────────────────────────────────────
const EnergyCore = memo(function EnergyCore({ mouse }) {
  const parallaxGroup = useRef(null);
  const outer = useRef(null);
  const inner = useRef(null);
  const heart = useRef(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    if (outer.current) {
      outer.current.rotation.y += delta * 0.22;
      outer.current.rotation.x = Math.sin(t * 0.18) * 0.12;
    }
    if (inner.current) {
      inner.current.rotation.y -= delta * 0.34;
      inner.current.rotation.z += delta * 0.1;
    }
    if (heart.current) {
      const pulse = 1 + Math.sin(t * 2.4) * 0.08;
      heart.current.scale.setScalar(pulse);
    }

    // Mouse parallax on the outer group only (read from mutable ref)
    if (parallaxGroup.current) {
      const targetX = mouse.current.x * 0.35;
      const targetY = mouse.current.y * 0.25;
      parallaxGroup.current.position.x += (targetX - parallaxGroup.current.position.x) * 0.04;
      parallaxGroup.current.position.y += (targetY - parallaxGroup.current.position.y) * 0.04;
    }
  });

  return (
    <group ref={parallaxGroup}>
      <Float speed={1.4} rotationIntensity={0.4} floatIntensity={0.6}>
        <group ref={outer}>
          {/* Outer wireframe cage */}
          <mesh>
            <icosahedronGeometry args={[2.1, 1]} />
            <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.5} />
          </mesh>

          {/* Inner shell */}
          <group ref={inner}>
            <mesh>
              <icosahedronGeometry args={[1.15, 0]} />
              <meshBasicMaterial color="#0ea5e9" wireframe transparent opacity={0.9} />
            </mesh>
          </group>

          {/* Heart of the reactor */}
          <mesh ref={heart}>
            <icosahedronGeometry args={[0.62, 1]} />
            <meshBasicMaterial color="#e0f2fe" toneMapped={false} />
          </mesh>
        </group>
      </Float>
    </group>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// ORBIT RINGS — thin glowing arcs around the core
// ─────────────────────────────────────────────────────────────────────────────
const OrbitRings = memo(function OrbitRings() {
  const group = useRef(null);

  useFrame((_, delta) => {
    if (!group.current) return;
    group.current.rotation.z += delta * 0.12;
  });

  const rings = useMemo(
    () => [
      { radius: 3.0, color: '#38bdf8', segments: 96, tilt: 0.4 },
      { radius: 3.7, color: '#f43f5e', segments: 96, tilt: -0.6 },
      { radius: 4.4, color: '#fbbf24', segments: 128, tilt: 1.1 },
    ],
    [],
  );

  return (
    <group ref={group}>
      {rings.map((ring, i) => (
        <group key={i} rotation={[ring.tilt, i * 0.8, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[ring.radius, ring.radius + 0.012, ring.segments]} />
            <meshBasicMaterial
              color={ring.color}
              transparent
              opacity={0.55}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// PARTICLE FIELD — drifting starfield
// ─────────────────────────────────────────────────────────────────────────────
const ParticleField = memo(function ParticleField({ count }) {
  const points = useRef(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 7 + Math.random() * 14;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.7;
      arr[i * 3 + 2] = r * Math.cos(phi) * 0.6;
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (!points.current) return;
    points.current.rotation.y += delta * 0.016;
  });

  return (
    <Points ref={points} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#7dd3fc"
        size={0.045}
        sizeAttenuation
        depthWrite={false}
        opacity={0.75}
      />
    </Points>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// SCENE ROOT — composes everything, applies camera parallax
// ─────────────────────────────────────────────────────────────────────────────
function SceneContent({ particleCount }) {
  const { mouse, lerp } = useSceneMouse();
  const { camera } = useThree();

  useFrame(() => {
    lerp(0.05);
    camera.position.x += (mouse.current.x * 0.5 - camera.position.x) * 0.03;
    camera.position.y += (-mouse.current.y * 0.3 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <color attach="background" args={['#0b0f1a']} />
      <fog attach="fog" args={['#0b0f1a', 12, 26]} />

      {/* Grid floor receding into darkness */}
      <Grid
        position={[0, -2.6, 0]}
        args={[30, 30]}
        cellSize={0.7}
        cellThickness={0.6}
        cellColor="#1e3a5f"
        sectionSize={3.5}
        sectionThickness={1}
        sectionColor="#38bdf8"
        fadeDistance={26}
        fadeStrength={1.5}
        infiniteGrid
      />

      <EnergyCore mouse={mouse} />
      <OrbitRings />
      <ParticleField count={particleCount} />

      {/* Ambient glow — invisible lights that bloom reads */}
      <ambientLight intensity={0.2} />
      <pointLight position={[0, 0, 4]} intensity={30} color="#38bdf8" distance={8} />
      <pointLight position={[3, 2, -2]} intensity={18} color="#f43f5e" distance={10} />
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SAFETY NET — a WebGL failure must never blank the whole command center.
// R3F throws if a context can't be created; both cases here degrade to the
// hero's static CSS grid/glow background instead of a crash.
// ─────────────────────────────────────────────────────────────────────────────
class SceneBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// EXPORTED CANVAS — tier-aware, pause-aware, failure-safe
// ─────────────────────────────────────────────────────────────────────────────
export default function EnergyCoreScene() {
  const { settings } = usePerformance();
  const { reducedMotion } = useApp();
  const hostRef = useRef(null);
  const [inView, setInView] = useState(true);
  const [pageHidden, setPageHidden] = useState(false);
  const hasWebGL = useMemo(supportsWebGL, []);

  // Freeze the render loop when the hero scrolls out of view — no point
  // paying 60fps GPU cost for pixels the user can't see.
  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0,
      rootMargin: '120px 0px', // start a touch early, stop a touch late
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Freeze when the tab is hidden (browser throttles rAF anyway, but this
  // stops the work entirely).
  useEffect(() => {
    const onVisibility = () => setPageHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  if (!hasWebGL) return null;

  const paused = !inView || pageHidden || reducedMotion;
  const baseParticles = 2200;
  const particleCount = Math.round(baseParticles * settings.particleCount);
  const showEffects = settings.effects;

  return (
    <SceneBoundary>
      <div ref={hostRef} style={{ position: 'absolute', inset: 0 }} aria-hidden="true">
        <Canvas
          frameloop={paused ? 'never' : 'always'}
          camera={{ position: [0, 0.4, 7.5], fov: 55, near: 0.1, far: 60 }}
          dpr={settings.dpr}
          gl={{
            antialias: settings.antialias,
            alpha: false,
            powerPreference: settings.powerPreference,
            failIfMajorPerformanceCaveat: false,
          }}
        >
          <SceneContent particleCount={particleCount} />

          {showEffects && (
            <EffectComposer>
              <Bloom
                intensity={1.1}
                luminanceThreshold={0.18}
                luminanceSmoothing={0.9}
                mipmapBlur
              />
              <Vignette eskil={false} offset={0.2} darkness={0.75} />
            </EffectComposer>
          )}
        </Canvas>
      </div>
    </SceneBoundary>
  );
}
