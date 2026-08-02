import { socials, profile } from '../data/profile';
import { useApp } from '../context/AppContext';

export default function Footer() {
  const { scrollTo, activeSection } = useApp();

  return (
    <footer className="footer" aria-label="Footer">
      <div className="container footer__inner">
        <div className="footer__left">
          <p className="footer__brand">RS://COMMAND</p>
          <p className="footer__tag">
            Engineering intelligence since the first terminal window opened.
          </p>
        </div>

        <nav className="footer__links" aria-label="Footer navigation">
          {['about', 'journey', 'skills', 'projects', 'contact'].map((id) => (
            <button
              key={id}
              className="footer__link"
              onClick={() => scrollTo(id)}
              aria-current={activeSection === id ? 'true' : undefined}
            >
              {id.toUpperCase()}
            </button>
          ))}
        </nav>

        <div className="footer__socials">
          {socials.map((s) => (
            <a
              key={s.id}
              className="footer__social"
              href={s.url}
              target={s.id === 'email' ? undefined : '_blank'}
              rel={s.id === 'email' ? undefined : 'noopener noreferrer'}
              aria-label={s.label}
            >
              {s.label.slice(0, 1)}
            </a>
          ))}
        </div>

        <div className="footer__bottom">
          <span>
            © {new Date().getFullYear()} {profile.name}. All systems operational.
          </span>
          <span className="footer__hint">MORE COMMANDS COMING ONLINE…</span>
        </div>
      </div>
    </footer>
  );
}
