(() => {
  const d = document; d.documentElement.classList.add('js');
  const openTo = (el) => { for (let e = el; e; e = e.parentElement) if (e.tagName === 'DETAILS') e.open = true; const inner = el.querySelector && el.matches('article') && el.querySelector('details'); if (inner) inner.open = true; };
  const go = () => { let id = location.hash.slice(1); try { id = decodeURIComponent(id); } catch (e) {} const el = id && d.getElementById(id); if (el) { openTo(el); el.scrollIntoView(); } };
  addEventListener('hashchange', go); go();
  // 手引きのページ：いま読んでいる節に、目次で印を付ける。狭い画面の目次の帯は、印の所まで横に送る（目次の無いページでは何もしない）
  const side = d.querySelector('.read .side'), doc = d.querySelector('.read .doc');
  const links = new Map(side ? [...side.querySelectorAll('a[href^="#"]')].map((a) => [a.getAttribute('href').slice(1), a]) : []);
  const secs = doc ? [...doc.querySelectorAll('section[id]')] : [];
  let cur = null;
  const mark = () => {
    if (!side) return;
    let on = secs.find((s) => !s.hidden);
    for (const s of secs) if (!s.hidden && s.getBoundingClientRect().top < innerHeight * 0.3) on = s;
    if (innerHeight + scrollY >= d.documentElement.scrollHeight - 4) on = secs.filter((s) => !s.hidden).at(-1) || on;
    if (!on || on === cur || !links.has(on.id)) return; cur = on;
    for (const a of links.values()) a.removeAttribute('aria-current');
    const a = links.get(on.id); a.setAttribute('aria-current', 'location');
    if (side.scrollWidth > side.clientWidth) side.scrollLeft = a.offsetLeft - side.clientWidth / 2 + a.offsetWidth / 2;
  };
  if (side) { addEventListener('scroll', mark, { passive: true }); addEventListener('resize', mark); mark(); }
  // 絞り込み：表の行・用語・箇条書きのうち、ことばを全部含むものだけを出す（狭い画面の「使える時」の札の字は、探す字に入れない）
  const rq = d.getElementById('rq');
  if (rq && doc) {
    const norm = (s) => s.normalize('NFKC').toLowerCase();
    const items = [...doc.querySelectorAll('tbody tr, dl.terms>div, section li')].map((el) => { const c = el.cloneNode(true); for (const w of c.querySelectorAll('.wl')) w.remove(); return [el, norm(c.textContent)]; });
    const rfound = d.getElementById('rfound'), rnone = d.getElementById('rnone'), intro = doc.querySelector('p.intro');
    rq.addEventListener('input', () => {
      const words = norm(rq.value).split(/\s+/).filter(Boolean), on = words.length > 0;
      let hits = 0;
      for (const [el, text] of items) { const ok = words.every((w) => text.includes(w)); el.hidden = on && !ok; if (on && ok) hits++; for (const k of el.querySelectorAll('details.kuw')) k.open = on && ok && words.some((w) => norm(k.textContent).includes(w)); }
      for (const s of secs) { s.hidden = on && !s.querySelector('tbody tr:not([hidden]), dl.terms>div:not([hidden]), li:not([hidden])'); const a = links.get(s.id); if (a) a.parentElement.hidden = s.hidden; }
      if (intro) intro.hidden = on;
      rfound.textContent = on ? hits + ' 件' : '';
      rnone.hidden = !on || hits > 0;
      cur = null; mark();
    });
  }
  const q = d.getElementById('q'); if (!q) return;
  const arts = [...d.querySelectorAll('#list article')], months = [...d.querySelectorAll('#list h2.month')];
  const init = new Map(arts.map((a) => [a, a.querySelector('details').open]));
  const chips = [...d.querySelectorAll('.chips a[data-cat]')], found = d.getElementById('found'), none = d.getElementById('none');
  const norm = (s) => s.normalize('NFKC').toLowerCase();
  const kinds = [...d.querySelectorAll('.kf button')];
  let cat = '', kind = '';
  const apply = () => {
    const words = norm(q.value).split(/\s+/).filter(Boolean), on = !!(words.length || cat || kind);
    let hits = 0;
    for (const a of arts) {
      let any = false;
      for (const li of a.querySelectorAll('li[data-cat]')) {
        const tag = li.querySelector('.tag'), kd = li.querySelector('.kd'), text = norm(li.textContent.slice(tag ? tag.textContent.length : 0));
        const ok = (!cat || li.dataset.cat === cat) && (!kind || (kd && kd.classList.contains('k-' + kind))) && words.every((w) => text.includes(w));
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
  for (const b of kinds) b.addEventListener('click', () => {
    kind = kind === b.dataset.kind ? '' : b.dataset.kind;
    for (const x of kinds) x.setAttribute('aria-pressed', String(x.dataset.kind === kind));
    apply();
  });
})();
