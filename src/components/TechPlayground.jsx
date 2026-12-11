import { useEffect, useState } from 'react';
import Icon from './Icon';
import { skillGroups } from '../data/portfolio';

function useCompactViewport() {
  const [compact, setCompact] = useState(() =>
    typeof matchMedia !== 'undefined' ? matchMedia('(max-width: 720px)').matches : false,
  );
  useEffect(() => {
    const mq = matchMedia('(max-width: 720px)');
    const onChange = () => setCompact(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return compact;
}

export default function TechPlayground({ onOpenCase }) {
  const isCompact = useCompactViewport();
  const [hoveredId, setHoveredId] = useState(null);
  const [pinnedId, setPinnedId] = useState(skillGroups[0].id);

  // Desktop shows hovered or pinned category in fixed tray; Mobile uses tap-to-expand inline panels
  const activeDesktopGroup =
    skillGroups.find((g) => g.id === (hoveredId ?? pinnedId)) || skillGroups[0];

  function handleToggleCategory(id) {
    if (isCompact) {
      setPinnedId((cur) => (cur === id ? null : id));
    } else {
      setHoveredId(id);
      setPinnedId(id);
    }
  }

  return (
    <section className="ds-band-paper ds-skills" id="skills" aria-labelledby="skills-heading">
      <div className="ds-wrap">
        <header className="ds-section-head">
          <div>
            <p className="ds-eyebrow">Engineering Stack</p>
            <h2 id="skills-heading" className="ds-section-title">
              Core capabilities, revealed in context.
            </h2>
          </div>
          <p className="ds-section-note">
            Hover or focus a category on desktop, or tap on mobile, to inspect tools and the systems
            they power.
          </p>
        </header>

        <div className="ds-skills-stage" onMouseLeave={() => setHoveredId(null)}>
          <div className="ds-skill-grid" role="list">
            {skillGroups.map((group) => {
              const isOpen = isCompact
                ? pinnedId === group.id
                : activeDesktopGroup?.id === group.id;
              return (
                <div key={group.id} role="listitem" className="ds-skill-cell">
                  <button
                    type="button"
                    className={`ds-skill-cat ${isOpen ? 'is-active' : ''}`}
                    aria-expanded={isOpen}
                    aria-controls={isCompact ? `skill-drawer-${group.id}` : 'skill-desktop-tray'}
                    onMouseEnter={() => {
                      if (!isCompact) setHoveredId(group.id);
                    }}
                    onFocus={() => {
                      if (!isCompact) setHoveredId(group.id);
                    }}
                    onClick={() => handleToggleCategory(group.id)}
                  >
                    <span className="ds-skill-count">{group.items.length} tools</span>
                    <strong>{group.title}</strong>
                    <span>{group.summary}</span>
                  </button>

                  {isCompact && isOpen && (
                    <div id={`skill-drawer-${group.id}`} className="ds-skill-inline-panel">
                      <SkillItemsList items={group.items} onOpenCase={onOpenCase} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!isCompact && (
            <div id="skill-desktop-tray" className="ds-skill-tray" aria-live="polite">
              <div className="ds-skill-tray-head">
                <strong>{activeDesktopGroup.title}</strong>
                <span>{activeDesktopGroup.summary}</span>
              </div>
              <SkillItemsList items={activeDesktopGroup.items} onOpenCase={onOpenCase} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function SkillItemsList({ items, onOpenCase }) {
  return (
    <ul className="ds-skill-items">
      {items.map((tech) => (
        <li key={tech.name} className="ds-skill-item">
          <div>
            <strong>{tech.name}</strong>
            <p>{tech.detail}</p>
          </div>
          <div className="ds-skill-links">
            {tech.projects.map((p) =>
              p.caseId ? (
                <button
                  key={p.label}
                  type="button"
                  className="ds-proj-chip"
                  onClick={() => onOpenCase(p.caseId)}
                >
                  {p.label} <Icon name="arrow" size={12} />
                </button>
              ) : (
                <a
                  key={p.label}
                  className="ds-proj-chip"
                  href={p.href}
                  {...(p.href.startsWith('http')
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {})}
                >
                  {p.label} <Icon name="up" size={12} />
                </a>
              ),
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
