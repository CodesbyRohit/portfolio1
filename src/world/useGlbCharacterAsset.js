import { useEffect, useState } from 'react';
import { createConfiguredGltfLoader, disposeGlbAsset, validateGlbAsset } from './glbHelpers';

export function useGlbCharacterAsset(url = null, gl = null) {
  const [asset, setAsset] = useState(null);

  useEffect(() => {
    if (!url) {
      setAsset(null);
      return;
    }

    let cancelled = false;
    let loadedGltf = null;
    let decoderCleanup = null;

    createConfiguredGltfLoader(gl)
      .then(({ loader, dispose }) => {
        if (cancelled) {
          dispose();
          return;
        }
        decoderCleanup = dispose;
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
      if (decoderCleanup) decoderCleanup();
      if (loadedGltf) disposeGlbAsset(loadedGltf);
    };
  }, [url, gl]);

  return asset;
}
