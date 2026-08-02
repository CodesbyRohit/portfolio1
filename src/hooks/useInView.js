import { useEffect, useRef, useState } from 'react';

/**
 * Observe when a ref'd element enters the viewport.
 * @param {object} opts { threshold, rootMargin, once }
 * @returns [ref, inView]
 */
export function useInView(opts = {}) {
  const { threshold = 0.15, rootMargin = '0px 0px -8% 0px', once = true } = opts;
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once]);

  return [ref, inView];
}

export default useInView;
