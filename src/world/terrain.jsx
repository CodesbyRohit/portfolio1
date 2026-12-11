import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import {
  BufferAttribute,
  Color,
  CylinderGeometry,
  DodecahedronGeometry,
  ExtrudeGeometry,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  Shape,
} from 'three';
import { AnimatedWaterMesh } from './shaders';
import { seededRng } from './textures';
import { createPathCurve, streamCenterX, valleyHeight } from './valleyMath';

function InstancedGroup({ geometry, material, items, castShadow = true, receiveShadow = true }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (!ref.current || !items.length) return;
    const dummy = new Object3D();
    const color = new Color();
    items.forEach((item, i) => {
      dummy.position.fromArray(item.pos);
      dummy.rotation.set(...(item.rot || [0, 0, 0]));
      dummy.scale.fromArray(item.scale || [1, 1, 1]);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
      if (item.color) ref.current.setColorAt(i, color.set(item.color));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
    ref.current.computeBoundingSphere();
  }, [items, geometry]);

  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, items.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    />
  );
}

function buildTerrainGeometry() {
  const geo = new PlaneGeometry(84, 38, 112, 56);
  geo.rotateX(-Math.PI / 2);
  geo.translate(12.5, 0, -2.5);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const col = new Color();
  const meadow = new Color('#84ad5e');
  const sunlit = new Color('#9bc26a');
  const moss = new Color('#587e4c');
  const bankSand = new Color('#8c8d67');
  const hillDeep = new Color('#5d8759');

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = valleyHeight(x, z);
    pos.setY(i, y);

    const dx = Math.abs(x - streamCenterX(z));
    if (dx < 1.35) {
      col.copy(bankSand).lerp(moss, Math.min(1, dx / 1.35));
    } else if (z < -5.2) {
      col.copy(meadow).lerp(hillDeep, Math.min(1, (-5.2 - z) / 8));
    } else {
      const sunFactor = Math.max(0, Math.min(1, 0.5 + Math.sin(x * 0.25 + z * 0.2) * 0.5));
      col.copy(meadow).lerp(sunlit, sunFactor * 0.65);
    }
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }

  geo.setAttribute('color', new BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function buildStreamGeometry() {
  const segZ = 72;
  const segX = 10;
  const zMin = -12.2;
  const zMax = 11.2;
  const width = 1.95;

  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iz = 0; iz <= segZ; iz++) {
    const v = iz / segZ;
    const z = zMin + v * (zMax - zMin);
    const cx = streamCenterX(z);
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const x = cx + (u - 0.5) * width;
      positions.push(x, -0.12, z);
      uvs.push(u, v);
    }
  }

  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * (segX + 1) + ix;
      const b = a + 1;
      const c = a + (segX + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new PlaneGeometry(1, 1, 1, 1);
  geo.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geo.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildWaterfallRibbonGeometry(width, height, curveDepth = 0.8) {
  const geo = new PlaneGeometry(width, height, 10, 22);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const yNorm = Math.max(0, Math.min(1, (pos.getY(i) + height / 2) / height));
    const archZ = Math.pow(1 - yNorm, 1.55) * curveDepth;
    const rippleX = Math.sin(yNorm * Math.PI * 3) * 0.06;
    pos.setZ(i, pos.getZ(i) + archZ);
    pos.setX(i, pos.getX(i) + rippleX);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildRidgeGeometry(width, baseHeight, peaks, seed) {
  const rng = seededRng(seed);
  const shape = new Shape();
  shape.moveTo(-width / 2, -2);
  const steps = 38;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = (t - 0.5) * width;
    let h = baseHeight * (0.45 + 0.55 * Math.sin(t * Math.PI));
    for (const [cx, amp, spread] of peaks) {
      h += amp * Math.exp(-Math.pow((t - cx) / spread, 2));
    }
    h += (rng() - 0.5) * 0.45;
    shape.lineTo(x, Math.max(0.5, h));
  }
  shape.lineTo(width / 2, -2);
  shape.closePath();

  const geo = new ExtrudeGeometry(shape, {
    depth: 2.8,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.35,
    bevelThickness: 0.45,
  });
  geo.translate(0, 0, -1.4);
  return geo;
}

function buildBridgeArchGeometry() {
  const outerW = 2.85;
  const innerR = 0.88;
  const deckY = 0.72;
  const shape = new Shape();
  shape.moveTo(-outerW / 2, -0.35);
  shape.lineTo(-innerR, -0.35);
  shape.absarc(0, -0.22, innerR, Math.PI, 0, true);
  shape.lineTo(outerW / 2, -0.35);
  shape.lineTo(outerW / 2, deckY);
  shape.quadraticCurveTo(0, deckY + 0.24, -outerW / 2, deckY);
  shape.closePath();

  const geo = new ExtrudeGeometry(shape, {
    depth: 1.65,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.04,
    bevelThickness: 0.04,
  });
  geo.translate(0, 0, -0.825);
  return geo;
}

export function ValleyTerrain({ textures, reduced }) {
  const terrainGeo = useMemo(buildTerrainGeometry, []);
  const streamGeo = useMemo(buildStreamGeometry, []);
  const mainFallGeo = useMemo(() => buildWaterfallRibbonGeometry(1.18, 5.4, 0.9), []);
  const sideFallGeo = useMemo(() => buildWaterfallRibbonGeometry(0.65, 4.6, 0.75), []);
  const bridgeArchGeo = useMemo(buildBridgeArchGeometry, []);
  const cobbleGeo = useMemo(() => new CylinderGeometry(0.48, 0.54, 1, 7), []);
  const rockGeo = useMemo(() => new DodecahedronGeometry(0.55, 1), []);

  const ridges = useMemo(
    () => [
      {
        geo: buildRidgeGeometry(
          92,
          2.6,
          [
            [0.14, 2.8, 0.1],
            [0.34, 2.9, 0.11],
            [0.58, 3.1, 0.12],
            [0.82, 2.7, 0.11],
          ],
          11,
        ),
        pos: [12, 0.2, -15.8],
        color: '#5c855d',
      },
      {
        geo: buildRidgeGeometry(
          104,
          3.9,
          [
            [0.12, 3.4, 0.1],
            [0.32, 3.8, 0.12],
            [0.54, 3.6, 0.12],
            [0.76, 3.9, 0.12],
            [0.92, 2.8, 0.1],
          ],
          22,
        ),
        pos: [11, 0.4, -22.5],
        color: '#719888',
      },
      {
        geo: buildRidgeGeometry(
          118,
          5.3,
          [
            [0.16, 4.1, 0.12],
            [0.42, 4.4, 0.14],
            [0.68, 4.2, 0.13],
            [0.88, 3.6, 0.12],
          ],
          33,
        ),
        pos: [13, 0.6, -30.5],
        color: '#8eafa8',
      },
      {
        geo: buildRidgeGeometry(
          136,
          6.8,
          [
            [0.24, 4.6, 0.15],
            [0.54, 4.4, 0.15],
            [0.8, 4.2, 0.14],
          ],
          44,
        ),
        pos: [11, 0.8, -39.5],
        color: '#adc6cb',
      },
    ],
    [],
  );

  const cobblestones = useMemo(() => {
    const curve = createPathCurve();
    const rng = seededRng(888);
    const items = [];
    const count = 215;
    const palette = ['#cbb48c', '#d5c29f', '#b7a07d', '#c5ab86', '#bda88b'];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const yaw = Math.atan2(tan.x, tan.z);
      const nx = -tan.z;
      const nz = tan.x;
      if (p.x > -3.1 && p.x < -0.9 && Math.abs(p.z - 2.54) < 0.7) continue;
      for (const rowOffset of [-0.36, 0, 0.36]) {
        const jitter = (rng() - 0.5) * 0.14;
        const px = p.x + nx * (rowOffset + jitter);
        const pz = p.z + nz * (rowOffset + jitter);
        items.push({
          pos: [px, valleyHeight(px, pz) + 0.04, pz],
          rot: [0, yaw + (rng() - 0.5) * 0.35, 0],
          scale: [0.34 + rng() * 0.12, 0.09, 0.3 + rng() * 0.12],
          color: palette[Math.floor(rng() * palette.length)],
        });
      }
    }
    return items;
  }, []);

  const cliffRocks = useMemo(() => {
    const rng = seededRng(909);
    const items = [];
    for (let i = 0; i < 18; i++) {
      items.push({
        pos: [
          -1.85 + (rng() - 0.5) * 3.8,
          0.7 + (i % 4) * 1.05 + rng() * 0.35,
          -12.55 - rng() * 1.2,
        ],
        scale: [1.1 + rng() * 1.1, 0.8 + rng() * 0.9, 0.95 + rng() * 0.75],
        rot: [rng() * 0.3, rng() * Math.PI, rng() * 0.2],
        color: i % 3 === 0 ? '#697e72' : '#7a877b',
      });
    }
    for (let i = 0; i < 42; i++) {
      const z = -10.5 + i * 0.48;
      const cx = streamCenterX(z);
      for (const side of [-1, 1]) {
        if ((i + (side > 0 ? 1 : 0)) % 2 === 0) continue;
        const rx = cx + side * (0.98 + rng() * 0.25);
        items.push({
          pos: [rx, valleyHeight(rx, z) + 0.06, z],
          scale: [0.28 + rng() * 0.24, 0.18 + rng() * 0.14, 0.26 + rng() * 0.22],
          rot: [rng() * 0.3, rng() * Math.PI, rng() * 0.2],
          color: rng() > 0.4 ? '#8c9480' : '#747f72',
        });
      }
    }
    return items;
  }, []);

  const terrainMat = useMemo(
    () =>
      new MeshStandardMaterial({
        map: textures.grass.map,
        bumpMap: textures.grass.bumpMap,
        bumpScale: 0.06,
        vertexColors: true,
        roughness: 0.92,
      }),
    [textures],
  );

  const rockMat = useMemo(
    () =>
      new MeshStandardMaterial({
        map: textures.rock.map,
        bumpMap: textures.rock.bumpMap,
        bumpScale: 0.12,
        roughness: 0.9,
      }),
    [textures],
  );

  const cobbleMat = useMemo(
    () =>
      new MeshStandardMaterial({
        map: textures.cobble.map,
        bumpMap: textures.cobble.bumpMap,
        bumpScale: 0.06,
        roughness: 0.86,
      }),
    [textures],
  );

  const paverMat = useMemo(
    () =>
      new MeshStandardMaterial({
        bumpMap: textures.cobble.bumpMap,
        bumpScale: 0.04,
        roughness: 0.86,
      }),
    [textures],
  );

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      streamGeo.dispose();
      mainFallGeo.dispose();
      sideFallGeo.dispose();
      bridgeArchGeo.dispose();
      cobbleGeo.dispose();
      rockGeo.dispose();
      ridges.forEach((r) => r.geo.dispose());
      terrainMat.dispose();
      rockMat.dispose();
      cobbleMat.dispose();
      paverMat.dispose();
    };
  }, [
    terrainGeo,
    streamGeo,
    mainFallGeo,
    sideFallGeo,
    bridgeArchGeo,
    cobbleGeo,
    rockGeo,
    ridges,
    terrainMat,
    rockMat,
    cobbleMat,
    paverMat,
  ]);

  return (
    <group>
      <mesh geometry={terrainGeo} material={terrainMat} receiveShadow />

      {ridges.map((r, idx) => (
        <mesh key={idx} geometry={r.geo} position={r.pos} receiveShadow>
          <meshStandardMaterial color={r.color} roughness={0.96} />
        </mesh>
      ))}

      <InstancedGroup geometry={rockGeo} material={rockMat} items={cliffRocks} />

      <AnimatedWaterMesh
        geometry={mainFallGeo}
        kind="waterfall"
        reduced={reduced}
        position={[-2.25, 2.52, -11.95]}
        rotation={[0.04, 0.08, 0]}
      />
      <AnimatedWaterMesh
        geometry={sideFallGeo}
        kind="waterfall"
        reduced={reduced}
        position={[-1.12, 2.15, -11.82]}
        rotation={[0.06, -0.1, 0]}
      />

      <mesh position={[-1.78, -0.02, -11.35]} scale={[2.1, 0.34, 1.35]}>
        <sphereGeometry args={[0.6, 16, 10]} />
        <meshStandardMaterial color="#e7f5f3" transparent opacity={0.68} roughness={0.95} />
      </mesh>

      <AnimatedWaterMesh geometry={streamGeo} kind="stream" reduced={reduced} />

      <group position={[-2.02, 0.14, 2.52]} rotation={[0, 0.04, 0]}>
        <mesh geometry={bridgeArchGeo} castShadow receiveShadow>
          <meshStandardMaterial
            color="#a79c86"
            map={textures.rock.map}
            bumpMap={textures.rock.bumpMap}
            bumpScale={0.08}
            roughness={0.88}
          />
        </mesh>
        <mesh position={[0, 0.78, 0]} scale={[2.68, 0.1, 1.48]} material={cobbleMat} receiveShadow>
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
        {[-0.78, 0.78].map((pz) => (
          <group key={pz}>
            <mesh position={[0, 0.96, pz]} castShadow receiveShadow>
              <boxGeometry args={[2.76, 0.24, 0.16]} />
              <meshStandardMaterial color="#b3a78e" map={textures.rock.map} roughness={0.9} />
            </mesh>
            {[-1.28, 0, 1.28].map((px) => (
              <group key={px} position={[px, 1.06, pz]}>
                <mesh castShadow receiveShadow>
                  <boxGeometry args={[0.25, 0.36, 0.25]} />
                  <meshStandardMaterial
                    color="#aba089"
                    map={textures.rock.map}
                    bumpMap={textures.rock.bumpMap}
                    bumpScale={0.05}
                    roughness={0.88}
                  />
                </mesh>
                <mesh position={[0, 0.2, 0]} castShadow>
                  <boxGeometry args={[0.29, 0.06, 0.29]} />
                  <meshStandardMaterial color="#bdb39a" roughness={0.86} />
                </mesh>
                {px === 0 && (
                  <group position={[0, 0.32, 0]}>
                    <mesh>
                      <cylinderGeometry args={[0.065, 0.075, 0.14, 6]} />
                      <meshStandardMaterial
                        color="#ffe5a6"
                        emissive="#ffb44d"
                        emissiveIntensity={1.35}
                        roughness={0.25}
                      />
                    </mesh>
                    <mesh position={[0, 0.095, 0]}>
                      <coneGeometry args={[0.11, 0.08, 6]} />
                      <meshStandardMaterial color="#3d3732" roughness={0.6} metalness={0.35} />
                    </mesh>
                  </group>
                )}
              </group>
            ))}
          </group>
        ))}
      </group>

      <InstancedGroup
        geometry={cobbleGeo}
        material={paverMat}
        items={cobblestones}
        castShadow={false}
      />
    </group>
  );
}
