(() => {
  const d = document; d.documentElement.classList.add('js');
  const openTo = (el) => { for (let e = el; e; e = e.parentElement) if (e.tagName === 'DETAILS') e.open = true; const inner = el.querySelector && el.matches('article') && el.querySelector('details'); if (inner) inner.open = true; };
  const go = () => { let id = location.hash.slice(1); try { id = decodeURIComponent(id); } catch (e) {} const el = id && d.getElementById(id); if (el) { openTo(el); el.scrollIntoView(); } };
  addEventListener('hashchange', go); go();
  const q = d.getElementById('q'); if (!q) return;
  const arts = [...d.querySelectorAll('#list article')], months = [...d.querySelectorAll('#list h2.month')];
  const init = new Map(arts.map((a) => [a, a.querySelector('details').open]));
  const chips = [...d.querySelectorAll('.chips a[data-cat]')], found = d.getElementById('found'), none = d.getElementById('none');
  const norm = (s) => s.normalize('NFKC').toLowerCase();
  let cat = '';
  const apply = () => {
    const words = norm(q.value).split(/\s+/).filter(Boolean), on = !!(words.length || cat);
    let hits = 0;
    for (const a of arts) {
      let any = false;
      for (const li of a.querySelectorAll('li[data-cat]')) {
        const tag = li.querySelector('.tag'), text = norm(li.textContent.slice(tag ? tag.textContent.length : 0));
        const ok = (!cat || li.dataset.cat === cat) && words.every((w) => text.includes(w));
        li.hidden = on && !ok; if (ok && on) { any = true; hits++; }
      }
      for (const s of a.querySelectorAll('section')) s.hidden = on && !s.querySelector('li[data-cat]:not([hidden])');
      for (const e of a.querySelectorAll('.picks,.secs')) e.hidden = on;
      a.hidden = on && !any;
      a.querySelector('details').open = on ? true : init.get(a);
    }
    for (const m of months) m.hidden = on && !arts.some((a) => a.dataset.month === m.dataset.month && !a.hidden);
    for (const l of d.querySelectorAll('nav.toc a[href^="#d"]')) { const a = d.getElementById(l.getAttribute('href').slice(1)); l.parentElement.hidden = !!(a && a.hidden); }
    for (const p of d.querySelectorAll('nav.toc p.mh')) { const u = p.nextElementSibling; p.hidden = !!u && !u.querySelector('li:not([hidden])'); }
    found.textContent = on ? hits + ' 件' : '';
    none.hidden = !on || hits > 0;
  };
  q.addEventListener('input', apply);
  for (const c of chips) c.addEventListener('click', (ev) => {
    ev.preventDefault();
    cat = cat === c.dataset.cat ? '' : c.dataset.cat;
    for (const x of chips) x.setAttribute('aria-pressed', String(x.dataset.cat === cat));
    apply();
  });
})();
