import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ExtrudeGeometry, Shape } from 'three';
import { BarrelRoof, FlowerWindowBox, Lantern } from './buildings';
import { STOP_CENTERS, valleyHeight } from './valleyMath';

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

export function CuriosityLibrary({ textures, onPick }) {
  const x = STOP_CENTERS.library;
  const z = -0.92;
  const y = valleyHeight(x, z);
  const gableGeo = useMemo(() => buildGableTriangle(3.65, 0.5, 2.7), []);
  useEffect(() => () => gableGeo.dispose(), [gableGeo]);

  return (
    <group
      position={[x, y, z]}
      rotation={[0, -0.05, 0]}
      onClick={(e) => {
        if (onPick) {
          e.stopPropagation();
          onPick('library');
        }
      }}
    >
      {/* Sandstone plinth & broad library steps */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.95, 0.44, 2.95]} />
        <meshStandardMaterial color="#b3a78e" map={textures.rock.map} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.14, 1.65]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 0.26, 0.6]} />
        <meshStandardMaterial color="#c4b89f" map={textures.rock.map} roughness={0.88} />
      </mesh>

      {/* Warm limestone & timber body */}
      <mesh position={[0, 1.48, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.65, 2.15, 2.7]} />
        <meshStandardMaterial
          color="#ead9b9"
          map={textures.stucco.map}
          bumpMap={textures.stucco.bumpMap}
          bumpScale={0.07}
          roughness={0.87}
        />
      </mesh>
      {[-1.78, 1.78].map((cx) =>
        [-1.31, 1.31].map((cz) => (
          <mesh key={`${cx}-${cz}`} position={[cx, 1.48, cz]} castShadow>
            <boxGeometry args={[0.14, 2.16, 0.14]} />
            <meshStandardMaterial color="#7b5133" map={textures.wood.map} roughness={0.85} />
          </mesh>
        )),
      )}
      <mesh position={[0, 2.5, 1.32]} castShadow>
        <boxGeometry args={[3.72, 0.13, 0.14]} />
        <meshStandardMaterial color="#70482b" map={textures.wood.map} roughness={0.85} />
      </mesh>
      <mesh geometry={gableGeo} position={[0, 2.54, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#ead9b9" map={textures.stucco.map} roughness={0.87} />
      </mesh>

      {/* Deep slate-blue library roof with terracotta ridge & octagonal reading cupola */}
      <group position={[0, 2.54, 0]}>
        <BarrelRoof width={4.15} depth={3.25} pitch={0.5} color="#4d6873" textures={textures} />
      </group>
      <group position={[0, 3.45, -0.15]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.48, 0.24, 8]} />
          <meshStandardMaterial color="#4d6873" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 0.34, 8]} />
          <meshStandardMaterial
            color="#ffe3a4"
            emissive="#ffb648"
            emissiveIntensity={1.2}
            roughness={0.28}
          />
        </mesh>
        <mesh position={[0, 0.72, 0]} castShadow>
          <coneGeometry args={[0.46, 0.36, 8]} />
          <meshStandardMaterial color="#445d68" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.94, 0]} castShadow>
          <sphereGeometry args={[0.06, 8, 6]} />
          <meshStandardMaterial color="#dca94f" metalness={0.72} roughness={0.28} />
        </mesh>
      </group>

      {/* Warm glowing rose clerestory window in the gable */}
      <group position={[0, 2.92, 1.37]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.36, 0.36, 0.08, 18]} />
          <meshStandardMaterial color="#7b5233" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.035]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.04, 18]} />
          <meshStandardMaterial
            color="#ffe09e"
            emissive="#ffaf42"
            emissiveIntensity={1.1}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[0, 0, 0.06]}>
          <boxGeometry args={[0.56, 0.04, 0.02]} />
          <meshStandardMaterial color="#7b5233" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.06]}>
          <boxGeometry args={[0.04, 0.56, 0.02]} />
          <meshStandardMaterial color="#7b5233" roughness={0.8} />
        </mesh>
      </group>

      {/* Hanging Library signboard over arched mahogany double doors */}
      <mesh position={[0, 2.24, 1.46]} castShadow>
        <boxGeometry args={[1.18, 0.36, 0.06]} />
        <meshStandardMaterial color="#6e4429" map={textures.wood.map} roughness={0.82} />
      </mesh>
      <mesh position={[0, 2.24, 1.495]}>
        <planeGeometry args={[1.1, 0.3]} />
        <meshStandardMaterial map={textures.librarySign} roughness={0.72} />
      </mesh>
      <group position={[0, 1.15, 1.38]}>
        <mesh castShadow>
          <boxGeometry args={[1.22, 1.75, 0.14]} />
          <meshStandardMaterial color="#6e4429" map={textures.wood.map} roughness={0.8} />
        </mesh>
        {[-0.26, 0.26].map((dx) => (
          <mesh key={dx} position={[dx, -0.04, 0.05]}>
            <boxGeometry args={[0.46, 1.54, 0.06]} />
            <meshStandardMaterial color="#875233" map={textures.wood.map} roughness={0.78} />
          </mesh>
        ))}
        {[-0.08, 0.08].map((hx) => (
          <mesh key={hx} position={[hx, -0.05, 0.1]}>
            <sphereGeometry args={[0.04, 8, 6]} />
            <meshStandardMaterial color="#e0b35c" metalness={0.75} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* Tall warm study windows + exterior reading shelf filled with bound volumes */}
      <FlowerWindowBox position={[-1.24, 1.48, 1.38]} textures={textures} />
      <FlowerWindowBox position={[1.24, 1.48, 1.38]} textures={textures} />
      <Lantern position={[-0.78, 1.88, 1.48]} textures={textures} />
      <Lantern position={[0.78, 1.88, 1.48]} textures={textures} />

      <group position={[1.38, 0.44, 1.56]}>
        <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.76, 0.92, 0.28]} />
          <meshStandardMaterial color="#7b5031" map={textures.wood.map} roughness={0.84} />
        </mesh>
        {[0.24, 0.56].map((sy, rowIdx) =>
          ['#b54d38', '#3c6878', '#d49d46', '#4c7556', '#7a4e6d', '#c26c42'].map((bc, bi) => (
            <mesh key={`${rowIdx}-${bi}`} position={[-0.24 + bi * 0.095, sy, 0.05]} castShadow>
              <boxGeometry args={[0.072, 0.22, 0.18]} />
              <meshStandardMaterial color={bc} roughness={0.78} />
            </mesh>
          )),
        )}
      </group>

      {/* Outdoor reading table with open manuscript folio & brass banker lamp */}
      <group position={[-1.35, 0.02, 2.08]}>
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.12, 0.1, 0.62]} />
          <meshStandardMaterial color="#8f5f3b" map={textures.wood.map} roughness={0.82} />
        </mesh>
        {[-0.44, 0.44].map((lx) =>
          [-0.22, 0.22].map((lz) => (
            <mesh key={`${lx}-${lz}`} position={[lx, 0.36, lz]} castShadow>
              <boxGeometry args={[0.08, 0.72, 0.08]} />
              <meshStandardMaterial color="#6e4629" roughness={0.85} />
            </mesh>
          )),
        )}
        {/* Open folio pages */}
        <mesh position={[-0.14, 0.8, 0.04]} rotation={[0.05, 0.12, 0.08]} castShadow>
          <boxGeometry args={[0.26, 0.04, 0.32]} />
          <meshStandardMaterial color="#faf2df" roughness={0.8} />
        </mesh>
        <mesh position={[0.1, 0.8, 0.04]} rotation={[0.05, 0.12, -0.08]} castShadow>
          <boxGeometry args={[0.26, 0.04, 0.32]} />
          <meshStandardMaterial color="#faf2df" roughness={0.8} />
        </mesh>
        {/* Brass reading lamp */}
        <mesh position={[0.38, 0.9, -0.12]} castShadow>
          <cylinderGeometry args={[0.03, 0.06, 0.28, 8]} />
          <meshStandardMaterial color="#cf9f4c" metalness={0.7} roughness={0.32} />
        </mesh>
        <mesh position={[0.35, 1.06, -0.08]} rotation={[0.25, 0, 0.2]} castShadow>
          <coneGeometry args={[0.14, 0.12, 10]} />
          <meshStandardMaterial
            color="#558468"
            emissive="#ffcf70"
            emissiveIntensity={0.45}
            roughness={0.45}
          />
        </mesh>
      </group>
    </group>
  );
}

