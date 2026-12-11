import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CatmullRomCurve3, ExtrudeGeometry, Shape, TubeGeometry, Vector3 } from 'three';
import { valleyHeight } from './valleyMath';
import { seededRng } from './textures';

function buildGableTriangle(width, pitch, depth) {
  const halfW = width / 2;
  const rise = halfW * Math.tan(pitch);
  const s = new Shape();
  s.moveTo(-halfW, 0);
  s.lineTo(halfW, 0);
  s.lineTo(0, rise);
  s.closePath();
  const geo = new ExtrudeGeometry(s, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

function buildBarrelShell(radius, heightScale, depth) {
  const outer = new Shape();
  outer.absarc(0, 0, radius, 0, Math.PI, false);
  outer.absarc(0, 0, radius - 0.1, Math.PI, 0, true);
  outer.closePath();
  const geo = new ExtrudeGeometry(outer, { depth, bevelEnabled: false, curveSegments: 22 });
  geo.translate(0, 0, -depth / 2);
  geo.scale(1, heightScale, 1);
  geo.computeVertexNormals();
  return geo;
}

function buildBarrelArchFill(radius, heightScale, depth) {
  const s = new Shape();
  s.absarc(0, 0, radius - 0.06, 0, Math.PI, false);
  s.closePath();
  const geo = new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 20 });
  geo.translate(0, 0, -depth / 2);
  geo.scale(1, heightScale, 1);
  geo.computeVertexNormals();
  return geo;
}

export function BarrelRoof({ width, depth, pitch = 0.48, color = '#be623e', textures }) {
  const halfW = width / 2;
  const slopeLen = halfW / Math.cos(pitch);
  const rise = halfW * Math.tan(pitch);
  const tileCols = Math.max(6, Math.round(width * 3.4));
  const ridgeCount = Math.max(4, Math.round(depth * 2.8));

  return (
    <group>
      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[side * (halfW * 0.5), rise * 0.5, 0]}
          rotation={[0, 0, -side * pitch]}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[slopeLen + 0.14, 0.12, depth]} />
            <meshStandardMaterial
              color={color}
              map={textures.terracotta.map}
              bumpMap={textures.terracotta.bumpMap}
              bumpScale={0.05}
              roughness={0.82}
            />
          </mesh>
          {Array.from({ length: Math.floor(tileCols / 2) }, (_, i) => {
            const offset =
              -slopeLen * 0.44 +
              (i / Math.max(1, Math.floor(tileCols / 2) - 1)) * (slopeLen * 0.88);
            return (
              <mesh key={i} position={[offset, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.075, 0.075, depth + 0.04, 8]} />
                <meshStandardMaterial color={i % 2 === 0 ? color : '#cb744c'} roughness={0.8} />
              </mesh>
            );
          })}
        </group>
      ))}
      {/* Terracotta ridge cap */}
      {Array.from({ length: ridgeCount }, (_, i) => {
        const z = -depth * 0.46 + (i / Math.max(1, ridgeCount - 1)) * (depth * 0.92);
        return (
          <mesh key={i} position={[0, rise + 0.09, z]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.12, depth / ridgeCount + 0.06, 10]} />
            <meshStandardMaterial color="#c9724a" roughness={0.78} />
          </mesh>
        );
      })}
    </group>
  );
}

export function Lantern({ position, textures, light = false }) {
  return (
    <group position={position}>
      {/* Iron bracket & chain */}
      <mesh position={[0, 0.16, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.018, 0.24, 6]} />
        <meshStandardMaterial color="#3c3732" metalness={0.5} roughness={0.55} />
      </mesh>
      {/* Lantern cap */}
      <mesh position={[0, 0.03, 0]} castShadow>
        <coneGeometry args={[0.16, 0.12, 6]} />
        <meshStandardMaterial color="#443c35" metalness={0.45} roughness={0.5} />
      </mesh>
      {/* Warm glowing lantern glass */}
      <mesh position={[0, -0.11, 0]}>
        <cylinderGeometry args={[0.1, 0.085, 0.22, 6]} />
        <meshStandardMaterial
          color="#ffe09e"
          emissive="#ffaa3b"
          emissiveIntensity={1.7}
          roughness={0.25}
        />
      </mesh>
      {/* Base */}
      <mesh position={[0, -0.23, 0]}>
        <cylinderGeometry args={[0.11, 0.07, 0.05, 6]} />
        <meshStandardMaterial color="#3c3732" metalness={0.45} roughness={0.55} />
      </mesh>
      {/* Soft glow halo */}
      <sprite position={[0, -0.11, 0]} scale={[0.72, 0.72, 1]}>
        <spriteMaterial map={textures.glowSprite} transparent opacity={0.52} depthWrite={false} />
      </sprite>
      {light && (
        <pointLight
          position={[0, -0.12, 0.12]}
          color="#ffb85c"
          intensity={1.8}
          distance={4.5}
          decay={2}
        />
      )}
    </group>
  );
}

