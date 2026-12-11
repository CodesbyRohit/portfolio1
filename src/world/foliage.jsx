import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  BufferAttribute,
  Color,
  CylinderGeometry,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
} from 'three';
import { streamCenterX, valleyHeight } from './valleyMath';
import { seededRng } from './textures';

function InstancedBatch({ geometry, material, items, castShadow = true, receiveShadow = true }) {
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

function buildOrganicCanopyGeometry(
  seed = 17,
  baseHex = '#6c9652',
  sunHex = '#a6ce6d',
  shadowHex = '#3b5f3c',
) {
  const geo = new SphereGeometry(0.76, 18, 14);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const base = new Color(baseHex);
  const sun = new Color(sunHex);
  const shadow = new Color(shadowHex);
  const tmp = new Color();

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const bump =
      1 +
      0.16 * Math.sin(vx * 4.5 + seed) * Math.cos(vz * 4.2 - seed) +
      0.09 * Math.sin(vy * 5.6 + vx * 2.3);
    pos.setXYZ(i, vx * bump, vy * bump * 0.88, vz * bump);

    const up = Math.max(0, Math.min(1, (vy + 0.65) / 1.3));
    tmp
      .copy(shadow)
      .lerp(base, up)
      .lerp(sun, Math.pow(up, 2.0) * 0.58);
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

export function ValleyFoliage({ textures, reduced }) {
  const flowerGroup = useRef();
  const cloudsGroup = useRef();
  const birdsGroup = useRef();
  const motesGroup = useRef();

  const trunkGeo = useMemo(() => new CylinderGeometry(0.11, 0.24, 1.48, 9), []);
  const branchGeo = useMemo(() => new CylinderGeometry(0.045, 0.088, 0.68, 7), []);
  const rootGeo = useMemo(() => new CylinderGeometry(0.19, 0.34, 0.32, 8), []);
  const stemGeo = useMemo(() => new CylinderGeometry(0.012, 0.016, 1, 5), []);
  const petalGeo = useMemo(() => new SphereGeometry(0.036, 7, 5), []);
  const centerGeo = useMemo(() => new SphereGeometry(0.022, 6, 5), []);

  const canopyGeos = useMemo(
    () => [
      buildOrganicCanopyGeometry(11, '#5e8b4e', '#a4cb6c', '#365839'),
      buildOrganicCanopyGeometry(23, '#729e54', '#b4d672', '#42643d'),
      buildOrganicCanopyGeometry(37, '#4f7c4c', '#8ab864', '#2f4e37'),
      buildOrganicCanopyGeometry(53, '#df849b', '#f6c3cf', '#8c495e'),
      buildOrganicCanopyGeometry(71, '#e69f4c', '#fae08a', '#96582a'),
    ],
    [],
  );

  const barkMat = useMemo(
    () =>
      new MeshStandardMaterial({
        color: '#8c6142',
        map: textures.bark.map,
        bumpMap: textures.bark.bumpMap,
        bumpScale: 0.06,
        roughness: 0.92,
      }),
    [textures],
  );
  const canopyMat = useMemo(
    () => new MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }),
    [],
  );
  const stemMat = useMemo(() => new MeshStandardMaterial({ color: '#58844c', roughness: 0.9 }), []);
  const petalMat = useMemo(() => new MeshStandardMaterial({ roughness: 0.74 }), []);
  const centerMat = useMemo(
    () => new MeshStandardMaterial({ color: '#f2b83e', roughness: 0.65 }),
    [],
  );

  useEffect(() => {
    return () => {
      trunkGeo.dispose();
      branchGeo.dispose();
      rootGeo.dispose();
      stemGeo.dispose();
      petalGeo.dispose();
      centerGeo.dispose();
      canopyGeos.forEach((g) => g.dispose());
      barkMat.dispose();
      canopyMat.dispose();
      stemMat.dispose();
      petalMat.dispose();
      centerMat.dispose();
    };
  }, [
    trunkGeo,
    branchGeo,
    rootGeo,
    stemGeo,
    petalGeo,
    centerGeo,
    canopyGeos,
    barkMat,
    canopyMat,
    stemMat,
    petalMat,
    centerMat,
  ]);

  const { trunkItems, branchItems, rootItems, canopyBuckets } = useMemo(() => {
    const rng = seededRng(512);
    const list = [];
    const heroSpots = [
      [-8.9, 1.2, 1.18, 0],
      [-7.4, -2.8, 1.05, 3],
      [-4.6, -4.4, 0.95, 1],
      [3.9, -1.8, 1.1, 2],
      [8.6, -1.2, 1.14, 0],
      [13.9, -1.5, 1.08, 4],
      [19.5, -1.4, 1.05, 1],
      [24.6, -1.6, 1.08, 3],
      [31.8, -0.6, 1.18, 2],
      [31.2, 2.2, 1.02, 4],
    ];
    for (const [x, z, s, variant] of heroSpots) {
      list.push({
        x,
        y: valleyHeight(x, z),
        z,
        s,
        variant,
        lean: (rng() - 0.5) * 0.08,
      });
    }
    for (let i = 0; i < 48; i++) {
      const x = -12 + rng() * 46;
      const z = -4.2 - rng() * 8.4;
      if (Math.abs(x - streamCenterX(z)) < 2.2) continue;
      if (Math.abs(x - 1.35) < 2.2 && z > -3.2) continue;
      if (Math.abs(x - 6.05) < 2.4 && z > -3.2) continue;
      if (Math.abs(x - 11.4) < 2.4 && z > -3.2) continue;
      if (Math.abs(x - 16.8) < 2.6 && z > -3.2) continue;
      if (Math.abs(x - 22.1) < 2.4 && z > -3.2) continue;
      if (Math.abs(x - 27.6) < 3.2 && z > -3.2) continue;
      list.push({
        x,
        y: valleyHeight(x, z),
        z,
        s: 0.65 + rng() * 0.68,
        variant: i % 8 === 0 ? 3 : i % 11 === 0 ? 4 : i % 3,
        lean: (rng() - 0.5) * 0.1,
      });
    }

    const trunks = [];
    const branches = [];
    const roots = [];
    const buckets = [[], [], [], [], []];
    for (const tr of list) {
      trunks.push({
        pos: [tr.x, tr.y + 0.72 * tr.s, tr.z],
        rot: [0, 0, tr.lean],
        scale: [tr.s, tr.s, tr.s],
      });
      roots.push({
        pos: [tr.x, tr.y + 0.14 * tr.s, tr.z],
        rot: [0, tr.x * 0.5, 0],
        scale: [tr.s, tr.s, tr.s],
      });
      branches.push({
        pos: [tr.x + 0.17 * tr.s, tr.y + 1.18 * tr.s, tr.z + 0.05 * tr.s],
        rot: [0, 0, tr.lean - 0.48],
        scale: [tr.s, tr.s, tr.s],
      });
      branches.push({
        pos: [tr.x - 0.16 * tr.s, tr.y + 1.1 * tr.s, tr.z - 0.06 * tr.s],
        rot: [0, 0, tr.lean + 0.52],
        scale: [0.85 * tr.s, 0.85 * tr.s, 0.85 * tr.s],
      });
      const isBlossom = tr.variant >= 3;
      const crownB = isBlossom ? tr.variant : (tr.variant + 1) % 3;
      const crownC = isBlossom ? tr.variant : (tr.variant + 2) % 3;
      buckets[tr.variant].push({
        pos: [tr.x, tr.y + 1.88 * tr.s, tr.z],
        rot: [0, 0, tr.lean],
        scale: [1.12 * tr.s, 0.94 * tr.s, 1.06 * tr.s],
      });
      buckets[crownB].push({
        pos: [tr.x + 0.44 * tr.s, tr.y + 1.62 * tr.s, tr.z + 0.22 * tr.s],
        rot: [0, 0, tr.lean],
        scale: [0.76 * tr.s, 0.64 * tr.s, 0.74 * tr.s],
      });
      buckets[crownC].push({
        pos: [tr.x - 0.4 * tr.s, tr.y + 1.68 * tr.s, tr.z - 0.18 * tr.s],
        rot: [0, 0, tr.lean],
        scale: [0.8 * tr.s, 0.66 * tr.s, 0.76 * tr.s],
      });
    }
    return {
      trunkItems: trunks,
      branchItems: branches,
      rootItems: roots,
      canopyBuckets: buckets,
    };
  }, []);

  const { stemItems, petalItems, centerItems } = useMemo(() => {
    const rng = seededRng(624);
    const petalPalette = ['#f4c958', '#f7efe0', '#de7684', '#b88ec6', '#ec9563'];
    const spots = [
      [-8.8, 4.4, 9],
      [-7.6, 3.6, 8],
      [-6.5, 2.9, 7],
      [-5.9, 2.1, 7],
      [-3.5, 2.0, 6],
      [-2.9, 3.6, 7],
      [-0.8, 3.4, 7],
      [0.2, 1.5, 6],
      [2.6, 1.4, 7],
      [4.9, 1.5, 6],
      [7.4, 1.3, 6],
      [9.8, 1.5, 6],
      [13.4, 1.4, 6],
      [15.4, 2.3, 6],
      [18.5, 2.2, 6],
      [20.4, 1.4, 6],
      [23.8, 1.5, 6],
      [25.2, 2.8, 6],
      [29.8, 2.5, 6],
    ];
    const stems = [];
    const petals = [];
    const centers = [];
    for (const [cx, cz, count] of spots) {
      for (let i = 0; i < count; i++) {
        const fx = cx + (rng() - 0.5) * 1.15;
        const fz = cz + (rng() - 0.5) * 0.85;
        const fy = valleyHeight(fx, fz);
        const h = 0.18 + rng() * 0.16;
        const color = petalPalette[Math.floor(rng() * petalPalette.length)];
        const rotY = rng() * Math.PI * 2;
        stems.push({ pos: [fx, fy + h / 2, fz], rot: [0, rotY, 0], scale: [1, h, 1] });
        centers.push({ pos: [fx, fy + h + 0.03, fz], scale: [1, 1, 1] });
        for (let p = 0; p < 5; p++) {
          const pa = rotY + (p * Math.PI * 2) / 5;
          petals.push({
            pos: [fx + Math.cos(pa) * 0.036, fy + h + 0.02, fz + Math.sin(pa) * 0.036],
            scale: [1, 0.45, 0.85],
            color,
          });
        }
      }
    }
    return { stemItems: stems, petalItems: petals, centerItems: centers };
  }, []);

  const clouds = useMemo(
    () => [
      { x: -12, y: 10.2, z: -26, s: 1.35 },
      { x: -1.8, y: 11.4, z: -31, s: 1.7 },
      { x: 10.5, y: 10.4, z: -24, s: 1.25 },
      { x: 21.5, y: 11.2, z: -28, s: 1.6 },
      { x: 32.0, y: 10.1, z: -25, s: 1.35 },
    ],
    [],
  );

  const motes = useMemo(() => {
    const rng = seededRng(733);
    return Array.from({ length: 28 }, () => ({
      x: -7 + rng() * 38,
      y: 0.8 + rng() * 2.8,
      z: -2 + rng() * 6,
      phase: rng() * Math.PI * 2,
      scale: 0.09 + rng() * 0.08,
    }));
  }, []);

  useFrame(({ clock }) => {
    if (reduced) return;
    const t = clock.elapsedTime;
    if (flowerGroup.current) {
      flowerGroup.current.rotation.z = Math.sin(t * 1.45) * 0.015;
    }
    if (cloudsGroup.current) {
      cloudsGroup.current.position.x = Math.sin(t * 0.05) * 2.2;
    }
    if (birdsGroup.current) {
      birdsGroup.current.position.x = -9.0 + Math.sin(t * 0.16) * 1.8;
      birdsGroup.current.position.y = 5.15 + Math.cos(t * 0.45) * 0.22;
    }
    if (motesGroup.current) {
      motesGroup.current.children.forEach((sprite, idx) => {
        const m = motes[idx];
        sprite.position.y = m.y + Math.sin(t * 0.9 + m.phase) * 0.18;
        sprite.position.x = m.x + Math.cos(t * 0.65 + m.phase) * 0.14;
      });
    }
  });

  return (
    <group>
      <InstancedBatch geometry={trunkGeo} material={barkMat} items={trunkItems} />
      <InstancedBatch geometry={branchGeo} material={barkMat} items={branchItems} />
      <InstancedBatch geometry={rootGeo} material={barkMat} items={rootItems} />
      {canopyBuckets.map((items, idx) => (
        <InstancedBatch key={idx} geometry={canopyGeos[idx]} material={canopyMat} items={items} />
      ))}

      <group ref={flowerGroup}>
        <InstancedBatch
          geometry={stemGeo}
          material={stemMat}
          items={stemItems}
          castShadow={false}
        />
        <InstancedBatch
          geometry={petalGeo}
          material={petalMat}
          items={petalItems}
          castShadow={false}
        />
        <InstancedBatch
          geometry={centerGeo}
          material={centerMat}
          items={centerItems}
          castShadow={false}
        />
      </group>

      <group ref={cloudsGroup}>
        {clouds.map((c, i) => (
          <group key={i} position={[c.x, c.y, c.z]} scale={c.s}>
            {[
              [0, 0, 0, 1.1],
              [-1.05, -0.18, 0.1, 0.8],
              [1.1, -0.15, -0.1, 0.85],
              [0.35, 0.35, 0.15, 0.72],
            ].map(([px, py, pz, r], k) => (
              <mesh key={k} position={[px, py, pz]} scale={[1.3, 0.78, 0.9]}>
                <sphereGeometry args={[r, 12, 10]} />
                <meshStandardMaterial color="#fff6e6" roughness={0.95} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      <group ref={birdsGroup} position={[-9.0, 5.15, -9.2]}>
        {[
          [0, 0, 0],
          [1.2, 0.35, -0.7],
          [2.1, -0.15, -1.3],
        ].map(([bx, by, bz], i) => (
          <group key={i} position={[bx, by, bz]}>
            <mesh position={[-0.14, 0, 0]} rotation={[0, 0, 0.32]}>
              <boxGeometry args={[0.28, 0.022, 0.075]} />
              <meshStandardMaterial color="#556560" roughness={0.85} />
            </mesh>
            <mesh position={[0.14, 0, 0]} rotation={[0, 0, -0.32]}>
              <boxGeometry args={[0.28, 0.022, 0.075]} />
              <meshStandardMaterial color="#556560" roughness={0.85} />
            </mesh>
          </group>
        ))}
      </group>

      <group ref={motesGroup}>
        {motes.map((m, i) => (
          <sprite key={i} position={[m.x, m.y, m.z]} scale={[m.scale, m.scale, 1]}>
            <spriteMaterial
              map={textures.glowSprite}
              transparent
              opacity={0.55}
              depthWrite={false}
            />
          </sprite>
        ))}
      </group>
    </group>
  );
}
