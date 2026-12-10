import { useEffect } from 'react';
import { stops } from '../data/town';
export default function Tour({ stop, onRead, stamps, collect }) {
  useEffect(() => window.scrollTo(0, 0), [stop]);
  return (
    <section className="wrap">
      <h1>{stop.name}</h1>
      <nav>
        {stops.map((s) => (
          <a key={s.id} href={'#town/' + s.id}>
            {s.name}{' '}
          </a>
        ))}
      </nav>
      <p>{stop.description}</p>
      <button onClick={onRead}>Read more</button>
      <button disabled={stamps.includes(stop.id)} onClick={() => collect(stop.id)}>
        Collect stamp
      </button>
    </section>
  );
}
