// Build the no-JavaScript reading view from the same editorial records as React.
import { createElement as el } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  milestones,
  openSourceContributions,
  person,
  projects,
  writings,
} from '../src/data/town.js';

export function staticProfile() {
  const link = (href, label) => el('a', { href }, label);
  return renderToStaticMarkup(
    el(
      'main',
      { className: 'professional wrap' },
      el('h1', null, person.name),
      el('p', null, person.degree + ' student at ' + person.school + '.'),
      el('p', null, person.philosophy),
      ...projects.flatMap((proj) => [
        el('h2', { key: proj.id + '-h' }, proj.name),
        el('p', { key: proj.id + '-s' }, proj.summary),
        ...proj.case.map(([label, body]) =>
          el('section', { key: proj.id + '-' + label }, el('h3', null, label), el('p', null, body)),
        ),
        link(proj.repo, proj.name + ' GitHub repository'),
        proj.demo ? [' · ', link(proj.demo, 'Live demo')] : null,
      ]),
      el('h2', null, 'Achievements, speaking and open source'),
      ...milestones.map((m) =>
        el(
          'section',
          { key: m.title },
          el('h3', null, m.title),
          el('p', null, m.date + ' · ' + m.description),
          link(m.url, m.label),
        ),
      ),
      ...openSourceContributions.map((pr) =>
        el(
          'section',
          { key: pr.repo },
          el('h3', null, pr.repo),
          el('p', null, pr.date + ' · ' + pr.summary),
          link(pr.url, pr.label),
        ),
      ),
      el('h2', null, 'Engineering writing'),
      ...writings.map((w) =>
        el(
          'section',
          { key: w.title },
          el('h3', null, w.title),
          el('p', null, w.date + ' · ' + w.summary),
          link(w.url, w.label),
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