export function AchievementPark({ textures, onPick }) {
  const x = STOP_CENTERS.park;
  const z = -0.45;
  const y = valleyHeight(x, z);

  return (
    <group
      position={[x, y, z]}
      onClick={(e) => {
        if (onPick) {
          e.stopPropagation();
          onPick('park');
        }
      }}
    >
      {/* Sandstone radial flagstone medallion terrace */}
      <mesh position={[0, 0.1, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.78, 2.92, 0.2, 32]} />
        <meshStandardMaterial color="#9c937c" map={textures.rock.map} roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.21, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[2.72, 36]} />
        <meshStandardMaterial
          map={textures.plazaStone.map}
          bumpMap={textures.plazaStone.bumpMap}
          bumpScale={0.05}
          roughness={0.84}
        />
      </mesh>
      <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <torusGeometry args={[2.72, 0.1, 8, 28]} />
        <meshStandardMaterial color="#a89e86" map={textures.rock.map} roughness={0.88} />
      </mesh>

      {/* Commemorative sandstone & teak pergola milestone pavilion */}
      <group position={[0, 0.22, -0.65]}>
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.55, 0.36, 1.25]} />
          <meshStandardMaterial color="#b7ac93" map={textures.rock.map} roughness={0.88} />
        </mesh>
        {[-0.88, 0.88].map((px) => (
          <group key={px} position={[px, 1.28, 0]}>
            <mesh position={[0, -0.88, 0]} castShadow>
              <boxGeometry args={[0.46, 0.16, 0.46]} />
              <meshStandardMaterial color="#c4b89f" map={textures.rock.map} roughness={0.86} />
            </mesh>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[0.17, 0.21, 1.88, 12]} />
              <meshStandardMaterial color="#e6d6b5" map={textures.stucco.map} roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.92, 0]} castShadow>
              <boxGeometry args={[0.44, 0.14, 0.44]} />
              <meshStandardMaterial color="#c4b89f" map={textures.rock.map} roughness={0.86} />
            </mesh>
            <Lantern position={[0, 0.45, 0.28]} textures={textures} />
          </group>
        ))}
        {/* Carved lintel, teak pergola rafters & brass laurel crest */}
        <mesh position={[0, 2.32, 0]} castShadow>
          <boxGeometry args={[2.45, 0.32, 0.56]} />
          <meshStandardMaterial color="#ded0b2" map={textures.stucco.map} roughness={0.82} />
        </mesh>
        {[-1.08, -0.54, 0, 0.54, 1.08].map((rx, ri) => (
          <mesh key={ri} position={[rx, 2.52, 0.04]} castShadow>
            <boxGeometry args={[0.11, 0.12, 1.15]} />
            <meshStandardMaterial color="#7e5333" map={textures.wood.map} roughness={0.84} />
          </mesh>
        ))}
        <mesh position={[0, 2.74, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.72, 0.36, 4]} />
          <meshStandardMaterial color="#bd6340" roughness={0.8} />
        </mesh>
        <mesh position={[0, 2.32, 0.32]}>
          <torusGeometry args={[0.24, 0.045, 8, 20]} />
          <meshStandardMaterial color="#d8a852" metalness={0.75} roughness={0.28} />
        </mesh>
        {/* Flowering creeper clusters draped across the pavilion rafters */}
        {[
          [-0.96, 2.58, 0.35, '#df728f'],
          [-0.65, 2.55, 0.42, '#f0b858'],
          [0.68, 2.56, 0.42, '#df728f'],
          [0.98, 2.58, 0.35, '#e6849d'],
        ].map(([vx, vy, vz, vc], vi) => (
          <mesh key={vi} position={[vx, vy, vz]} castShadow>
            <sphereGeometry args={[0.14, 8, 6]} />
            <meshStandardMaterial color={vc} roughness={0.78} />
          </mesh>
        ))}
        {/* Central engraved brass plaque stele */}
        <mesh position={[0, 1.02, 0]} castShadow>
          <boxGeometry args={[0.78, 1.35, 0.24]} />
          <meshStandardMaterial color="#c4b89f" map={textures.rock.map} roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.12, 0.13]}>
          <planeGeometry args={[0.58, 0.74]} />
          <meshStandardMaterial map={textures.brassPlaque} metalness={0.45} roughness={0.38} />
        </mesh>
      </group>

      {/* Low stone terrace lighting bollards */}
      {[-2.25, 2.25].map((bx, bi) => (
        <group key={bi} position={[bx, 0.22, 1.35]}>
          <mesh position={[0, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.13, 0.56, 8]} />
            <meshStandardMaterial color="#aba18a" map={textures.rock.map} roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.14, 8]} />
            <meshStandardMaterial color="#ffe4a4" emissive="#ffb449" emissiveIntensity={1.25} />
          </mesh>
          <mesh position={[0, 0.74, 0]}>
            <coneGeometry args={[0.13, 0.1, 8]} />
            <meshStandardMaterial color="#423c36" roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Two celebratory park benches */}
      {[-1.55, 1.55].map((bx, i) => (
        <group key={i} position={[bx, 0.22, 0.95]} rotation={[0, i === 0 ? 0.35 : -0.35, 0]}>
          <mesh position={[0, 0.42, 0]} castShadow>
            <boxGeometry args={[1.05, 0.08, 0.42]} />
            <meshStandardMaterial color="#966540" map={textures.wood.map} roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.68, -0.18]} rotation={[-0.15, 0, 0]} castShadow>
            <boxGeometry args={[1.05, 0.34, 0.07]} />
            <meshStandardMaterial color="#966540" map={textures.wood.map} roughness={0.82} />
          </mesh>
          {[-0.42, 0.42].map((lx) => (
            <mesh key={lx} position={[lx, 0.21, 0]} castShadow>
              <boxGeometry args={[0.08, 0.42, 0.38]} />
              <meshStandardMaterial color="#403d38" metalness={0.45} roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Ornamental blossom trees framing the park */}
      {[
        [-2.35, -1.6, '#e594a8'],
        [2.35, -1.5, '#f0b65a'],
      ].map(([tx, tz, petal], i) => (
        <group key={i} position={[tx, 0.15, tz]}>
          <mesh position={[0, 0.72, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.16, 1.45, 8]} />
            <meshStandardMaterial color="#764e34" map={textures.wood.map} roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.68, 0]} scale={[1.1, 0.9, 1.05]} castShadow>
            <sphereGeometry args={[0.68, 14, 10]} />
            <meshStandardMaterial color={petal} roughness={0.82} />
          </mesh>
          <mesh position={[0.35, 1.45, 0.22]} scale={[0.7, 0.65, 0.7]} castShadow>
            <sphereGeometry args={[0.52, 12, 8]} />
            <meshStandardMaterial color={petal} roughness={0.82} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function CommunityCafe({ textures, onPick }) {
  const x = STOP_CENTERS.cafe;
  const z = -0.85;
  const y = valleyHeight(x, z);
  const gableGeo = useMemo(() => buildGableTriangle(3.35, 0.44, 2.55), []);
  useEffect(() => () => gableGeo.dispose(), [gableGeo]);

  return (
    <group
      position={[x, y, z]}
      rotation={[0, -0.08, 0]}
      onClick={(e) => {
        if (onPick) {
          e.stopPropagation();
          onPick('cafe');
        }
      }}
    >
      {/* Stone terrace foundation */}
      <mesh position={[0, 0.18, 0.42]} castShadow receiveShadow>
        <boxGeometry args={[3.95, 0.36, 3.85]} />
        <meshStandardMaterial color="#b8ac94" map={textures.rock.map} roughness={0.88} />
      </mesh>
      {/* Cream & warm cedar café walls */}
      <mesh position={[0, 1.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.35, 1.9, 2.55]} />
        <meshStandardMaterial
          color="#f0e1c2"
          map={textures.stucco.map}
          bumpMap={textures.stucco.bumpMap}
          bumpScale={0.07}
          roughness={0.87}
        />
      </mesh>
      {[-1.63, 1.63].map((cx) =>
        [-1.23, 1.23].map((cz) => (
          <mesh key={`${cx}-${cz}`} position={[cx, 1.28, cz]} castShadow>
            <boxGeometry args={[0.13, 1.92, 0.13]} />
            <meshStandardMaterial color="#7d5232" map={textures.wood.map} roughness={0.85} />
          </mesh>
        )),
      )}
      <mesh geometry={gableGeo} position={[0, 2.22, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#f0e1c2" map={textures.stucco.map} roughness={0.87} />
      </mesh>

      {/* Terracotta café roof */}
      <group position={[0, 2.22, 0]}>
        <BarrelRoof width={3.85} depth={3.05} pitch={0.44} color="#c1613d" textures={textures} />
      </group>

      {/* Striped terracotta & cream scalloped awning + warm festoon café string bulbs */}
      <group position={[0, 1.88, 1.62]} rotation={[0.32, 0, 0]}>
        {[-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2].map((ax, i) => (
          <mesh key={i} position={[ax, 0, 0]} castShadow>
            <boxGeometry args={[0.4, 0.08, 0.88]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#bd5436' : '#fbf1dc'} roughness={0.78} />
          </mesh>
        ))}
      </group>
      {Array.from({ length: 7 }, (_, bi) => {
        const t = bi / 6;
        const bx = -1.35 + t * 2.7;
        const sag = Math.sin(t * Math.PI) * 0.16;
        return (
          <mesh key={bi} position={[bx, 2.12 - sag, 1.44]}>
            <sphereGeometry args={[0.048, 8, 6]} />
            <meshStandardMaterial color="#ffe5a3" emissive="#ffb347" emissiveIntensity={1.45} />
          </mesh>
        );
      })}

      {/* Warm espresso counter window & café door */}
      <group position={[-0.68, 1.0, 1.3]}>
        <mesh castShadow>
          <boxGeometry args={[0.88, 1.6, 0.12]} />
          <meshStandardMaterial color="#734a2e" map={textures.wood.map} roughness={0.84} />
        </mesh>
        <mesh position={[0, -0.02, 0.05]}>
          <boxGeometry args={[0.68, 1.42, 0.06]} />
          <meshStandardMaterial color="#587c6c" roughness={0.78} />
        </mesh>
      </group>
      <FlowerWindowBox position={[0.72, 1.28, 1.3]} textures={textures} />
      <Lantern position={[-1.32, 1.72, 1.42]} textures={textures} light />
      <Lantern position={[1.32, 1.72, 1.42]} textures={textures} />

      {/* Wooden chalkboard café menu stand */}
      <group position={[-1.56, 0.36, 1.85]} rotation={[0, 0.28, 0]}>
        <mesh position={[0, 0.42, 0]} rotation={[-0.14, 0, 0]} castShadow>
          <boxGeometry args={[0.56, 0.72, 0.06]} />
          <meshStandardMaterial color="#7c5233" map={textures.wood.map} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.42, 0.036]} rotation={[-0.14, 0, 0]}>
          <planeGeometry args={[0.48, 0.62]} />
          <meshStandardMaterial map={textures.cafeSign} roughness={0.78} />
        </mesh>
      </group>

      {/* Outdoor bistro tables with bentwood café chairs & ceramic cups */}
      {[-0.86, 0.96].map((tx, idx) => (
        <group key={idx} position={[tx, 0.36, 2.02]}>
          <mesh position={[0, 0.32, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.07, 0.64, 8]} />
            <meshStandardMaterial color="#3c3a37" metalness={0.5} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.38, 0.38, 0.05, 16]} />
            <meshStandardMaterial color="#9c6a42" map={textures.wood.map} roughness={0.8} />
          </mesh>
          {/* Paired bistro chairs so guests can pull up a chair */}
          {[-0.54, 0.54].map((cx, ci) => (
            <group key={ci} position={[cx, 0, 0.04]} rotation={[0, ci === 0 ? 1.35 : -1.35, 0]}>
              <mesh position={[0, 0.36, 0]} castShadow>
                <cylinderGeometry args={[0.19, 0.19, 0.045, 12]} />
                <meshStandardMaterial color="#875938" map={textures.wood.map} roughness={0.82} />
              </mesh>
              <mesh position={[0, 0.18, 0]} castShadow>
                <cylinderGeometry args={[0.035, 0.05, 0.36, 6]} />
                <meshStandardMaterial color="#3a3834" metalness={0.45} roughness={0.55} />
              </mesh>
              <mesh position={[0, 0.56, -0.14]} rotation={[-0.12, 0, 0]} castShadow>
                <boxGeometry args={[0.32, 0.34, 0.04]} />
                <meshStandardMaterial color="#875938" map={textures.wood.map} roughness={0.82} />
              </mesh>
            </group>
          ))}
          {/* Ceramic coffee cups + saucer */}
          <mesh position={[0.08, 0.69, 0.04]}>
            <cylinderGeometry args={[0.075, 0.05, 0.02, 12]} />
            <meshStandardMaterial color="#fcf7ec" roughness={0.35} />
          </mesh>
          <mesh position={[0.08, 0.73, 0.04]}>
            <cylinderGeometry args={[0.045, 0.036, 0.06, 12]} />
            <meshStandardMaterial color="#fcf7ec" roughness={0.3} />
          </mesh>
          <mesh position={[-0.12, 0.69, -0.05]}>
            <cylinderGeometry args={[0.085, 0.06, 0.02, 12]} />
            <meshStandardMaterial color="#f5e6c8" roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function FriendshipPlaza({ textures, reduced, onPick }) {
  const x = STOP_CENTERS.plaza;
  const z = 0.25;
  const y = valleyHeight(x, z);
  const armillaryRef = useRef();

  useFrame(({ clock }) => {
    if (!reduced && armillaryRef.current) {
      armillaryRef.current.rotation.y = clock.elapsedTime * 0.35;
    }
  });

  const pennantColors = ['#d96d54', '#efb954', '#639a88', '#5e88b5', '#d57896'];

  return (
    <group
      position={[x, y, z]}
      onClick={(e) => {
        if (onPick) {
          e.stopPropagation();
          onPick('plaza');
        }
      }}
    >
      {/* Circular radial flagstone amphitheater plaza */}
      <mesh position={[0, 0.12, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[3.38, 3.58, 0.24, 36]} />
        <meshStandardMaterial color="#9e957f" map={textures.rock.map} roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[3.32, 40]} />
        <meshStandardMaterial
          map={textures.plazaStone.map}
          bumpMap={textures.plazaStone.bumpMap}
          bumpScale={0.05}
          roughness={0.84}
        />
      </mesh>
      <mesh position={[0, 0.26, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <torusGeometry args={[3.32, 0.11, 8, 36]} />
        <meshStandardMaterial color="#a69c85" map={textures.rock.map} roughness={0.88} />
      </mesh>

      {/* Center brass armillary globe & compass monument */}
      <group position={[0, 0.26, 0]}>
        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.58, 0.72, 0.48, 16]} />
          <meshStandardMaterial color="#b3a78e" map={textures.rock.map} roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.72, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.32, 0.56, 12]} />
          <meshStandardMaterial color="#c6ba9f" roughness={0.85} />
        </mesh>
        <group ref={armillaryRef} position={[0, 1.38, 0]}>
          {/* Stylized world-continent armillary globe core */}
          <mesh castShadow>
            <sphereGeometry args={[0.28, 22, 16]} />
            <meshStandardMaterial map={textures.worldGlobe} roughness={0.42} metalness={0.18} />
          </mesh>
          {/* Brass meridian rings */}
          <mesh rotation={[0.35, 0, 0]}>
            <torusGeometry args={[0.38, 0.028, 8, 28]} />
            <meshStandardMaterial color="#dca94f" metalness={0.75} roughness={0.28} />
          </mesh>
          <mesh rotation={[0, 0.65, Math.PI / 2]}>
            <torusGeometry args={[0.44, 0.026, 8, 28]} />
            <meshStandardMaterial color="#dca94f" metalness={0.75} roughness={0.28} />
          </mesh>
        </group>
      </group>

      {/* Vintage terracotta & brass Developer Postcard mailbox */}
      <group position={[-1.78, 0.26, 1.25]} rotation={[0, 0.36, 0]}>
        <mesh position={[0, 0.38, 0]} castShadow>
          <cylinderGeometry args={[0.17, 0.19, 0.76, 12]} />
          <meshStandardMaterial color="#b44b32" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.78, 0]} castShadow>
          <sphereGeometry args={[0.175, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#b44b32" roughness={0.58} />
        </mesh>
        <mesh position={[0, 0.58, 0.17]} castShadow>
          <boxGeometry args={[0.18, 0.05, 0.04]} />
          <meshStandardMaterial color="#e0b25a" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.96, 0]}>
          <sphereGeometry args={[0.045, 8, 6]} />
          <meshStandardMaterial color="#e0b25a" metalness={0.75} roughness={0.28} />
        </mesh>
      </group>

      {/* Curved friendship benches + lantern posts + festive bunting */}
      {[-1.95, 0, 1.95].map((bx, i) => {
        const bz = i === 1 ? -2.05 : -1.25;
        const ry = i === 0 ? 0.7 : i === 2 ? -0.7 : 0;
        return (
          <group key={i} position={[bx, 0.26, bz]} rotation={[0, ry, 0]}>
            <mesh position={[0, 0.34, 0]} castShadow>
              <boxGeometry args={[1.18, 0.08, 0.42]} />
              <meshStandardMaterial color="#9a6841" map={textures.wood.map} roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.58, -0.18]} rotation={[-0.14, 0, 0]} castShadow>
              <boxGeometry args={[1.18, 0.32, 0.07]} />
              <meshStandardMaterial color="#9a6841" map={textures.wood.map} roughness={0.82} />
            </mesh>
          </group>
        );
      })}

      {/* Perimeter timber posts with lanterns & pennant flags */}
      {[-2.55, 2.55].map((px, sideIdx) => (
        <group key={sideIdx} position={[px, 0.26, -1.65]}>
          <mesh position={[0, 1.15, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.11, 2.3, 8]} />
            <meshStandardMaterial color="#875a37" map={textures.wood.map} roughness={0.85} />
          </mesh>
          <Lantern position={[0, 2.35, 0.15]} textures={textures} light={sideIdx === 0} />
        </group>
      ))}
      {Array.from({ length: 9 }, (_, i) => {
        const t = i / 8;
        const fx = -2.1 + t * 4.2;
        const sag = Math.sin(t * Math.PI) * 0.32;
        return (
          <mesh key={i} position={[fx, 2.35 - sag, -1.65]} rotation={[0, 0, Math.PI]} castShadow>
            <coneGeometry args={[0.11, 0.22, 3]} />
            <meshStandardMaterial
              color={pennantColors[i % pennantColors.length]}
              roughness={0.75}
            />
          </mesh>
        );
      })}
    </group>
  );
}
