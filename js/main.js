/* M Tech Textile Traders: header, menu, form, hero video, stock teaser and a soft motion layer.
   All motion is self-playing (viewport enter, time loops, hover/tap). Native scrolling everywhere;
   content is plain HTML and stays visible if this file never runs (see the .js / .rv-safe gates). */
(() => {
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const IO = 'IntersectionObserver' in window;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- header: shrinks and frosts after scroll; back to top ---------- */
  const hdr = document.getElementById('hdr');
  const hero = document.querySelector('.hero');
  const sheet = document.getElementById('sheet'), burger = document.getElementById('burger');
  const totop = document.querySelector('.totop');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY;
    hdr.classList.toggle('scrolled', y > 30);
    if (totop) totop.classList.toggle('show', y > innerHeight * 1.2);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  onScroll();
  if (totop) totop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  /* ---------- mobile menu ---------- */
  const setMenu = (o) => {
    sheet.classList.toggle('open', o); sheet.setAttribute('aria-hidden', !o); hdr.classList.toggle('menu', o);
    burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    document.body.style.overflow = o ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!sheet.classList.contains('open')));
  sheet.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet.classList.contains('open')) { setMenu(false); burger.focus(); } });
  matchMedia('(min-width: 901px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  /* ---------- inquiry form -> WhatsApp ---------- */
  const form = document.getElementById('inq');
  if (form) form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(form), v = (k) => (f.get(k) || '').toString().trim();
    const err = document.getElementById('ferr');
    const bad = ['name', 'phone'].filter((k) => !v(k));
    form.querySelectorAll('input').forEach((i) => i.removeAttribute('aria-invalid'));
    bad.forEach((k) => form.elements[k].setAttribute('aria-invalid', 'true'));
    if (bad.length) { err.hidden = false; form.elements[bad[0]].focus(); return; }
    err.hidden = true;
    const lines = ['Assalam o Alaikum M Tech,', '', `Name: ${v('name')}`, `Phone: ${v('phone')}`];
    if (v('company')) lines.push(`Company: ${v('company')}`);
    if (v('city')) lines.push(`City: ${v('city')}`);
    lines.push(`Interested in: ${v('topic')}`);
    if (v('msg')) lines.push('', v('msg'));
    // keep a copy as a lead in the admin panel (never blocks WhatsApp)
    try {
      const lead = { name: v('name'), phone: v('phone'), company: v('company'), city: v('city'), topic: v('topic'), msg: v('msg'), page: location.pathname };
      navigator.sendBeacon('/api/lead', new Blob([JSON.stringify(lead)], { type: 'application/json' }));
    } catch (e) {}
    const waNo = (window.MT_SITE && window.MT_SITE.wa_office) || '923324681423';
    window.open('https://wa.me/' + waNo + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  });

  /* ---------- split headings into words (masked rise) ---------- */
  const split = (el) => {
    let i = 0;
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'sw'; w.style.setProperty('--i', i++);
          const s = document.createElement('span'); s.textContent = part; w.appendChild(s); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains('sw')) walk(n);
    });
    walk(el); el.setAttribute('data-split', '');
  };
  $$('.hero-h, .h1:not(.stk-h1), .h2').forEach(split);

  /* ---------- counters ---------- */
  const count = (el) => {
    if (el.dataset.done) return; el.dataset.done = 1;
    const to = +el.dataset.count, from = +(el.dataset.from || 0), t0 = performance.now(), D = 1600;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* ---------- reveal on enter ---------- */
  $$('.cat-img, .svc-row-img, .split-img, .ceo-img, .wide-img, .tm-img, .offer-img, .cta-img').forEach((el) => el.classList.add('wp'));
  $$('.split-img, .offer-img, .cta-img, .ceo-img, .wide-img').forEach((el) => el.classList.add('px'));
  $$('.grps').forEach((g) => { g.classList.remove('rv'); $$('.chips li', g).forEach((li, i) => li.style.setProperty('--i', Math.min(i, 24))); });
  const stagger = (els) => {
    const groups = new Map();
    els.forEach((el) => { const p = el.parentElement; const i = groups.get(p) || 0; groups.set(p, i + 1); el.style.setProperty('--d', Math.min(i, 6) * 80 + 'ms'); });
  };
  const TARGETS = '.rv, [data-split], .wp, .draw, .grps, .line, .ftr-mark, [data-count]';
  const onIn = (el) => {
    el.classList.add('in');
    if (el.classList.contains('wp')) setTimeout(() => el.classList.add('settled'), 2000 + (parseInt(el.style.getPropertyValue('--d')) || 0));
    if (el.dataset.count) count(el);
  };
  let io = null;
  const watch = (root) => {
    const els = $$(TARGETS, root).filter((el) => !el.closest('.hero') && !el.classList.contains('in'));
    if (root !== document && root.matches && root.matches(TARGETS)) els.push(root);
    stagger(els.filter((el) => el.classList.contains('rv') || el.classList.contains('wp')));
    els.forEach((el) => (io ? io.observe(el) : onIn(el)));
  };
  if (IO && !reduce) {
    io = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { onIn(x.target); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
  }
  watch(document);
  html.classList.add('mo');
  // safety: anything on screen that has not revealed after 2.5 s is shown
  setTimeout(() => $$(TARGETS).forEach((el) => {
    if (el.classList.contains('in') || el.closest('.hero')) return;
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) onIn(el);
  }), 2500);

  /* ---------- home hero: entrance after the intro ---------- */
  if (hero) {
    const go = () => hero.classList.add('go');
    if (html.classList.contains('intro')) { addEventListener('mt:introdone', go, { once: true }); setTimeout(go, 5000); }
    else requestAnimationFrame(() => setTimeout(go, 80));
  }

  /* ---------- home: real stock folders flip in ---------- */
  const tl = document.getElementById('stockTeaser');
  if (tl && 'fetch' in window) {
    fetch('/api/folders', { headers: { accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        if (!Array.isArray(list)) return;
        list = list.filter((f) => f.kind !== 'required');
        if (!list.length) return;
        const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        tl.innerHTML = list.slice(0, 6).map((f, i) => `<li style="--i:${i}"><a href="/stock/${encodeURIComponent(f.slug)}"><b>${esc(f.name)}</b><small>${f.count} ${f.count === 1 ? 'item' : 'items'}${f.locked ? ' · protected' : ''}</small></a></li>`).join('');
        tl.hidden = false;
        tl.classList.add('rv-x');
        io ? io.observe(tl) : tl.classList.add('in');
      })
      .catch(() => {});
  }

  /* ---------- stock pages: cards rise in as they arrive ---------- */
  ['stkFolders', 'stkItems'].forEach((id) => {
    const el = document.getElementById(id); if (!el) return;
    new MutationObserver(() => {
      $$('.stk-folder:not(.rv), .stk-item:not(.rv)', el).forEach((c) => c.classList.add('rv'));
      watch(el);
    }).observe(el, { childList: true });
  });

  /* ---------- marquees pause off screen ---------- */
  if (IO) $$('.marq').forEach((m) => new IntersectionObserver(([e]) => m.classList.toggle('off', !e.isIntersecting)).observe(m));

  /* ---------- spinning-line rail: auto-advances, swipe/scroll by hand ---------- */
  $$('[data-rail]').forEach((rail) => {
    const sec = rail.closest('.line'), track = rail.querySelector('.rail-track'), cards = $$('.rail-card', track);
    const bar = sec.querySelector('.rail-bar i'), cnt = sec.querySelector('.rail-count b');
    let idx = 0, inView = false, hold = 0;
    const pad = () => parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
    const mark = (i) => {
      idx = i;
      cards.forEach((c, n) => { c.classList.toggle('on', n === i); c.classList.toggle('done', n < i); });
      if (bar) bar.style.transform = `scaleX(${(i + 1) / cards.length})`;
      if (cnt) cnt.textContent = String(i + 1).padStart(2, '0');
    };
    const goTo = (i) => { i = (i + cards.length) % cards.length; track.scrollTo({ left: cards[i].offsetLeft - pad() - track.offsetLeft * 0, behavior: reduce ? 'auto' : 'smooth' }); mark(i); };
    let st = 0;
    track.addEventListener('scroll', () => {
      clearTimeout(st); st = setTimeout(() => {
        const x = track.scrollLeft + pad();
        let best = 0, bd = Infinity; cards.forEach((c, n) => { const d = Math.abs(c.offsetLeft - x); if (d < bd) { bd = d; best = n; } });
        if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4 && idx === cards.length - 1) best = idx;
        if (best !== idx) mark(best);
      }, 90);
    }, { passive: true });
    const pause = () => { hold = Date.now() + 7000; };
    ['pointerdown', 'wheel', 'touchstart', 'focusin', 'keydown'].forEach((ev) => track.addEventListener(ev, pause, { passive: true }));
    track.addEventListener('pointerenter', () => { if (fine) hold = Infinity; });
    track.addEventListener('pointerleave', () => { if (fine) hold = Date.now() + 1500; });
    const pv = sec.querySelector('.rail-prev'), nx = sec.querySelector('.rail-next');
    if (pv) pv.addEventListener('click', () => { pause(); goTo(idx - 1); });
    if (nx) nx.addEventListener('click', () => { pause(); goTo(idx + 1); });
    mark(0);
    if (IO) new IntersectionObserver(([e]) => { inView = e.isIntersecting; }, { threshold: 0.35 }).observe(rail);
    if (!reduce) setInterval(() => { if (inView && !document.hidden && Date.now() > hold) goTo(idx + 1); }, 3200);
  });


  /* ---------- gentle photo parallax on wide screens (transform only, small) ---------- */
  const pxEls = $$('.px');
  if (pxEls.length && !reduce && IO) {
    const wide = matchMedia('(min-width: 760px)');
    const live = new Set();
    let raf = 0;
    const upd = () => {
      raf = 0;
      if (!wide.matches) return;
      live.forEach((el) => {
        const r = el.getBoundingClientRect();
        const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // about -1..1
        el.style.setProperty('--py', (Math.max(-1, Math.min(1, k)) * -18).toFixed(1) + 'px');
      });
    };
    const pio = new IntersectionObserver((en) => { en.forEach((x) => (x.isIntersecting ? live.add(x.target) : live.delete(x.target))); if (!raf) raf = requestAnimationFrame(upd); }, { rootMargin: '10% 0px' });
    pxEls.forEach((el) => pio.observe(el));
    addEventListener('scroll', () => { if (!raf && live.size) raf = requestAnimationFrame(upd); }, { passive: true });
    wide.addEventListener('change', () => { if (!wide.matches) pxEls.forEach((el) => el.style.removeProperty('--py')); });
  }
})();

