import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  CatmullRomCurve3,
  ExtrudeGeometry,
  LatheGeometry,
  Shape,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three';
import { valleyHeight } from './valleyMath';
import { RiggedGlbCharacter } from './characterPipeline';
import { useGlbCharacterAsset } from './useGlbCharacterAsset';

function buildSculptedHeadGeometry() {
  const geo = new SphereGeometry(0.24, 32, 24);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const lowerMask = Math.max(0, -y / 0.24);
    const cheekMask = Math.exp(-Math.pow((y + 0.035) / 0.1, 2)) * (z > 0 ? 1 : 0.35);
    x *= 0.94 + cheekMask * 0.085 - lowerMask * 0.13;
    z *= 0.96 + cheekMask * 0.09 - lowerMask * 0.07;
    y *= 1.12;
    if (y < -0.14 && z > 0.04) {
      z += 0.024 * (1 - Math.abs(x) * 4);
      y -= 0.014;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildTorsoGeometry() {
  const pts = [
    new Vector2(0.0, 0.0),
    new Vector2(0.185, 0.01),
    new Vector2(0.205, 0.12),
    new Vector2(0.195, 0.28),
    new Vector2(0.225, 0.44),
    new Vector2(0.215, 0.54),
    new Vector2(0.11, 0.59),
    new Vector2(0.0, 0.6),
  ];
  const geo = new LatheGeometry(pts, 24);
  geo.scale(1.06, 1, 0.78);
  geo.computeVertexNormals();
  return geo;
}

function buildTrouserLegGeometry() {
  const pts = [
    new Vector2(0.0, 0.0),
    new Vector2(0.072, 0.0),
    new Vector2(0.078, 0.22),
    new Vector2(0.088, 0.42),
    new Vector2(0.098, 0.62),
    new Vector2(0.0, 0.64),
  ];
  const geo = new LatheGeometry(pts, 16);
  geo.computeVertexNormals();
  return geo;
}

function buildSmileGeometry() {
  const curve = new CatmullRomCurve3([
    new Vector3(-0.062, -0.082, 0.214),
    new Vector3(-0.025, -0.102, 0.229),
    new Vector3(0.025, -0.102, 0.229),
    new Vector3(0.062, -0.082, 0.214),
  ]);
  return new TubeGeometry(curve, 14, 0.0085, 6, false);
}

function buildEyebrowGeometry(side = 1) {
  const curve = new CatmullRomCurve3([
    new Vector3(side * 0.036, 0.098, 0.222),
    new Vector3(side * 0.078, 0.112, 0.215),
    new Vector3(side * 0.122, 0.096, 0.194),
  ]);
  return new TubeGeometry(curve, 10, 0.011, 6, false);
}

function buildWrappedLensGeometry(side = 1) {
  const shape = new Shape();
  // Always define points in consistent CCW order so normals face outward (+Z) on both sides
  if (side > 0) {
    shape.moveTo(-0.054, -0.036);
    shape.quadraticCurveTo(0.0, -0.045, 0.056, -0.03);
    shape.quadraticCurveTo(0.066, 0.024, 0.044, 0.041);
    shape.quadraticCurveTo(0.0, 0.047, -0.054, 0.035);
  } else {
    shape.moveTo(-0.056, -0.03);
    shape.quadraticCurveTo(0.0, -0.045, 0.054, -0.036);
    shape.quadraticCurveTo(0.054, 0.035, 0.0, 0.047);
    shape.quadraticCurveTo(-0.044, 0.041, -0.066, 0.024);
  }
  shape.closePath();

  const geo = new ExtrudeGeometry(shape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.007,
    bevelThickness: 0.007,
  });
  geo.translate(0, 0, -0.008);
  geo.computeVertexNormals();
  return geo;
}

export default function Character({
  textures,
  reduced = false,
  stop = 'gate',
  isWalking = false,
  glbAsset = null,
  glbUrl = import.meta.env?.VITE_ROHIT_GLB_URL || null,
}) {
  const { gl } = useThree();
  const loadedGlb = useGlbCharacterAsset(glbAsset ? null : glbUrl, gl);
  const resolvedGlb = glbAsset || loadedGlb;
  const posX = -3.86;
  const posZ = 2.48;
  const groundY = valleyHeight(posX, posZ) + 0.064;

  const rootRef = useRef();
  const pelvisRef = useRef();
  const spineRef = useRef();
  const headRef = useRef();
  const rightShoulderRef = useRef();
  const rightElbowRef = useRef();
  const leftShoulderRef = useRef();
  const leftElbowRef = useRef();
  const leftHipRef = useRef();
  const rightHipRef = useRef();

  const geometries = useMemo(
    () => ({
      head: buildSculptedHeadGeometry(),
      torso: buildTorsoGeometry(),
      leg: buildTrouserLegGeometry(),
      smile: buildSmileGeometry(),
      browL: buildEyebrowGeometry(-1),
      browR: buildEyebrowGeometry(1),
      lensL: buildWrappedLensGeometry(-1),
      lensR: buildWrappedLensGeometry(1),
    }),
    [],
  );

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [geometries]);

  const skin = '#ba7852';
  const hairColor = '#1b1c1f';

  useFrame(({ clock }) => {
    if (!pelvisRef.current || !spineRef.current || !headRef.current) return;
    const t = reduced ? 0 : clock.elapsedTime;
    const waving = stop === 'gate' || stop === 'hero';

    const breath = Math.sin(t * 1.85);
    pelvisRef.current.position.y =
      Math.abs(Math.sin(t * 5.2)) * (isWalking && !reduced ? 0.035 : 0);
    spineRef.current.rotation.z = breath * 0.02;
    spineRef.current.position.y = 0.72 + breath * 0.008;

    headRef.current.rotation.y = 0.06 + Math.sin(t * 0.85) * 0.09;
    headRef.current.rotation.z = Math.sin(t * 1.1) * 0.04;
    headRef.current.rotation.x = -0.02 + Math.sin(t * 1.4) * 0.025;

    if (rightShoulderRef.current && rightElbowRef.current) {
      if (isWalking && !reduced) {
        rightShoulderRef.current.rotation.set(Math.sin(t * 5.2) * 0.45, 0, -0.15);
        rightElbowRef.current.rotation.set(-0.35, 0, 0);
      } else if (waving) {
        rightShoulderRef.current.rotation.set(0.15, 0.1, -2.35 + Math.sin(t * 3.4) * 0.1);
        rightElbowRef.current.rotation.set(0.12, 0, -0.58 + Math.sin(t * 3.4 + 0.5) * 0.22);
      } else {
        rightShoulderRef.current.rotation.set(0.08, 0, -0.18);
        rightElbowRef.current.rotation.set(-0.22, 0, 0);
      }
    }

    if (leftShoulderRef.current && leftElbowRef.current) {
      if (isWalking && !reduced) {
        leftShoulderRef.current.rotation.set(-Math.sin(t * 5.2) * 0.45, 0, 0.15);
        leftElbowRef.current.rotation.set(-0.35, 0, 0);
      } else {
        leftShoulderRef.current.rotation.set(0.06, 0, 0.2 + breath * 0.02);
        leftElbowRef.current.rotation.set(-0.24, 0, -0.08);
      }
    }

    if (leftHipRef.current && rightHipRef.current) {
      const stride = isWalking && !reduced ? Math.sin(t * 5.2) * 0.42 : 0;
      leftHipRef.current.rotation.x = stride;
      rightHipRef.current.rotation.x = -stride;
    }
  });

  if (resolvedGlb?.scene) {
    return (
      <RiggedGlbCharacter
        glbScene={resolvedGlb.scene}
        animations={resolvedGlb.animations}
        state={isWalking ? 'walking' : stop === 'gate' || stop === 'hero' ? 'gate' : 'idle'}
        reduced={reduced}
        position={[posX, groundY, posZ]}
        rotation={[0, -0.22, 0]}
        scale={resolvedGlb.scale || 1}
      />
    );
  }

  return (
    <group ref={rootRef} position={[posX, groundY, posZ]} rotation={[0, -0.24, 0]} scale={1.06}>
      {/* Soft radial contact shadow */}
      <mesh position={[0, 0.006, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.92, 0.72]} />
        <meshBasicMaterial
          map={textures.softShadow}
          transparent
          opacity={0.85}
          depthWrite={false}
        />
      </mesh>

      <group ref={pelvisRef}>
        <mesh position={[0, 0.72, 0]} scale={[1.05, 0.65, 0.78]} castShadow>
          <sphereGeometry args={[0.19, 18, 12]} />
          <meshStandardMaterial color="#2c3a4c" map={textures.denim} roughness={0.85} />
        </mesh>

        {[
          { side: -1, ref: leftHipRef },
          { side: 1, ref: rightHipRef },
        ].map(({ side, ref }) => (
          <group key={side} ref={ref} position={[side * 0.105, 0.7, 0]}>
            <mesh geometry={geometries.leg} position={[0, -0.62, 0]} castShadow receiveShadow>
              <meshStandardMaterial color="#2e3d4f" map={textures.denim} roughness={0.85} />
            </mesh>
            <group position={[0, -0.64, 0.04]}>
              <mesh position={[0, -0.03, 0]} castShadow>
                <boxGeometry args={[0.145, 0.055, 0.27]} />
                <meshStandardMaterial color="#f2ead9" roughness={0.65} />
              </mesh>
              <mesh position={[0, 0.022, -0.015]} castShadow>
                <boxGeometry args={[0.132, 0.075, 0.22]} />
                <meshStandardMaterial color="#384a5c" roughness={0.75} />
              </mesh>
              <mesh position={[0, 0.005, 0.1]} scale={[1.0, 0.72, 0.9]} castShadow>
                <sphereGeometry args={[0.068, 12, 8]} />
                <meshStandardMaterial color="#efe6d4" roughness={0.65} />
              </mesh>
              {[-0.01, 0.03].map((lz, i) => (
                <mesh key={i} position={[0, 0.062, lz]}>
                  <boxGeometry args={[0.075, 0.015, 0.018]} />
                  <meshStandardMaterial color="#f8f2e4" roughness={0.7} />
                </mesh>
              ))}
            </group>
          </group>
        ))}

        {/* Upper torso & botanical shirt */}
        <group ref={spineRef} position={[0, 0.72, 0]}>
          <mesh geometry={geometries.torso} castShadow receiveShadow>
            <meshStandardMaterial map={textures.shirt} roughness={0.82} />
          </mesh>

          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[side * 0.075, 0.56, 0.1]}
              rotation={[-0.45, side * 0.22, side * 0.52]}
              castShadow
            >
              <boxGeometry args={[0.11, 0.12, 0.025]} />
              <meshStandardMaterial map={textures.shirt} roughness={0.8} />
            </mesh>
          ))}

          {[0.14, 0.25, 0.36, 0.47].map((by, i) => (
            <mesh key={i} position={[0, by, 0.172]}>
              <sphereGeometry args={[0.014, 8, 6]} />
              <meshStandardMaterial color="#efe5dc" roughness={0.45} />
            </mesh>
          ))}

          {/* Left chest pocket with clipped pen */}
          <mesh position={[0.105, 0.39, 0.155]} rotation={[0.08, 0.2, 0]}>
            <boxGeometry args={[0.085, 0.095, 0.018]} />
            <meshStandardMaterial map={textures.shirt} roughness={0.8} />
          </mesh>
          <mesh position={[0.118, 0.44, 0.168]} rotation={[0.08, 0.2, -0.06]}>
            <cylinderGeometry args={[0.008, 0.008, 0.09, 6]} />
            <meshStandardMaterial color="#344658" metalness={0.5} roughness={0.3} />
          </mesh>

          <mesh position={[0, 0.62, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.09, 0.14, 14]} />
            <meshStandardMaterial color={skin} roughness={0.68} />
          </mesh>

          {/* Sculpted Head */}
          <group ref={headRef} position={[0, 0.85, 0.01]}>
            <mesh geometry={geometries.head} castShadow receiveShadow>
              <meshStandardMaterial color={skin} roughness={0.66} />
            </mesh>

            {[-1, 1].map((side) => (
              <group key={side} position={[side * 0.22, -0.01, -0.01]}>
                <mesh scale={[0.55, 0.95, 0.65]} castShadow>
                  <sphereGeometry args={[0.056, 12, 10]} />
                  <meshStandardMaterial color={skin} roughness={0.68} />
                </mesh>
                <mesh position={[side * 0.012, 0, 0.018]} scale={[0.4, 0.7, 0.4]}>
                  <sphereGeometry args={[0.032, 8, 6]} />
                  <meshStandardMaterial color="#9e6042" roughness={0.75} />
                </mesh>
              </group>
            ))}

            <mesh position={[0, -0.022, 0.228]} scale={[0.95, 1.05, 1.05]} castShadow>
              <sphereGeometry args={[0.04, 12, 10]} />
              <meshStandardMaterial color="#b3714c" roughness={0.66} />
            </mesh>
            {/* Subtle warm cheek tone */}
            {[-1, 1].map((side) => (
              <mesh key={side} position={[side * 0.11, -0.032, 0.188]} scale={[1.2, 0.72, 0.35]}>
                <sphereGeometry args={[0.034, 8, 6]} />
                <meshStandardMaterial color="#c97d5b" roughness={0.78} />
              </mesh>
            ))}

            <mesh geometry={geometries.smile}>
              <meshStandardMaterial color="#7d4432" roughness={0.7} />
            </mesh>
            <mesh geometry={geometries.browL}>
              <meshStandardMaterial color={hairColor} roughness={0.75} envMapIntensity={0.2} />
            </mesh>
            <mesh geometry={geometries.browR}>
              <meshStandardMaterial color={hairColor} roughness={0.75} envMapIntensity={0.2} />
            </mesh>

            {/* Cohesive matte sculpted hair cap + natural swept-up front locks */}
            <mesh position={[0, 0.105, -0.025]} scale={[1.03, 0.84, 1.03]} castShadow>
              <sphereGeometry args={[0.236, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
              <meshStandardMaterial color={hairColor} roughness={0.78} envMapIntensity={0.2} />
            </mesh>
            <mesh position={[0, 0.14, -0.095]} scale={[1.0, 0.85, 0.92]} castShadow>
              <sphereGeometry args={[0.215, 18, 14]} />
              <meshStandardMaterial color={hairColor} roughness={0.78} envMapIntensity={0.2} />
            </mesh>
            {/* Layered front swept locks matching raised hairstyle */}
            {[
              [-0.1, 0.24, 0.055, 0.118, 0.75, 0.52, 0.68, 0.28],
              [-0.01, 0.265, 0.068, 0.132, 0.94, 0.62, 0.74, 0.14],
              [0.085, 0.248, 0.055, 0.118, 0.84, 0.56, 0.7, -0.15],
              [0.148, 0.205, 0.02, 0.098, 0.72, 0.48, 0.68, -0.36],
            ].map(([hx, hy, hz, r, sx, sy, sz, rz], i) => (
              <mesh
                key={i}
                position={[hx, hy, hz]}
                rotation={[-0.18, 0.08, rz]}
                scale={[sx, sy, sz]}
                castShadow
              >
                <sphereGeometry args={[r, 14, 10]} />
                <meshStandardMaterial color={hairColor} roughness={0.76} envMapIntensity={0.22} />
              </mesh>
            ))}
            {[-1, 1].map((side) => (
              <mesh key={side} position={[side * 0.205, 0.03, 0.045]} rotation={[0.15, 0, 0]}>
                <boxGeometry args={[0.032, 0.095, 0.08]} />
                <meshStandardMaterial color={hairColor} roughness={0.78} envMapIntensity={0.2} />
              </mesh>
            ))}

            {/* Signature blue reflective wraparound sunglasses */}
            <group position={[0, 0.032, 0.228]}>
              <mesh position={[0, 0.015, 0.008]}>
                <boxGeometry args={[0.075, 0.026, 0.024]} />
                <meshStandardMaterial color="#1f2429" roughness={0.35} metalness={0.3} />
              </mesh>
              {[
                { side: -1, geo: geometries.lensL },
                { side: 1, geo: geometries.lensR },
              ].map(({ side, geo }) => (
                <group
                  key={side}
                  position={[side * 0.086, 0.004, -0.006]}
                  rotation={[0, side * 0.16, side * 0.04]}
                >
                  <mesh scale={[1.14, 1.18, 0.85]}>
                    <primitive object={geo} attach="geometry" />
                    <meshStandardMaterial color="#1f2429" roughness={0.35} metalness={0.35} />
                  </mesh>
                  <mesh position={[0, 0, 0.008]}>
                    <primitive object={geo} attach="geometry" />
                    <meshPhysicalMaterial
                      color="#1674b8"
                      metalness={0.35}
                      roughness={0.07}
                      clearcoat={1}
                      clearcoatRoughness={0.08}
                      iridescence={0.9}
                      iridescenceIOR={1.35}
                    />
                  </mesh>
                  <mesh
                    position={[side * 0.075, 0.01, -0.105]}
                    rotation={[0, side * 0.12, 0]}
                    castShadow
                  >
                    <boxGeometry args={[0.018, 0.022, 0.22]} />
                    <meshStandardMaterial color="#1f2429" roughness={0.38} />
                  </mesh>
                </group>
              ))}
            </group>
          </group>

          {/* Character's Right Arm (Waving Arm) */}
          <group ref={rightShoulderRef} position={[-0.24, 0.49, 0]}>
            <mesh position={[0, -0.07, 0]} castShadow>
              <cylinderGeometry args={[0.074, 0.086, 0.19, 14]} />
              <meshStandardMaterial map={textures.shirt} roughness={0.8} />
            </mesh>
            <mesh position={[0, -0.18, 0]} castShadow>
              <cylinderGeometry args={[0.056, 0.052, 0.16, 12]} />
              <meshStandardMaterial color={skin} roughness={0.68} />
            </mesh>
            <group ref={rightElbowRef} position={[0, -0.26, 0]}>
              <mesh position={[0, -0.11, 0]} castShadow>
                <cylinderGeometry args={[0.052, 0.044, 0.22, 12]} />
                <meshStandardMaterial color={skin} roughness={0.68} />
              </mesh>
              <group position={[0, -0.25, 0]}>
                <mesh scale={[1.05, 1.15, 0.65]} castShadow>
                  <sphereGeometry args={[0.055, 12, 10]} />
                  <meshStandardMaterial color={skin} roughness={0.68} />
                </mesh>
                <mesh position={[0.05, 0.01, 0.015]} rotation={[0, 0, -0.55]}>
                  <capsuleGeometry args={[0.016, 0.042, 4, 8]} />
                  <meshStandardMaterial color={skin} roughness={0.68} />
                </mesh>
                {[-0.036, -0.012, 0.012, 0.036].map((fx, i) => (
                  <mesh
                    key={i}
                    position={[fx, -0.068 - (i === 1 || i === 2 ? 0.008 : 0), 0]}
                    rotation={[0, 0, fx * 2.2]}
                  >
                    <capsuleGeometry args={[0.014, 0.045, 4, 8]} />
                    <meshStandardMaterial color={skin} roughness={0.68} />
                  </mesh>
                ))}
              </group>
            </group>
          </group>

          {/* Character's Left Arm */}
          <group ref={leftShoulderRef} position={[0.24, 0.49, 0]}>
            <mesh position={[0, -0.07, 0]} castShadow>
              <cylinderGeometry args={[0.074, 0.086, 0.19, 14]} />
              <meshStandardMaterial map={textures.shirt} roughness={0.8} />
            </mesh>
            <mesh position={[0, -0.18, 0]} castShadow>
              <cylinderGeometry args={[0.056, 0.052, 0.16, 12]} />
              <meshStandardMaterial color={skin} roughness={0.68} />
            </mesh>
            <group ref={leftElbowRef} position={[0, -0.26, 0]}>
              <mesh position={[0, -0.11, 0]} castShadow>
                <cylinderGeometry args={[0.052, 0.044, 0.22, 12]} />
                <meshStandardMaterial color={skin} roughness={0.68} />
              </mesh>
              <mesh position={[0, -0.25, 0]} scale={[0.95, 1.1, 0.72]} castShadow>
                <sphereGeometry args={[0.055, 12, 10]} />
                <meshStandardMaterial color={skin} roughness={0.68} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
