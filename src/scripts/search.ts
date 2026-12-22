// Part-number search with keyboard support. Loads /search-index.json on first use.
import { track } from './analytics';
import { quickAdd } from './quote-cart';
interface Entry { pn: string; name: string; url: string; keys: string; title?: string; q?: boolean }

let index: Promise<Entry[]> | null = null;
const load = () => (index ??= fetch('/search-index.json').then((r) => r.json()).catch(() => []));
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export function match(entries: Entry[], q: string, limit = 8): Entry[] {
  const n = norm(q);
  if (!n) return [];
  const scored: [number, Entry][] = [];
  for (const e of entries) {
    const pn = norm(e.pn);
    let score = -1;
    if (pn === n) score = 0;
    else if (e.keys.split(' ').includes(n)) score = 0.5;
    else if (pn.startsWith(n)) score = 1 + pn.length / 100;
    else if (e.keys.includes(n)) score = 3;
    else if (q.trim().split(/\s+/).every((w) => e.keys.includes(norm(w)))) score = 4;
    if (score >= 0) scored.push([score, e]);
  }
  return scored.sort((a, b) => a[0] - b[0]).slice(0, limit).map(([, e]) => e);
}

export function addButton(r: Entry, where: string) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'result-add';
  b.textContent = 'Add';
  b.setAttribute('aria-label', `Add ${r.pn} to quote`);
  b.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    quickAdd({ pn: r.pn, name: r.title ?? `${r.pn} ${r.name}`, url: r.url }, 1, where);
    b.textContent = 'Added ✓';
    b.classList.add('added');
  });
  return b;
}

document.querySelectorAll<HTMLFormElement>('[data-search]').forEach((form) => {
  const input = form.querySelector('input')!;
  const list = form.querySelector<HTMLUListElement>('.search-results')!;
  let results: Entry[] = [];
  let active = -1;

  const close = () => {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    active = -1;
  };

  const render = () => {
    list.replaceChildren();
    if (!input.value.trim()) return close();
    if (!results.length) {
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = 'No match. Press Enter to request this part.';
      list.append(li);
    }
    results.forEach((r, i) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = r.url;
      a.id = `${list.id}-${i}`;
      a.setAttribute('role', 'option');
      a.setAttribute('aria-selected', String(i === active));
      const pn = document.createElement('span');
      pn.className = 'pn';
      pn.textContent = r.pn;
      const name = document.createElement('span');
      name.className = 'muted small';
      name.textContent = ` ${r.name}`;
      a.append(pn, name);
      li.append(a);
      // Quotable parts get an Add button right in the results, so buyers can build a list without leaving the page.
      if (r.q) li.append(addButton(r, 'search_dropdown'));
      list.append(li);
    });
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  };

  input.addEventListener('input', async () => {
    results = match(await load(), input.value);
    active = -1;
    render();
  });
  input.addEventListener('focus', () => void load());
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!results.length) return;
      e.preventDefault();
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
      input.setAttribute('aria-activedescendant', `${list.id}-${active}`);
      render();
    } else if (e.key === 'Escape') close();
  });
  let lastLogged = '';
  const logSearch = () => {
    const term = input.value.trim();
    if (term.length < 2 || term === lastLogged) return;
    lastLogged = term;
    track('search', { search_term: term, results: results.length });
  };
  input.addEventListener('blur', logSearch);
  form.addEventListener('submit', (e) => {
    logSearch();
    const pick = results[active >= 0 ? active : 0];
    if (pick && (active >= 0 || norm(pick.pn) === norm(input.value))) {
      e.preventDefault();
      location.href = pick.url;
    }
  });
  document.addEventListener('click', (e) => !form.contains(e.target as Node) && close());
});