/* WhatsApp channel button: footer on every page + every CTA band (added Nov 2026). */
(() => {
  const URL = 'https://whatsapp.com/channel/0029VbDfiJI4SpkOk6uLxr1J';
  const ICO = '<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20"><path fill="currentColor" d="M12 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.2-1.4A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.2Z"/></svg>';
  const mk = (cls, label, style) => {
    const a = document.createElement('a');
    a.className = cls; a.href = URL; a.target = '_blank'; a.rel = 'noopener';
    a.setAttribute('aria-label', 'Join M Tech WhatsApp channel');
    a.innerHTML = ICO + '<span>' + label + '</span>';
    if (style) a.style.cssText = style;
    return a;
  };
  document.querySelectorAll('.cta-btns').forEach((b) => {
    if (!b.querySelector('.wa-ch')) b.appendChild(mk('btn btn-line btn-lg wa-ch', 'Join our WhatsApp channel'));
  });
  const brand = document.querySelector('.ftr-brand');
  if (brand && !brand.querySelector('.wa-ch')) {
    const p = document.createElement('p');
    p.style.cssText = 'margin-top:22px';
    p.appendChild(mk('btn wa-ch', 'Join WhatsApp channel',
      'background:#25D366;color:#0b2a17;border-color:#25D366;min-height:44px;font-size:14.5px;width:100%;max-width:300px;white-space:normal;text-align:center'));
    const s = document.createElement('small');
    s.textContent = 'Daily cotton, yarn and machinery updates.';
    s.style.cssText = 'display:block;margin-top:10px;font-size:13px;opacity:.75';
    p.appendChild(s);
    brand.appendChild(p);
  }
})();