export function FlowerWindowBox({ position, textures }) {
  const colors = ['#f2c252', '#e86f7a', '#f7e6cf', '#bc7bb6', '#e88b5a'];
  return (
    <group position={position}>
      {/* Timber frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.88, 0.94, 0.12]} />
        <meshStandardMaterial color="#875a38" map={textures.wood.map} roughness={0.85} />
      </mesh>
      {/* Warm glowing interior glass */}
      <mesh position={[0, 0, 0.04]}>
        <boxGeometry args={[0.7, 0.76, 0.06]} />
        <meshStandardMaterial
          color="#ffd794"
          emissive="#ffad45"
          emissiveIntensity={0.85}
          roughness={0.3}
        />
      </mesh>
      {/* Window mullions */}
      <mesh position={[0, 0, 0.08]}>
        <boxGeometry args={[0.05, 0.78, 0.04]} />
        <meshStandardMaterial color="#f5e6cb" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0, 0.08]}>
        <boxGeometry args={[0.72, 0.05, 0.04]} />
        <meshStandardMaterial color="#f5e6cb" roughness={0.75} />
      </mesh>
      {/* Sage green louvered shutters */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.56, 0, 0.04]} castShadow>
          <boxGeometry args={[0.24, 0.92, 0.06]} />
          <meshStandardMaterial color="#5d7f68" roughness={0.82} />
        </mesh>
      ))}
      {/* Terracotta planter box */}
      <mesh position={[0, -0.5, 0.14]} castShadow receiveShadow>
        <boxGeometry args={[0.96, 0.22, 0.26]} />
        <meshStandardMaterial color="#b46042" roughness={0.84} />
      </mesh>
      {/* Lush foliage & blossoms */}
      {[-0.32, -0.16, 0, 0.16, 0.32].map((fx, i) => (
        <group key={i} position={[fx, -0.34, 0.16]}>
          <mesh castShadow>
            <sphereGeometry args={[0.105, 10, 8]} />
            <meshStandardMaterial color={i % 2 ? '#59844e' : '#6c9655'} roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.085, 0.045]} castShadow>
            <sphereGeometry args={[0.048, 8, 6]} />
            <meshStandardMaterial color={colors[i]} roughness={0.75} />
          </mesh>
          <mesh position={[0.04, 0.06, 0.075]}>
            <sphereGeometry args={[0.032, 7, 5]} />
            <meshStandardMaterial color={colors[(i + 2) % 5]} roughness={0.75} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function WelcomeGate({ textures, onPick }) {
  const gx = -4.75;
  const gz = 1.55;
  const gy = valleyHeight(gx, gz);

  // Organic wisteria / bougainvillea vines wrapping pillars & arch
  const { leftVineGeo, rightVineGeo, blossoms } = useMemo(() => {
    const rng = seededRng(412);
    const makeVine = (side) => {
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const y = 0.35 + t * 2.45;
        const angle = t * Math.PI * 3.2 * side;
        const px = side * 1.28 + Math.sin(angle) * 0.22;
        const pz = Math.cos(angle) * 0.22;
        pts.push(new Vector3(px, y, pz));
      }
      return new TubeGeometry(new CatmullRomCurve3(pts), 28, 0.032, 6, false);
    };

    const flowers = [];
    const pinks = ['#d75f85', '#e4839f', '#c74d74', '#eb9cb3'];
    const greens = ['#55814b', '#6c9855', '#4c7544'];
    // Pillar vines
    for (const side of [-1, 1]) {
      for (let i = 0; i < 28; i++) {
        const t = i / 28;
        const a = t * Math.PI * 3.2 * side;
        const px = side * 1.28 + Math.sin(a) * 0.21 + (rng() - 0.5) * 0.05;
        const py = 0.45 + t * 2.35;
        const pz = Math.cos(a) * 0.21 + (rng() - 0.5) * 0.05;
        flowers.push({
          pos: [px, py, pz],
          scale: 0.028 + rng() * 0.02,
          color: i % 3 === 0 ? pinks[i % pinks.length] : greens[i % greens.length],
        });
      }
    }
    // Airy roof cascade clusters
    for (let i = 0; i < 48; i++) {
      const rx = -1.6 + (i / 47) * 3.2;
      const ry = 2.84 + (1 - Math.abs(rx) / 1.8) * 0.48 + (rng() - 0.5) * 0.08;
      const rz = (rng() - 0.5) * 0.72;
      flowers.push({
        pos: [rx, ry, rz],
        scale: 0.032 + rng() * 0.022,
        color: i % 2 === 0 ? pinks[i % pinks.length] : greens[i % greens.length],
      });
    }
    return { leftVineGeo: makeVine(-1), rightVineGeo: makeVine(1), blossoms: flowers };
  }, []);

  useEffect(() => {
    return () => {
      leftVineGeo.dispose();
      rightVineGeo.dispose();
    };
  }, [leftVineGeo, rightVineGeo]);

  // Split-rail wooden fence extending left from the gate along the foreground bank
  const fencePosts = useMemo(() => {
    const coords = [
      [-6.35, 1.55],
      [-7.45, 1.85],
      [-8.55, 2.25],
      [-9.65, 2.75],
      [-10.75, 3.3],
    ];
    return coords.map(([fx, fz]) => ({ x: fx, y: valleyHeight(fx, fz), z: fz }));
  }, []);

  return (
    <group>
      <group
        position={[gx, gy, gz]}
        rotation={[0, 0.24, 0]}
        onClick={(e) => {
          if (onPick) {
            e.stopPropagation();
            onPick('gate');
          }
        }}
      >
        {/* Stone masonry pillar plinths + wooden timber posts */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 1.28, 0, 0]}>
            {/* Stepped river-stone base */}
            <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.32, 0.38, 0.68, 8]} />
              <meshStandardMaterial
                color="#9e9682"
                map={textures.rock.map}
                bumpMap={textures.rock.bumpMap}
                bumpScale={0.08}
                roughness={0.9}
              />
            </mesh>
            {/* Rounded stone blocks around base */}
            {[0, 1, 2, 3].map((k) => {
              const ka = (k * Math.PI) / 2 + 0.4;
              return (
                <mesh
                  key={k}
                  position={[Math.cos(ka) * 0.22, 0.22 + (k % 2) * 0.18, Math.sin(ka) * 0.22]}
                  castShadow
                >
                  <dodecahedronGeometry args={[0.17, 1]} />
                  <meshStandardMaterial color={k % 2 ? '#aca48e' : '#8d8774'} roughness={0.9} />
                </mesh>
              );
            })}
            {/* Main timber post */}
            <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.28, 2.35, 0.28]} />
              <meshStandardMaterial
                color="#986741"
                map={textures.wood.map}
                bumpMap={textures.wood.bumpMap}
                bumpScale={0.04}
                roughness={0.82}
              />
            </mesh>
            {/* Diagonal knee brace */}
            <mesh position={[-side * 0.34, 2.35, 0]} rotation={[0, 0, -side * 0.72]} castShadow>
              <boxGeometry args={[0.14, 0.72, 0.16]} />
              <meshStandardMaterial color="#875a37" map={textures.wood.map} roughness={0.84} />
            </mesh>
            {/* Lantern arm + warm glowing lantern */}
            <mesh position={[side * 0.32, 2.48, 0.04]} castShadow>
              <boxGeometry args={[0.48, 0.1, 0.1]} />
              <meshStandardMaterial color="#7b5031" map={textures.wood.map} roughness={0.85} />
            </mesh>
            <Lantern position={[side * 0.5, 2.26, 0.04]} textures={textures} light={side === 1} />
          </group>
        ))}

        {/* Horizontal lintel beam */}
        <mesh position={[0, 2.66, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.24, 0.34]} />
          <meshStandardMaterial
            color="#8e5e39"
            map={textures.wood.map}
            bumpMap={textures.wood.bumpMap}
            bumpScale={0.04}
            roughness={0.82}
          />
        </mesh>

        {/* Terracotta barrel-tile gate roof */}
        <group position={[0, 2.75, 0]}>
          <BarrelRoof width={3.65} depth={1.15} pitch={0.42} color="#bd603c" textures={textures} />
        </group>

        {/* Hanging chains + carved oak My Little Developer Town Welcome Gate signboard */}
        {[-0.64, 0.64].map((cx) => (
          <mesh key={cx} position={[cx, 2.5, 0.04]}>
            <cylinderGeometry args={[0.018, 0.018, 0.24, 6]} />
            <meshStandardMaterial color="#3c3732" metalness={0.6} roughness={0.45} />
          </mesh>
        ))}
        <mesh position={[0, 2.18, 0.04]} castShadow>
          <boxGeometry args={[1.88, 0.56, 0.1]} />
          <meshStandardMaterial color="#7f5433" map={textures.wood.map} roughness={0.84} />
        </mesh>
        <mesh position={[0, 2.18, 0.095]}>
          <planeGeometry args={[1.78, 0.48]} />
          <meshStandardMaterial map={textures.welcomeSign} roughness={0.72} />
        </mesh>

        {/* Climbing vines & blossoms */}
        <mesh geometry={leftVineGeo}>
          <meshStandardMaterial color="#4e703f" roughness={0.9} />
        </mesh>
        <mesh geometry={rightVineGeo}>
          <meshStandardMaterial color="#4e703f" roughness={0.9} />
        </mesh>
        {blossoms.map((b, idx) => (
          <mesh key={idx} position={b.pos} castShadow>
            <sphereGeometry args={[b.scale, 8, 6]} />
            <meshStandardMaterial color={b.color} roughness={0.82} />
          </mesh>
        ))}
      </group>

      {/* Rustic split-rail wooden fence leading into the left meadow */}
      <group>
        {fencePosts.map((p, idx) => (
          <group key={idx}>
            <mesh position={[p.x, p.y + 0.42, p.z]} castShadow receiveShadow>
              <cylinderGeometry args={[0.07, 0.085, 0.92, 7]} />
              <meshStandardMaterial color="#8f633e" map={textures.wood.map} roughness={0.88} />
            </mesh>
            {idx < fencePosts.length - 1 &&
              (() => {
                const next = fencePosts[idx + 1];
                const dx = next.x - p.x;
                const dy = next.y - p.y;
                const dz = next.z - p.z;
                const len = Math.hypot(dx, dy, dz);
                const yaw = Math.atan2(dx, dz);
                const pitch = Math.asin(dy / len);
                return [0.34, 0.64].map((ry) => (
                  <mesh
                    key={ry}
                    position={[(p.x + next.x) / 2, (p.y + next.y) / 2 + ry, (p.z + next.z) / 2]}
                    rotation={[pitch, yaw, 0]}
                    castShadow
                  >
                    <boxGeometry args={[0.07, 0.09, len]} />
                    <meshStandardMaterial
                      color="#9e7149"
                      map={textures.wood.map}
                      roughness={0.88}
                    />
                  </mesh>
                ));
              })()}
          </group>
        ))}
      </group>
      {/* Valley milepost sign at the gate entrance */}
      <group position={[-6.05, valleyHeight(-6.05, 1.98), 1.98]} rotation={[0, 0.32, 0]}>
        <mesh position={[0, 0.68, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.09, 1.42, 8]} />
          <meshStandardMaterial color="#784f30" map={textures.wood.map} roughness={0.86} />
        </mesh>
        <mesh position={[0, 1.24, 0.04]} castShadow>
          <boxGeometry args={[1.05, 0.42, 0.07]} />
          <meshStandardMaterial color="#784f30" map={textures.wood.map} roughness={0.84} />
        </mesh>
        <mesh position={[0, 1.24, 0.08]}>
          <planeGeometry args={[0.98, 0.36]} />
          <meshStandardMaterial map={textures.milepostSign} roughness={0.72} />
        </mesh>
      </group>
    </group>
  );
}

