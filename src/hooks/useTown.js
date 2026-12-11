import { useEffect, useState } from 'react';
import { stops } from '../data/town';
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
  return location.hash.replace(/^#\/?/, '').trim();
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
