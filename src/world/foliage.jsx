import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferAttribute, Color, SphereGeometry } from 'three';
import { streamCenterX, valleyHeight } from './valleyMath';
import { seededRng } from './textures';

function buildOrganicCanopyGeometry(seed = 17, baseHex = '#6c9652') {
  // SphereGeometry shares smooth UV seams cleanly so normals stay plush and painterly
  const geo = new SphereGeometry(0.76, 18, 14);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const base = new Color(baseHex);
  const sun = new Color('#a6ce6d');
  const shadow = new Color('#3b5f3c');
  const tmp = new Color();

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const bump =
      1 +
      0.13 * Math.sin(vx * 4.2 + seed) * Math.cos(vz * 4.1 - seed) +
      0.08 * Math.sin(vy * 5.2 + vx * 2.0);
    pos.setXYZ(i, vx * bump, vy * bump * 0.9, vz * bump);

    const up = Math.max(0, Math.min(1, (vy + 0.65) / 1.3));
    tmp
      .copy(shadow)
      .lerp(base, up)
      .lerp(sun, Math.pow(up, 2.2) * 0.55);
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

  const canopyGeos = useMemo(
    () => [
      buildOrganicCanopyGeometry(11, '#5e8b4e'),
      buildOrganicCanopyGeometry(23, '#729e54'),
      buildOrganicCanopyGeometry(37, '#4f7c4c'),
    ],
    [],
  );

  useEffect(() => () => canopyGeos.forEach((g) => g.dispose()), [canopyGeos]);

  const trees = useMemo(() => {
    const rng = seededRng(512);
    const list = [];
    const heroSpots = [
      [-8.9, 1.2, 1.18],
      [-7.4, -2.8, 1.05],
      [-4.6, -4.4, 0.95],
      [3.9, -1.8, 1.1],
      [8.6, -1.2, 1.14],
      [13.9, -1.5, 1.08],
      [19.5, -1.4, 1.05],
      [24.6, -1.6, 1.08],
      [31.8, -0.6, 1.18],
      [31.2, 2.2, 1.02],
    ];
    for (const [x, z, s] of heroSpots) {
      list.push({
        x,
        y: valleyHeight(x, z),
        z,
        s,
        variant: Math.floor(rng() * 3),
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
        variant: i % 3,
        lean: (rng() - 0.5) * 0.1,
      });
    }
    return list;
  }, []);

  const wildflowerClusters = useMemo(() => {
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
    const items = [];
    for (const [cx, cz, count] of spots) {
      for (let i = 0; i < count; i++) {
        const fx = cx + (rng() - 0.5) * 1.15;
        const fz = cz + (rng() - 0.5) * 0.85;
        const fy = valleyHeight(fx, fz);
        items.push({
          x: fx,
          y: fy,
          z: fz,
          h: 0.18 + rng() * 0.16,
          color: petalPalette[Math.floor(rng() * petalPalette.length)],
          rotY: rng() * Math.PI * 2,
        });
      }
    }
    return items;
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
      birdsGroup.current.position.x = -5.5 + Math.sin(t * 0.16) * 2.8;
      birdsGroup.current.position.y = 6.8 + Math.cos(t * 0.45) * 0.25;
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
      {trees.map((tr, i) => (
        <group key={i} position={[tr.x, tr.y, tr.z]} rotation={[0, 0, tr.lean]} scale={tr.s}>
          <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.12, 0.22, 1.45, 9]} />
            <meshStandardMaterial color="#7d5639" map={textures.wood.map} roughness={0.9} />
          </mesh>
          <mesh position={[0.16, 1.18, 0.05]} rotation={[0, 0, -0.45]} castShadow>
            <cylinderGeometry args={[0.05, 0.09, 0.65, 7]} />
            <meshStandardMaterial color="#7d5639" roughness={0.9} />
          </mesh>
          <mesh
            geometry={canopyGeos[tr.variant]}
            position={[0, 1.88, 0]}
            scale={[1.08, 1.02, 1.04]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial vertexColors roughness={0.88} />
          </mesh>
          <mesh
            geometry={canopyGeos[(tr.variant + 1) % 3]}
            position={[0.42, 1.62, 0.22]}
            scale={[0.72, 0.68, 0.72]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial vertexColors roughness={0.88} />
          </mesh>
          <mesh
            geometry={canopyGeos[(tr.variant + 2) % 3]}
            position={[-0.38, 1.68, -0.18]}
            scale={[0.76, 0.7, 0.74]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial vertexColors roughness={0.88} />
          </mesh>
        </group>
      ))}

      <group ref={flowerGroup}>
        {wildflowerClusters.map((fl, i) => (
          <group key={i} position={[fl.x, fl.y, fl.z]} rotation={[0, fl.rotY, 0]}>
            <mesh position={[0, fl.h / 2, 0]}>
              <cylinderGeometry args={[0.012, 0.016, fl.h, 5]} />
              <meshStandardMaterial color="#58844c" roughness={0.9} />
            </mesh>
            <mesh position={[0.03, fl.h * 0.55, 0]} rotation={[0, 0, -0.6]}>
              <sphereGeometry args={[0.042, 6, 5]} />
              <meshStandardMaterial color="#679654" roughness={0.88} />
            </mesh>
            {/* 5-petal blossom crown */}
            {[0, 1, 2, 3, 4].map((p) => {
              const pa = (p * Math.PI * 2) / 5;
              return (
                <mesh
                  key={p}
                  position={[Math.cos(pa) * 0.036, fl.h + 0.02, Math.sin(pa) * 0.036]}
                  scale={[1, 0.45, 0.85]}
                >
                  <sphereGeometry args={[0.028, 7, 5]} />
                  <meshStandardMaterial color={fl.color} roughness={0.74} />
                </mesh>
              );
            })}
            <mesh position={[0, fl.h + 0.03, 0]}>
              <sphereGeometry args={[0.022, 6, 5]} />
              <meshStandardMaterial color="#f2b83e" roughness={0.65} />
            </mesh>
          </group>
        ))}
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

      <group ref={birdsGroup} position={[-5.5, 6.8, -6.5]}>
        {[
          [0, 0, 0],
          [1.2, 0.35, -0.7],
          [2.1, -0.15, -1.3],
        ].map(([bx, by, bz], i) => (
          <group key={i} position={[bx, by, bz]}>
            <mesh position={[-0.14, 0, 0]} rotation={[0, 0, 0.36]}>
              <boxGeometry args={[0.32, 0.025, 0.09]} />
              <meshStandardMaterial color="#3c4b47" roughness={0.8} />
            </mesh>
            <mesh position={[0.14, 0, 0]} rotation={[0, 0, -0.36]}>
              <boxGeometry args={[0.32, 0.025, 0.09]} />
              <meshStandardMaterial color="#3c4b47" roughness={0.8} />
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