export function RohitHome({ textures, reduced = false, onPick }) {
  const x = 1.35;
  const z = -0.95;
  const y = valleyHeight(x, z);
  const smokeRef = useRef();
  const gableGeo = useMemo(() => buildGableTriangle(3.1, 0.48, 2.5), []);
  useEffect(() => () => gableGeo.dispose(), [gableGeo]);

  useFrame(({ clock }) => {
    if (reduced || !smokeRef.current) return;
    const t = clock.elapsedTime;
    smokeRef.current.children.forEach((puff, idx) => {
      const phase = (t * 0.35 + idx * 0.33) % 1;
      puff.position.y = phase * 1.1;
      puff.position.x = Math.sin(phase * 4 + idx) * 0.12;
      const s = 0.75 + phase * 1.1;
      puff.scale.setScalar(s);
    });
  });

  return (
    <group
      position={[x, y, z]}
      rotation={[0, -0.08, 0]}
      onClick={(e) => {
        if (onPick) {
          e.stopPropagation();
          onPick('home');
        }
      }}
    >
      {/* Stone plinth foundation */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.35, 0.42, 2.75]} />
        <meshStandardMaterial color="#a69e8a" map={textures.rock.map} roughness={0.9} />
      </mesh>
      {/* Warm cream stucco walls */}
      <mesh position={[0, 1.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.1, 1.85, 2.5]} />
        <meshStandardMaterial
          color="#efe0c2"
          map={textures.stucco.map}
          bumpMap={textures.stucco.bumpMap}
          bumpScale={0.07}
          roughness={0.88}
        />
      </mesh>
      {/* Handcrafted cedar corner posts & horizontal beam */}
      {[-1.51, 1.51].map((cx) =>
        [-1.21, 1.21].map((cz) => (
          <mesh key={`${cx}-${cz}`} position={[cx, 1.28, cz]} castShadow>
            <boxGeometry args={[0.14, 1.86, 0.14]} />
            <meshStandardMaterial color="#875a38" map={textures.wood.map} roughness={0.85} />
          </mesh>
        )),
      )}
      <mesh position={[0, 2.16, 1.22]} castShadow>
        <boxGeometry args={[3.16, 0.13, 0.14]} />
        <meshStandardMaterial color="#7d5232" map={textures.wood.map} roughness={0.85} />
      </mesh>
      {/* Seamless triangular gable matching roof pitch */}
      <mesh geometry={gableGeo} position={[0, 2.18, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#efe0c2" map={textures.stucco.map} roughness={0.88} />
      </mesh>

      {/* Terracotta barrel-tile cottage roof */}
      <group position={[0, 2.18, 0]}>
        <BarrelRoof width={3.65} depth={3.05} pitch={0.48} color="#ba5d3b" textures={textures} />
      </group>

      {/* Raised sandstone front veranda terrace grounding study & entry */}
      <mesh position={[0, 0.09, 1.82]} castShadow receiveShadow>
        <boxGeometry args={[3.45, 0.18, 1.25]} />
        <meshStandardMaterial color="#b4a98f" map={textures.rock.map} roughness={0.88} />
      </mesh>
      {/* Terracotta-roofed front veranda canopy + cedar posts */}
      <group position={[-0.78, 1.88, 1.72]} rotation={[0.26, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.82, 0.08, 1.15]} />
          <meshStandardMaterial
            color="#ba5d3b"
            map={textures.terracotta.map}
            bumpMap={textures.terracotta.bumpMap}
            bumpScale={0.04}
            roughness={0.82}
          />
        </mesh>
      </group>
      {[-1.56, 0.02].map((vx) => (
        <group key={vx} position={[vx, 0.18, 2.24]}>
          <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.22, 0.24, 0.22]} />
            <meshStandardMaterial color="#9e9580" map={textures.rock.map} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.92, 0]} castShadow>
            <boxGeometry args={[0.12, 1.56, 0.12]} />
            <meshStandardMaterial color="#875a38" map={textures.wood.map} roughness={0.84} />
          </mesh>
        </group>
      ))}

      {/* Brick chimney + terracotta chimney pot + gentle drifting smoke puffs */}
      <mesh position={[0.92, 2.95, -0.45]} castShadow>
        <boxGeometry args={[0.45, 1.25, 0.45]} />
        <meshStandardMaterial color="#a65b41" roughness={0.88} />
      </mesh>
      <mesh position={[0.92, 3.6, -0.45]} castShadow>
        <boxGeometry args={[0.56, 0.12, 0.56]} />
        <meshStandardMaterial color="#c4b89f" roughness={0.85} />
      </mesh>
      <mesh position={[0.92, 3.76, -0.45]} castShadow>
        <cylinderGeometry args={[0.13, 0.16, 0.22, 10]} />
        <meshStandardMaterial color="#b45a3c" roughness={0.82} />
      </mesh>
      {!reduced && (
        <group ref={smokeRef} position={[0.92, 3.96, -0.45]}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0, i * 0.3, 0]}>
              <sphereGeometry args={[0.13, 10, 8]} />
              <meshStandardMaterial color="#fbf6ec" transparent opacity={0.42} roughness={0.95} />
            </mesh>
          ))}
        </group>
      )}

      {/* Cedar nameplate beside olive-sage front door */}
      <mesh position={[-0.02, 1.48, 1.28]} castShadow>
        <boxGeometry args={[0.78, 0.3, 0.05]} />
        <meshStandardMaterial color="#754c2e" map={textures.wood.map} roughness={0.84} />
      </mesh>
      <mesh position={[-0.02, 1.48, 1.31]}>
        <planeGeometry args={[0.72, 0.26]} />
        <meshStandardMaterial map={textures.houseSign} roughness={0.72} />
      </mesh>

      {/* Olive-sage front door + brass doorknob + stone threshold */}
      <group position={[-0.65, 1.0, 1.27]}>
        <mesh castShadow>
          <boxGeometry args={[0.88, 1.62, 0.12]} />
          <meshStandardMaterial color="#7d5333" map={textures.wood.map} roughness={0.84} />
        </mesh>
        <mesh position={[0, -0.02, 0.05]}>
          <boxGeometry args={[0.68, 1.44, 0.06]} />
          <meshStandardMaterial color="#677f5f" roughness={0.8} />
        </mesh>
        <mesh position={[0.22, -0.04, 0.1]}>
          <sphereGeometry args={[0.05, 10, 8]} />
          <meshStandardMaterial color="#e2b45e" metalness={0.75} roughness={0.28} />
        </mesh>
      </group>

      {/* Porch lantern */}
      <Lantern position={[-1.24, 1.62, 1.42]} textures={textures} />

      {/* Warm shuttered window + flower box */}
      <FlowerWindowBox position={[0.72, 1.32, 1.27]} textures={textures} />

      {/* Grounded veranda study desk with laptop, coffee mug & stacked books */}
      <group position={[-1.08, 0.18, 1.88]}>
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.18, 0.1, 0.62]} />
          <meshStandardMaterial color="#96653f" map={textures.wood.map} roughness={0.82} />
        </mesh>
        {[-0.46, 0.46].map((lx) =>
          [-0.22, 0.22].map((lz) => (
            <mesh key={`${lx}-${lz}`} position={[lx, 0.36, lz]} castShadow>
              <boxGeometry args={[0.08, 0.72, 0.08]} />
              <meshStandardMaterial color="#764d2f" roughness={0.85} />
            </mesh>
          )),
        )}
        {/* Open laptop */}
        <mesh position={[-0.14, 0.79, 0.04]} castShadow>
          <boxGeometry args={[0.46, 0.035, 0.32]} />
          <meshStandardMaterial color="#3c4644" roughness={0.45} />
        </mesh>
        <mesh position={[-0.14, 0.95, -0.1]} rotation={[-0.18, 0, 0]} castShadow>
          <boxGeometry args={[0.46, 0.32, 0.028]} />
          <meshStandardMaterial color="#3c4644" roughness={0.45} />
        </mesh>
        <mesh position={[-0.14, 0.95, -0.082]} rotation={[-0.18, 0, 0]}>
          <planeGeometry args={[0.4, 0.26]} />
          <meshStandardMaterial color="#a6dcd0" emissive="#6ab5a8" emissiveIntensity={0.45} />
        </mesh>
        {/* Warm ceramic chai mug */}
        <mesh position={[-0.44, 0.82, 0.12]} castShadow>
          <cylinderGeometry args={[0.042, 0.036, 0.09, 10]} />
          <meshStandardMaterial color="#f6e7cb" roughness={0.35} />
        </mesh>
        {/* Book stack */}
        {['#b6684b', '#557973', '#d4a656'].map((c, idx) => (
          <mesh
            key={idx}
            position={[0.32, 0.8 + idx * 0.065, 0.02]}
            rotation={[0, idx * 0.14, 0]}
            castShadow
          >
            <boxGeometry args={[0.24, 0.06, 0.28]} />
            <meshStandardMaterial color={c} roughness={0.8} />
          </mesh>
        ))}
      </group>

      {/* Terracotta potted hydrangeas seated on the veranda edge */}
      {[1.18, 1.54].map((px, i) => (
        <group key={i} position={[px, 0.18, 1.62]}>
          <mesh position={[0, 0.18, 0]} castShadow>
            <cylinderGeometry args={[0.17, 0.12, 0.36, 10]} />
            <meshStandardMaterial color="#ba6f4d" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.44, 0]} castShadow>
            <dodecahedronGeometry args={[0.24, 1]} />
            <meshStandardMaterial color={i === 0 ? '#5c8852' : '#739e59'} roughness={0.88} />
          </mesh>
          <mesh position={[0.04, 0.58, 0.08]} castShadow>
            <sphereGeometry args={[0.11, 8, 6]} />
            <meshStandardMaterial color={i === 0 ? '#b28dc8' : '#e698aa'} roughness={0.78} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function BuildersWorkshop({ textures, onPick }) {
  const x = 6.05;
  const z = -0.88;
  const y = valleyHeight(x, z);
  const barrelShellGeo = useMemo(() => buildBarrelShell(1.88, 0.62, 3.05), []);
  const barrelFillGeo = useMemo(() => buildBarrelArchFill(1.82, 0.6, 2.66), []);
  useEffect(() => {
    return () => {
      barrelShellGeo.dispose();
      barrelFillGeo.dispose();
    };
  }, [barrelShellGeo, barrelFillGeo]);

  return (
    <group
      position={[x, y, z]}
      rotation={[0, -0.18, 0]}
      onClick={(e) => {
        if (onPick) {
          e.stopPropagation();
          onPick('workshop');
        }
      }}
    >
      {/* Stone foundation */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.75, 0.42, 2.95]} />
        <meshStandardMaterial color="#9d9684" map={textures.rock.map} roughness={0.9} />
      </mesh>
      {/* Warm timber & ochre walls */}
      <mesh position={[0, 1.32, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.45, 1.92, 2.65]} />
        <meshStandardMaterial
          color="#dfbd8c"
          map={textures.wood.map}
          bumpMap={textures.wood.bumpMap}
          bumpScale={0.04}
          roughness={0.84}
        />
      </mesh>

      {/* Arched timber gable infill under the barrel-vault roof */}
      <mesh geometry={barrelFillGeo} position={[0, 2.24, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#d4ae7a" map={textures.wood.map} roughness={0.84} />
      </mesh>

      {/* Upright curved copper-patina barrel-vault roof */}
      <mesh geometry={barrelShellGeo} position={[0, 2.24, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#58877a" roughness={0.58} metalness={0.18} />
      </mesh>
      {/* Roof standing ribs */}
      {[-1.22, -0.4, 0.4, 1.22].map((rz) => (
        <mesh key={rz} position={[0, 2.24, rz]} scale={[1.88, 0.63 * 1.88, 1]}>
          <torusGeometry args={[1, 0.032, 6, 20, Math.PI]} />
          <meshStandardMaterial color="#446b60" roughness={0.52} metalness={0.25} />
        </mesh>
      ))}
      {/* Glowing brass rooftop cupola lantern */}
      <group position={[0.92, 3.04, -0.2]}>
        <mesh position={[0, 0.18, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.28, 0.28, 10]} />
          <meshStandardMaterial color="#58877a" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.44, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.28, 10]} />
          <meshStandardMaterial color="#ffe4a4" emissive="#ffb449" emissiveIntensity={1.5} />
        </mesh>
        <mesh position={[0, 0.68, 0]} castShadow>
          <coneGeometry args={[0.24, 0.24, 10]} />
          <meshStandardMaterial color="#ca9b52" metalness={0.55} roughness={0.4} />
        </mesh>
      </group>

      {/* Prominent interlocking brass clockwork cogs on front gable */}
      <group position={[-0.1, 2.54, 1.36]}>
        <mesh castShadow>
          <torusGeometry args={[0.32, 0.08, 8, 24]} />
          <meshStandardMaterial color="#d2a252" metalness={0.65} roughness={0.35} />
        </mesh>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4;
          return (
            <mesh
              key={i}
              position={[Math.sin(a) * 0.4, Math.cos(a) * 0.4, 0]}
              rotation={[0, 0, -a]}
            >
              <boxGeometry args={[0.13, 0.14, 0.1]} />
              <meshStandardMaterial color="#d2a252" metalness={0.65} roughness={0.35} />
            </mesh>
          );
        })}
      </group>
      <group position={[0.48, 2.38, 1.36]}>
        <mesh castShadow>
          <torusGeometry args={[0.18, 0.055, 8, 18]} />
          <meshStandardMaterial color="#c08a42" metalness={0.65} roughness={0.35} />
        </mesh>
        {Array.from({ length: 6 }, (_, i) => {
          const a = (i * Math.PI) / 3 + 0.26;
          return (
            <mesh
              key={i}
              position={[Math.sin(a) * 0.23, Math.cos(a) * 0.23, 0]}
              rotation={[0, 0, -a]}
            >
              <boxGeometry args={[0.09, 0.1, 0.08]} />
              <meshStandardMaterial color="#c08a42" metalness={0.65} roughness={0.35} />
            </mesh>
          );
        })}
      </group>
      {/* Copper workshop vent pipe */}
      <group position={[-1.08, 2.95, -0.35]}>
        <mesh position={[0, 0.28, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.14, 0.62, 10]} />
          <meshStandardMaterial color="#b36e42" metalness={0.55} roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.64, 0]} castShadow>
          <coneGeometry args={[0.2, 0.16, 10]} />
          <meshStandardMaterial color="#8f5432" metalness={0.55} roughness={0.45} />
        </mesh>
      </group>

      {/* Copper porch awning + suspended Workshop cedar shingle */}
      <mesh position={[-0.2, 1.98, 1.62]} rotation={[0.25, 0, 0]} castShadow>
        <boxGeometry args={[2.1, 0.08, 0.72]} />
        <meshStandardMaterial color="#58877a" roughness={0.6} metalness={0.2} />
      </mesh>
      <mesh position={[0.78, 1.98, 1.38]} castShadow>
        <boxGeometry args={[0.92, 0.34, 0.06]} />
        <meshStandardMaterial color="#754c2e" map={textures.wood.map} roughness={0.84} />
      </mesh>
      <mesh position={[0.78, 1.98, 1.42]}>
        <planeGeometry args={[0.84, 0.28]} />
        <meshStandardMaterial map={textures.workshopSign} roughness={0.72} />
      </mesh>

      {/* Slate-green workshop door */}
      <group position={[-0.55, 1.0, 1.35]}>
        <mesh castShadow>
          <boxGeometry args={[0.88, 1.65, 0.12]} />
          <meshStandardMaterial color="#734c2f" map={textures.wood.map} roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.02, 0.05]}>
          <boxGeometry args={[0.68, 1.46, 0.06]} />
          <meshStandardMaterial color="#4e6e6c" roughness={0.78} />
        </mesh>
      </group>

      <Lantern position={[1.42, 1.68, 1.45]} textures={textures} />
      <FlowerWindowBox position={[0.78, 1.32, 1.35]} textures={textures} />

      {/* Open inventor's workbench with angled NIRNAY architecture blueprint & brass loupe */}
      <group position={[-1.08, 0.02, 2.04]}>
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.48, 0.12, 0.78]} />
          <meshStandardMaterial color="#996842" map={textures.wood.map} roughness={0.82} />
        </mesh>
        {[-0.58, 0.58].map((lx) =>
          [-0.26, 0.26].map((lz) => (
            <mesh key={`${lx}-${lz}`} position={[lx, 0.36, lz]} castShadow>
              <boxGeometry args={[0.09, 0.72, 0.09]} />
              <meshStandardMaterial color="#734b2e" roughness={0.85} />
            </mesh>
          )),
        )}
        {/* Slanted oak drafting board displaying engineering systems schematic */}
        <group position={[-0.2, 0.96, 0.04]} rotation={[0.42, 0.06, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.84, 0.05, 0.56]} />
            <meshStandardMaterial color="#855836" map={textures.wood.map} roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.76, 0.48]} />
            <meshStandardMaterial map={textures.workshopBlueprint} roughness={0.75} />
          </mesh>
        </group>
        {/* Illuminated NIRNAY brass instrument console */}
        <group position={[0.46, 0.92, -0.06]}>
          <mesh castShadow>
            <boxGeometry args={[0.38, 0.28, 0.32]} />
            <meshStandardMaterial color="#3c605a" roughness={0.58} metalness={0.22} />
          </mesh>
          <mesh position={[0, 0.02, 0.165]}>
            <planeGeometry args={[0.28, 0.16]} />
            <meshStandardMaterial color="#ffe5a6" emissive="#ffb84d" emissiveIntensity={0.85} />
          </mesh>
          <mesh position={[0.1, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.015, 0.022, 0.2, 6]} />
            <meshStandardMaterial color="#d8a856" metalness={0.75} roughness={0.3} />
          </mesh>
        </group>
        {/* Brass magnifying glass hovering above blueprint */}
        <group position={[-0.12, 1.32, 0.16]} rotation={[0.18, -0.18, 0]}>
          <mesh castShadow>
            <torusGeometry args={[0.18, 0.032, 10, 24]} />
            <meshStandardMaterial color="#d8a856" metalness={0.72} roughness={0.28} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.155, 0.155, 0.018, 18]} />
            <meshStandardMaterial color="#c8edf0" transparent opacity={0.48} roughness={0.1} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function VillageBackdropAndFountain({ textures }) {
  const fx = 3.55;
  const fz = 1.08;
  const fy = valleyHeight(fx, fz);

  const backdropHouses = [
    { x: -7.8, z: -5.6, wall: '#f0d8b2', roof: '#b86442', ry: 0.18, s: 0.72 },
    { x: -3.2, z: -6.4, wall: '#e9cca4', roof: '#769273', ry: 0.06, s: 0.68 },
    { x: 2.2, z: -6.2, wall: '#f3dec0', roof: '#b56140', ry: -0.1, s: 0.74 },
    { x: 7.4, z: -5.8, wall: '#ead0ab', roof: '#698a7b', ry: -0.22, s: 0.72 },
    { x: 13.6, z: -6.2, wall: '#f1dab8', roof: '#b66240', ry: 0.14, s: 0.7 },
    { x: 19.4, z: -6.4, wall: '#e8cca2', roof: '#6e8c73', ry: -0.1, s: 0.72 },
    { x: 25.2, z: -6.0, wall: '#f2dcc0', roof: '#ba6643', ry: -0.18, s: 0.7 },
  ];

  return (
    <group>
      {/* Distant hillside cottages for town depth */}
      {backdropHouses.map((b, i) => {
        const by = valleyHeight(b.x, b.z);
        return (
          <group key={i} position={[b.x, by, b.z]} rotation={[0, b.ry, 0]} scale={b.s}>
            <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.68, 0.28, 2.18]} />
              <meshStandardMaterial color="#9c9583" map={textures.rock.map} roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.96, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.5, 1.72, 2.0]} />
              <meshStandardMaterial color={b.wall} map={textures.stucco.map} roughness={0.88} />
            </mesh>
            <group position={[0, 1.8, 0]}>
              <BarrelRoof
                width={2.95}
                depth={2.45}
                pitch={0.46}
                color={b.roof}
                textures={textures}
              />
            </group>
            {/* Timber door */}
            <mesh position={[-0.45, 0.72, 1.02]}>
              <boxGeometry args={[0.56, 1.15, 0.06]} />
              <meshStandardMaterial color="#677f5f" roughness={0.82} />
            </mesh>
            {/* Glowing distant windows */}
            <mesh position={[0.45, 1.02, 1.02]}>
              <boxGeometry args={[0.62, 0.68, 0.05]} />
              <meshStandardMaterial color="#7d5333" roughness={0.85} />
            </mesh>
            <mesh position={[0.45, 1.02, 1.05]}>
              <planeGeometry args={[0.48, 0.54]} />
              <meshStandardMaterial color="#ffcf87" emissive="#ffa93d" emissiveIntensity={0.85} />
            </mesh>
          </group>
        );
      })}

      {/* Shallow stone plaza fountain between Home & Workshop */}
      <group position={[fx, fy, fz]}>
        <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.72, 0.82, 0.34, 16]} />
          <meshStandardMaterial color="#a69f8c" map={textures.rock.map} roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.34, 0]}>
          <cylinderGeometry args={[0.62, 0.62, 0.05, 16]} />
          <meshStandardMaterial color="#68b5b2" roughness={0.2} metalness={0.15} />
        </mesh>
        <mesh position={[0, 0.36, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.67, 0.085, 8, 24]} />
          <meshStandardMaterial color="#c2baa3" roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.56, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.18, 0.42, 10]} />
          <meshStandardMaterial color="#b2aa94" roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.82, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.18, 0.16, 12]} />
          <meshStandardMaterial color="#c2baa3" roughness={0.86} />
        </mesh>
        <mesh position={[0, 1.0, 0]}>
          <sphereGeometry args={[0.09, 10, 8]} />
          <meshStandardMaterial color="#bce9e4" transparent opacity={0.82} roughness={0.15} />
        </mesh>
      </group>
    </group>
  );
}
