// Build the no-JavaScript reading view from the same editorial records as React.
import { createElement as el } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { person, project, milestones } from '../src/data/town.js';
export function staticProfile() {
  const link = (href, label) => el('a', { href }, label);
  return renderToStaticMarkup(
    el(
      'main',
      { className: 'professional wrap' },
      el('h1', null, person.name),
      el('p', null, person.degree + ' student at ' + person.school + '.'),
      el('p', null, person.philosophy),
      el('h2', null, project.name),
      el('p', null, project.summary),
      ...project.case.map(([label, body]) =>
        el('section', { key: label }, el('h3', null, label), el('p', null, body)),
      ),
      link(project.repo, 'GitHub repository'),
      ' · ',
      link(project.demo, 'Live demo'),
      el('h2', null, 'Achievements and speaking'),
      ...milestones.map((m) =>
        el(
          'section',
          { key: m.title },
          el('h3', null, m.title),
          el('p', null, m.date + ' · ' + m.description),
          link(m.url, m.label),
        ),
      ),
      el('h2', null, 'Contact'),
      link('mailto:' + person.email, person.email),
      ' · ',
      link(person.linkedin, 'LinkedIn'),
      ' · ',
      link(person.github, 'GitHub'),
    ),
  );
}
