import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AnimationMixer } from 'three';
import { resolveClipForState } from './glbHelpers';

/**
 * Runtime player for an approved rigged GLB character asset loaded via GLTFLoader.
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
  const activeActionRef = useRef(null);

  useEffect(() => {
    if (!glbScene) return;
    const mixer = new AnimationMixer(glbScene);
    mixerRef.current = mixer;

    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(glbScene);
      mixerRef.current = null;
      activeActionRef.current = null;
    };
  }, [glbScene]);

  useEffect(() => {
    const mixer = mixerRef.current;
    if (!mixer) return;
    const nextClip = resolveClipForState(animations, state);
    if (!nextClip) return;
    const nextAction = mixer.clipAction(nextClip);
    if (activeActionRef.current !== nextAction) {
      nextAction.reset().fadeIn(0.25).play();
      activeActionRef.current?.fadeOut(0.25);
      activeActionRef.current = nextAction;
    }
    if (reduced) mixer.setTime(0.25);
  }, [glbScene, state, animations, reduced]);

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
