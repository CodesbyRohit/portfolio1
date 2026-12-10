import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import {
  BoxGeometry,
  Color,
  Object3D,
  Shape,
  ExtrudeGeometry,
  SphereGeometry,
  CylinderGeometry,
  TorusGeometry,
  IcosahedronGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const factories = {
  box: () => new RoundedBoxGeometry(1, 1, 1, 1, 0.065),
  ball: () => new SphereGeometry(0.5, 16, 12),
  leaf: () => new IcosahedronGeometry(0.5, 0),
  lens: () => new RoundedBoxGeometry(1, 1, 1, 2, 0.29),
  rock: () => new IcosahedronGeometry(0.5, 0),
  trunk: () => new CylinderGeometry(0.36, 0.5, 1, 9),
  pot: () => new CylinderGeometry(0.5, 0.37, 1, 12),
  ring: () => new TorusGeometry(0.43, 0.075, 8, 28),
  gable: () => {
    const s = new Shape();
    s.moveTo(-0.5, -0.5);
    s.lineTo(0.5, -0.5);
    s.lineTo(0, 0.5);
    s.closePath();
    return new ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5);
  },
};
function Batch({ shape, items, shadows, low }) {
  const mesh = useRef(null);
  const geometry = useMemo(() => {
    if (low && shape === 'box') return new BoxGeometry();
    if (low && shape === 'ball') return new SphereGeometry(0.5, 10, 7);
    return factories[shape]();
  }, [shape, low]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useLayoutEffect(() => {
    const object = new Object3D(),
      color = new Color();
    items.forEach((p, i) => {
      object.position.fromArray(p.position);
      object.scale.fromArray(p.scale);
      object.rotation.set(...p.rotation);
      object.updateMatrix();
      mesh.current.setMatrixAt(i, object.matrix);
      mesh.current.setColorAt(i, color.set(p.color));
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.instanceColor.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [items, geometry]);
  return (
    <instancedMesh
      ref={mesh}
      args={[geometry, undefined, items.length]}
      castShadow={shadows}
      receiveShadow
    >
      {low ? <meshLambertMaterial /> : <meshStandardMaterial roughness={0.84} />}
    </instancedMesh>
  );
}
export default function Solids({ parts, shadows = true, low = false }) {
  const groups = useMemo(() => {
    const by = {};
    for (const p of parts) (by[p.shape] ??= []).push(p);
    return Object.entries(by);
  }, [parts]);
  return groups.map(([shape, items]) => (
    <Batch key={shape} shape={shape} items={items} shadows={shadows} low={low} />
  ));
}