/* Website settings from the admin panel (Settings tab): WhatsApp numbers and channel link.
   If nothing was changed there, or the request fails, the page stays exactly as built. */
(() => {
  const D = { wa_office: '923324681423', wa_ceo: '923004681423', wa_channel: 'https://whatsapp.com/channel/0029VbDfiJI4SpkOk6uLxr1J' };
  window.MT_SITE = D;
  const show = (n) => '0' + n.slice(2, 5) + '-' + n.slice(5);
  fetch('/api/site', { headers: { accept: 'application/json' } }).then((r) => (r.ok ? r.json() : null)).then((s) => {
    if (!s || !s.wa_office) return;
    window.MT_SITE = s;
    const pairs = [];
    for (const k of ['wa_office', 'wa_ceo']) if (s[k] && s[k] !== D[k]) pairs.push([D[k], s[k]]);
    const ch = s.wa_channel && s.wa_channel !== D.wa_channel ? s.wa_channel : null;
    if (!pairs.length && !ch) return;
    const fixLink = (a) => {
      let h = a.getAttribute('href') || '', o = h;
      for (const [x, y] of pairs) h = h.split('wa.me/' + x).join('wa.me/' + y).split('tel:+' + x).join('tel:+' + y);
      if (ch && h === D.wa_channel) h = ch;
      if (h !== o) a.setAttribute('href', h);
    };
    const fixText = (root) => {
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) {
        let t = n.nodeValue, o = t;
        for (const [x, y] of pairs) t = t.split(show(x)).join(show(y));
        if (t !== o) n.nodeValue = t;
      }
    };
    const fix = (root) => { if (root.querySelectorAll) root.querySelectorAll('a[href]').forEach(fixLink); if (root.tagName === 'A') fixLink(root); fixText(root); };
    fix(document.body);
    new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) fix(n); else if (n.nodeType === 3 && n.parentNode) fixText(n.parentNode); }))).observe(document.body, { childList: true, subtree: true });
  }).catch(() => {});
})();
