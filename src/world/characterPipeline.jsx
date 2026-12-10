import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AnimationMixer } from 'three';

/**
 * Runtime player for an approved rigged GLB character asset loaded via GLTFLoader.
 * When `glbScene` and `animations` are supplied, AnimationMixer drives Idle/Wave/Walk clips.
 * See CHARACTER_ASSET_SPEC in ./valleyMath.js and docs/TOWN-ASSETS.md.
 */
export function RiggedGlbCharacter({
  glbScene,
  animations = [],
  state = 'wave',
  reduced = false,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) {
  const groupRef = useRef();
  const mixerRef = useRef();
  const actionsRef = useRef({});

  useEffect(() => {
    if (!glbScene) return;
    const mixer = new AnimationMixer(glbScene);
    mixerRef.current = mixer;
    const map = {};
    for (const clip of animations) {
      map[clip.name.toLowerCase()] = mixer.clipAction(clip);
    }
    actionsRef.current = map;
    const initial = map[state] || map.idle || Object.values(map)[0];
    initial?.reset().play();

    return () => {
      mixer.stopAllAction();
    };
  }, [glbScene, animations, state]);

  useEffect(() => {
    const actions = actionsRef.current;
    const next = actions[state] || actions.idle;
    if (!next) return;
    Object.values(actions).forEach((action) => {
      if (action !== next) action.fadeOut(0.25);
    });
    next.reset().fadeIn(0.25).play();
  }, [state]);

  useFrame((_, delta) => {
    if (!reduced && mixerRef.current) {
      mixerRef.current.update(Math.min(delta, 0.05));
    }
  });

  if (!glbScene) return null;

  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={scale}>
      <primitive object={glbScene} />
    </group>
  );
}
