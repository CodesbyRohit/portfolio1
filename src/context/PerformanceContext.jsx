import { createContext, useContext, useState, useEffect } from 'react';
import { TIERS, SETTINGS, probeWebGLCapability } from './performanceConfig';

const PerformanceContext = createContext(null);

export function usePerformance() {
  const context = useContext(PerformanceContext);
  if (!context) {
    throw new Error('usePerformance must be used within a PerformanceProvider');
  }
  return context;
}

export function PerformanceProvider({ children }) {
  const [tier, setTier] = useState(TIERS.HIGH);
  const [isSoftware, setIsSoftware] = useState(false);
  const [isDetecting, setIsDetecting] = useState(true);

  useEffect(() => {
    const detectTier = () => {
      let detectedTier = TIERS.HIGH;
      const capability = probeWebGLCapability();

      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      if (isMobile) detectedTier = TIERS.MEDIUM;

      if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) {
        detectedTier = isMobile ? TIERS.LOW : TIERS.MEDIUM;
      }

      if (navigator.deviceMemory && navigator.deviceMemory <= 4) {
        detectedTier = TIERS.LOW;
      }

      if (capability.software) {
        detectedTier = TIERS.LOW;
        setIsSoftware(true);
      }

      setTier(detectedTier);
      setIsDetecting(false);
    };

    detectTier();
  }, []);

  const downgradeTier = () => {
    setTier((current) => {
      if (current === TIERS.HIGH) return TIERS.MEDIUM;
      if (current === TIERS.MEDIUM) return TIERS.LOW;
      return TIERS.LOW;
    });
  };

  const value = {
    tier,
    settings: SETTINGS[tier],
    isSoftware,
    isDetecting,
    downgradeTier,
  };

  return <PerformanceContext.Provider value={value}>{children}</PerformanceContext.Provider>;
}

export default PerformanceContext;
