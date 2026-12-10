import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BackSide, Color, DoubleSide, ShaderMaterial } from 'three';

const skyVertex = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const skyFragment = /* glsl */ `
  varying vec3 vWorldPos;
  uniform vec3 uZenith;
  uniform vec3 uHorizon;
  uniform vec3 uWarmGlow;
  uniform vec3 uSunDir;

  void main() {
    vec3 dir = normalize(vWorldPos);
    float h = clamp(dir.y * 1.45 + 0.08, 0.0, 1.0);
    vec3 sky = mix(uHorizon, uZenith, pow(h, 0.72));
    float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
    sky += uWarmGlow * (pow(sunAmt, 6.0) * 0.34 + pow(sunAmt, 42.0) * 0.45);
    gl_FragColor = vec4(sky, 1.0);
  }
`;

export function SkyDome() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        side: BackSide,
        depthWrite: false,
        uniforms: {
          uZenith: { value: new Color('#77b2d9') },
          uHorizon: { value: new Color('#f6dfb8') },
          uWarmGlow: { value: new Color('#ffdf9e') },
          uSunDir: { value: [-0.45, 0.42, -0.78] },
        },
        vertexShader: skyVertex,
        fragmentShader: skyFragment,
      }),
    [],
  );

  return (
    <mesh renderOrder={-10}>
      <sphereGeometry args={[72, 32, 20]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

const waterVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  uniform float uTime;
  uniform float uWaveAmp;

  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.y += sin(pos.x * 2.8 + uTime * 2.1) * cos(pos.z * 2.2 - uTime * 1.6) * uWaveAmp;
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const waterfallFragment = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 uv = vUv;
    float scroll = uTime * 1.55;
    float s1 = noise(vec2(uv.x * 16.0, uv.y * 5.0 + scroll * 1.4));
    float s2 = noise(vec2(uv.x * 30.0 + 3.7, uv.y * 9.0 + scroll * 2.1));
    float streaks = smoothstep(0.36, 0.84, s1 * 0.62 + s2 * 0.48);

    float topFoam = smoothstep(0.8, 1.0, uv.y) * 0.9;
    float bottomFoam = (1.0 - smoothstep(0.0, 0.28, uv.y)) * 0.95;
    float edgeFade = smoothstep(0.0, 0.14, uv.x) * (1.0 - smoothstep(0.86, 1.0, uv.x));

    vec3 deepWater = vec3(0.35, 0.68, 0.72);
    vec3 brightWater = vec3(0.68, 0.91, 0.92);
    vec3 foam = vec3(0.95, 0.98, 0.99);

    vec3 col = mix(deepWater, brightWater, streaks * 0.75 + 0.15);
    col = mix(col, foam, clamp(streaks * 0.52 + topFoam + bottomFoam, 0.0, 1.0));

    float alpha = clamp((0.72 + streaks * 0.25 + bottomFoam * 0.3) * edgeFade, 0.0, 0.96);
    gl_FragColor = vec4(col, alpha);
  }
`;

const streamFragment = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  uniform float uTime;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    float flow = uTime * 0.85;
    float n1 = noise(vec2(vUv.x * 12.0, vUv.y * 28.0 - flow));
    float n2 = noise(vec2(vUv.x * 22.0 + 4.2, vUv.y * 44.0 - flow * 1.45));
    float caustic = smoothstep(0.56, 0.86, n1 * 0.6 + n2 * 0.45);

    float bankDist = abs(vUv.x - 0.5) * 2.0;
    float bankFoam = smoothstep(0.66, 0.96, bankDist + (n1 - 0.5) * 0.24);
    float centerDepth = 1.0 - smoothstep(0.0, 0.95, bankDist);

    vec3 deepTeal = vec3(0.24, 0.57, 0.62);
    vec3 shallowTurquoise = vec3(0.47, 0.78, 0.77);
    vec3 sparkle = vec3(0.92, 0.97, 0.95);

    vec3 col = mix(shallowTurquoise, deepTeal, centerDepth * 0.78);
    col = mix(col, sparkle, caustic * 0.36 + bankFoam * 0.55);

    float alpha = clamp(0.84 + centerDepth * 0.12, 0.0, 0.95);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function AnimatedWaterMesh({
  geometry,
  kind = 'stream',
  reduced = false,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = [1, 1, 1],
}) {
  const matRef = useRef();
  const material = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: kind === 'stream',
        side: kind === 'waterfall' ? DoubleSide : undefined,
        uniforms: {
          uTime: { value: 1.5 },
          uWaveAmp: { value: kind === 'stream' ? 0.015 : 0.03 },
        },
        vertexShader: waterVertex,
        fragmentShader: kind === 'waterfall' ? waterfallFragment : streamFragment,
      }),
    [kind],
  );

  useFrame(({ clock }) => {
    if (!reduced && matRef.current) {
      matRef.current.uniforms.uTime.value = clock.elapsedTime;
    }
  });

  return (
    <mesh position={position} rotation={rotation} scale={scale} geometry={geometry}>
      <primitive ref={matRef} object={material} attach="material" />
    </mesh>
  );
}
