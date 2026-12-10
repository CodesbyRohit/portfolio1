import { useEffect, useState } from 'react';
import { stops } from '../data/town';
import { disposeGlbAsset, validateGlbAsset } from '../world/glbHelpers';

export function useGlbCharacterAsset(url = null) {
  const [asset, setAsset] = useState(null);

  useEffect(() => {
    if (!url) {
      setAsset(null);
      return;
    }

    let cancelled = false;
    let loadedGltf = null;

    import('three/examples/jsm/loaders/GLTFLoader.js')
      .then(({ GLTFLoader }) => {
        if (cancelled) return;
        const loader = new GLTFLoader();
        loader.load(
          url,
          (gltf) => {
            if (cancelled) {
              disposeGlbAsset(gltf);
              return;
            }
            const report = validateGlbAsset(gltf);
            if (!report.valid) {
              console.warn('GLB character validation failed:', report.reason);
              disposeGlbAsset(gltf);
              setAsset(null);
              return;
            }
            loadedGltf = gltf;
            setAsset({
              scene: gltf.scene,
              animations: gltf.animations || [],
              scale: report.scale,
            });
          },
          undefined,
          (err) => {
            if (!cancelled) {
              console.warn('Could not load GLB character asset, using procedural fallback.', err);
              setAsset(null);
            }
          },
        );
      })
      .catch(() => {
        if (!cancelled) setAsset(null);
      });

    return () => {
      cancelled = true;
      if (loadedGltf) disposeGlbAsset(loadedGltf);
    };
  }, [url]);

  return asset;
}
export function readSaved(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('town:' + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
export function save(key, value) {
  try {
    localStorage.setItem('town:' + key, JSON.stringify(value));
  } catch {
    /* Private browsing can disable storage. */
  }
}
export function useRoute() {
  const [route, setRoute] = useState(() => decodeRoute());
  useEffect(() => {
    const update = () => setRoute(decodeRoute());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  return route;
}
function decodeRoute() {
  return location.hash.slice(1);
}
export function usePassport() {
  const [stamps, setStamps] = useState(() => {
    const v = readSaved('stamps', []);
    return Array.isArray(v) ? stops.map((s) => s.id).filter((id) => v.includes(id)) : [];
  });
  function collect(id) {
    if (!stops.some((s) => s.id === id) || stamps.includes(id)) return;
    const next = [...stamps, id];
    setStamps(next);
    save('stamps', next);
  }
  return { stamps, collect };
}
