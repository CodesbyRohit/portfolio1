import { useState, useEffect } from 'react';

/**
 * Detects device capabilities once on mount.
 * @returns {{ isTouch: boolean, isFinePointer: boolean, isMobile: boolean }}
 */
export function useDeviceDetect() {
  const [caps, setCaps] = useState({
    isTouch: false,
    isFinePointer: true,
    isMobile: false,
  });

  useEffect(() => {
    const mqHover = window.matchMedia('(hover: hover)');
    const mqFine = window.matchMedia('(pointer: fine)');
    const isMobile =
      /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
      window.matchMedia('(max-width: 768px)').matches;

    setCaps({
      isTouch: window.matchMedia('(pointer: coarse)').matches,
      isFinePointer: mqHover.matches && mqFine.matches,
      isMobile,
    });
  }, []);

  return caps;
}

export default useDeviceDetect;
