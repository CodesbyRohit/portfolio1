const paths = {
  map: 'm2 5 6-2 8 3 6-2v15l-6 2-8-3-6 2z M8 3v15m8-12v15',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  home: 'm2 11 10-8 10 8 M5 10v11h14V10 M10 21v-7h4v7',
  tool: 'm14 6 4 4 4-4a6 6 0 0 1-8 8l-7 7a3 3 0 0 1-4-4l7-7a6 6 0 0 1 8-8z',
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z m-6-4-2.5 5.5L8 16l2.5-5.5z',
  bag: 'M3 8h18v13H3z M8 8V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3 M3 12q9 5 18 0 M11 14h2',
  book: 'M5 3h13a1 1 0 0 1 1 1v17H6a3 3 0 0 1-3-3V6a3 3 0 0 1 2-3z M4 18q0-2 3-2h12 M10 8h5m-5 3h4',
  mail: 'M2 5h20v14H2z m0 0 10 8L22 5',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  up: 'M6 18 18 6M7 6h11v11',
  file: 'M5 2h9l5 5v15H5z M14 2v6h5 M8 13h8m-8 4h6',
  x: 'm6 6 12 12M18 6 6 18',
  leaf: 'M3 19C1 8 8 3 21 3c0 13-7 19-16 15m-2 4L16 9',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z M2 12h20 M12 2q9 10 0 20-9-10 0-20z',
  check: 'm3 12 6 6L21 5',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M20 4l-2 2M4 20l2-2',
};
export default function Icon({ name, size = 18 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
