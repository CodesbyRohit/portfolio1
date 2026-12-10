import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { kit, centers } from './model';
import Solids from './Solids';
const skin = '#b9754f',
  hair = '#272b2a',
  shirt = '#ac93ae',
  leaf = '#f2e3d9';
function makeCharacter() {
  const body = kit(),
    head = kit(),
    arm = kit(),
    wave = kit();
  const b = body.put,
    h = head.put;
  for (const s of [-1, 1]) {
    b('lens', '#38485a', s * 0.162, 0.47, 0, 0.29, 0.71, 0.33, 0, 0, s * 0.035);
    b('box', '#eee4cd', s * 0.169, 0.12, 0.07, 0.32, 0.12, 0.47);
    b('lens', '#3c4b56', s * 0.169, 0.19, 0.075, 0.3, 0.19, 0.45);
    for (let i = 0; i < 3; i++)
      b('box', '#d6cec0', s * 0.169, 0.26, 0.12 + i * 0.044, 0.15, 0.024, 0.024);
  }
  b('ball', shirt, 0, 0.99, 0, 0.78, 0.87, 0.5);
  b('box', shirt, 0, 0.91, 0, 0.65, 0.56, 0.42);
  b('trunk', skin, 0, 1.4, 0, 0.22, 0.32, 0.24);
  for (let i = 0; i < 16; i++) {
    const x = ((i % 4) - 1.5) * 0.132,
      y = 0.77 + Math.floor(i / 4) * 0.115;
    b(
      'ball',
      leaf,
      x,
      y,
      0.198 + 0.04 * (1 - Math.abs(x) * 3),
      0.059,
      0.1,
      0.012,
      0,
      0,
      i % 2 ? 0.52 : -0.52,
    );
  }
  for (const s of [-1, 1])
    b('box', '#f3dfd5', s * 0.095, 1.31, 0.16, 0.16, 0.19, 0.045, -0.45, 0, s * 0.55);
  for (let i = 0; i < 4; i++) b('ball', '#6f5e68', 0, 0.82 + i * 0.115, 0.257, 0.032, 0.032, 0.025);
  h('ball', skin, 0, 0, 0, 0.77, 0.85, 0.68);
  h('ball', skin, 0, -0.13, 0.06, 0.65, 0.6, 0.57);
  for (const s of [-1, 1]) {
    h('ball', skin, s * 0.377, -0.015, -0.01, 0.13, 0.22, 0.14);
    h('ball', '#9f6148', s * 0.398, -0.01, 0.04, 0.058, 0.11, 0.045);
    h('box', hair, s * 0.344, 0.065, 0.08, 0.045, 0.065, 0.37, 0.08);
    h('lens', '#263941', s * 0.162, 0.048, 0.3, 0.32, 0.205, 0.073, 0, s * 0.14, s * 0.048);
    h(
      'lens',
      s === 1 ? '#197eb3' : '#186fa7',
      s * 0.162,
      0.05,
      0.34,
      0.281,
      0.159,
      0.052,
      0,
      s * 0.14,
      s * 0.048,
    );
    h('ball', '#82d0e4', s * 0.162 - 0.05, 0.079, 0.368, 0.081, 0.018, 0.019, 0, 0, 0.38);
    h('ball', hair, s * 0.17, 0.178, 0.28, 0.215, 0.033, 0.044, 0, 0, s * 0.06);
  }
  h('box', hair, 0, 0.08, 0.345, 0.1, 0.043, 0.036);
  h('ball', skin, 0, -0.052, 0.322, 0.137, 0.15, 0.15);
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 0.031;
    h('ball', '#844e3c', x, -0.181 + Math.abs(x) * 0.26, 0.353, 0.049, 0.02, 0.019);
  }
  h('ball', hair, -0.01, 0.252, -0.032, 0.79, 0.48, 0.66);
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 0.077;
    h(
      'ball',
      i % 2 ? '#292824' : '#32312e',
      x,
      0.33 + Math.sin(i * 0.52) * 0.057,
      0.14,
      0.22,
      0.25,
      0.35,
      -0.18,
      0,
      -0.51,
    );
  }
  for (const [limb, raised] of [
    [arm, false],
    [wave, true],
  ]) {
    const a = limb.put;
    a('ball', shirt, 0, -0.1, 0, 0.25, 0.32, 0.29);
    a('ball', skin, 0, -0.29, 0.01, 0.15, 0.32, 0.17);
    a('ball', skin, 0, -0.46, raised ? 0.025 : 0.06, 0.175, 0.19, 0.135);
    a('ball', skin, -0.084, -0.44, 0.069, 0.07, 0.113, 0.075, 0, 0, -0.32);
    if (raised)
      for (let i = 0; i < 4; i++)
        a(
          'ball',
          skin,
          (i - 1.5) * 0.041,
          -0.56 + (i % 3) * 0.009,
          0.023,
          0.049,
          0.12,
          0.06,
          0,
          0,
          (i - 1.5) * 0.11,
        );
  }
  return { body: body.parts, head: head.parts, arm: arm.parts, wave: wave.parts };
}
const model = makeCharacter();
export default function Character({ reduced, stop }) {
  const torso = useRef(),
    head = useRef(),
    arm = useRef();
  useFrame(({ clock }) => {
    const t = reduced ? 0 : clock.elapsedTime;
    torso.current.position.y = 0.18 + Math.sin(t * 1.7) * 0.012;
    head.current.rotation.y = 0.09 + Math.sin(t * 0.75) * 0.075;
    arm.current.rotation.z = -2.54 + (stop === 'gate' ? Math.sin(t * 3.6) * 0.17 : 0);
  });
  return (
    <group position={[centers.gate - 0.42, 0, 2.34]} rotation={[0, 0.19, 0]} scale={1.16}>
      <group ref={torso} position-y={0.18}>
        <Solids parts={model.body} />
        <group ref={head} position={[0, 1.71, 0]}>
          <Solids parts={model.head} />
        </group>
        <group position={[0.34, 1.23, 0]} rotation={[0.06, 0.08, 0.16]}>
          <Solids parts={model.arm} />
        </group>
        <group ref={arm} position={[-0.34, 1.23, 0]} rotation={[0, 0, -2.55]}>
          <Solids parts={model.wave} />
        </group>
      </group>
    </group>
  );
}
