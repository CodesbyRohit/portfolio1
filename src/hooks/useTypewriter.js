import { useState, useEffect } from 'react';

/**
 * Cycling typewriter effect.
 * @param {string[]} words strings to cycle through
 * @param {object} opts { active, typeSpeed, deleteSpeed, pauseMs, startDelay }
 * @returns {{ text: string, index: number }}
 */
export function useTypewriter(words, opts = {}) {
  const {
    active = true,
    typeSpeed = 55,
    deleteSpeed = 28,
    pauseMs = 1600,
    startDelay = 300,
  } = opts;

  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [started, setStarted] = useState(false);

  // Reset when activation changes
  useEffect(() => {
    if (!active) {
      setStarted(false);
      setIndex(0);
      setSubIndex(0);
      setDeleting(false);
      return;
    }
    const t = setTimeout(() => setStarted(true), startDelay);
    return () => clearTimeout(t);
  }, [active, startDelay]);

  useEffect(() => {
    if (!started || !active || words.length === 0) return;

    const word = words[index % words.length];

    if (!deleting && subIndex === word.length) {
      // Pause at full word before deleting
      const t = setTimeout(() => setDeleting(true), pauseMs);
      return () => clearTimeout(t);
    }

    if (deleting && subIndex === 0) {
      setDeleting(false);
      setIndex((prev) => (prev + 1) % words.length);
      return;
    }

    const t = setTimeout(
      () => setSubIndex((prev) => prev + (deleting ? -1 : 1)),
      deleting ? deleteSpeed : typeSpeed,
    );
    return () => clearTimeout(t);
  }, [subIndex, deleting, index, started, active, words, typeSpeed, deleteSpeed, pauseMs]);

  return {
    text: active && words.length ? words[index % words.length].substring(0, subIndex) : '',
    index,
  };
}

export default useTypewriter;
