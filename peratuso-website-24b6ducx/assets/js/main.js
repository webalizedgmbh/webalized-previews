/* Peratuso GmbH — main.js (deferred, no dependencies)
   Header state · desktop dropdowns · mobile menu · booking bar · hero zoom pause ·
   service tile anchors · FAQ anchors · contact topic preselect · staging ?tbc=1 */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 1200px)');
  const params = new URLSearchParams(location.search);

  /* Local viewing (double-click index.html): under file:// folder links like «treuhand/» or «../»
     would open a folder listing → point them at «…/index.html» (hash/query kept). http(s): untouched. */
  if (location.protocol === 'file:') {
    $$('a[href]').forEach(a => {
      const h = a.getAttribute('href');
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\?)/i.test(h)) return;       // external, tel:, mailto:, same-page
      const m = h.match(/^([^?#]*)(.*)$/);
      let p = m[1];
      if (p === '.' || p === '..') p += '/';
      if (p.endsWith('/')) a.setAttribute('href', p + 'index.html' + m[2]);
    });
  }

  /* Staging helper: ?tbc=1 highlights all text still to be confirmed */
  if (params.get('tbc') === '1') document.documentElement.classList.add('show-tbc');

  /* Header shadow */
  const header = $('.header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 36);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Desktop dropdowns §1.2 ---------- */
  const items = $$('.nav__item--dd');
  const closeAll = (except) => items.forEach(li => { if (li !== except) setDd(li, false); });
  function setDd(li, open) {
    const btn = $('.nav__toggle', li); const panel = $('.dd', li);
    btn.setAttribute('aria-expanded', String(open)); panel.hidden = !open;
  }
  items.forEach(li => {
    const btn = $('.nav__toggle', li);
    let tIn, tOut;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      closeAll(li); setDd(li, open);
    });
    li.addEventListener('keydown', e => {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setDd(li, false); btn.focus(); }
    });
    li.addEventListener('focusout', e => { if (!li.contains(e.relatedTarget)) setDd(li, false); });
    li.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse' || !desktop.matches) return;
      clearTimeout(tOut); tIn = setTimeout(() => { closeAll(li); setDd(li, true); }, 100);
    });
    li.addEventListener('pointerleave', e => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(tIn); tOut = setTimeout(() => setDd(li, false), 250);
    });
  });
  document.addEventListener('click', e => { if (!e.target.closest('.nav__item--dd')) closeAll(); });

  /* ---------- Mobile menu §1.3 ---------- */
  const menu = $('#menu');
  const burger = $('.burger');
  const bar = $('#bookbar');
  let lastFocus = null;
  const barState = { cta: false, menu: false, form: false };
  const syncBar = () => bar && bar.classList.toggle('is-hidden', barState.cta || barState.menu || barState.form);

  if (menu && burger) {
    const closeBtn = $('.menu__close', menu);
    const focusables = () => $$('a[href], button:not([disabled])', menu).filter(el => el.offsetParent !== null);
    const openMenu = () => {
      lastFocus = document.activeElement;
      menu.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
      burger.setAttribute('aria-expanded', 'true');
      burger.setAttribute('aria-label', 'Menü schliessen');
      document.body.style.overflow = 'hidden';
      barState.menu = true; syncBar();
      closeBtn.focus();
    };
    const closeMenu = (restore = true) => {
      if (menu.hidden) return;
      menu.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Menü öffnen');
      document.body.style.overflow = '';
      barState.menu = false; syncBar();
      const done = () => { menu.hidden = true; };
      reduce.matches ? done() : setTimeout(done, 240);
      if (restore && lastFocus) lastFocus.focus();
    };
    burger.addEventListener('click', openMenu);
    closeBtn.addEventListener('click', () => closeMenu());
    $$('a', menu).forEach(a => a.addEventListener('click', () => closeMenu(false)));
    $$('.menu__toggle', menu).forEach(btn => btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      document.getElementById(btn.getAttribute('aria-controls')).hidden = !open;
    }));
    menu.addEventListener('keydown', e => {
      if (e.key === 'Escape') { closeMenu(); return; }
      if (e.key !== 'Tab') return;
      const f = focusables(); const first = f[0]; const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    desktop.addEventListener('change', e => { if (e.matches) closeMenu(false); });
  }

  /* ---------- Booking bar §1.4: hide over CTA band / form / while typing ---------- */
  if (bar && 'IntersectionObserver' in window) {
    const watch = (el, key) => el && new IntersectionObserver(([en]) => { barState[key] = en.isIntersecting; syncBar(); }, { threshold: 0.05 }).observe(el);
    watch($('.ctaband'), 'cta');
    watch($('#formular'), 'form');
  }
  if (bar) {
    document.addEventListener('focusin', e => { if (e.target.matches('input, select, textarea')) { bar.classList.add('is-hidden'); } });
    document.addEventListener('focusout', e => { if (e.target.matches('input, select, textarea')) syncBar(); });
  }

  /* ---------- Back to top (design-system §14): docks above the footer bottom line,
     hides where it would cover form, map, buttons or the focused element ---------- */
  const footer = $('.footer');
  const footBottom = $('.footer__bottom');
  if (footer && footBottom) {
    const top = document.createElement('button');
    top.type = 'button'; top.className = 'totop';
    top.setAttribute('aria-label', 'Nach oben scrollen');
    top.innerHTML = '<svg class="ic ic--20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>';
    footer.appendChild(top);
    const wide = matchMedia('(min-width: 1360px)');             // button sits outside the container
    const guards = $$('.formcard, .map__fig, .map__card, main .btn, .header');
    let shown = false, queued = false;
    const update = () => {
      queued = false;
      const cs = getComputedStyle(top);
      const base = parseFloat(cs.bottom), right = parseFloat(cs.right), w = top.offsetWidth, h = top.offsetHeight;
      const dock = wide.matches ? 0 : Math.max(0, innerHeight - base - (footBottom.getBoundingClientRect().top - 12));
      let show = scrollY > (shown ? 480 : 600) && !barState.menu;
      const act = document.activeElement;
      if (show && !top.matches(':focus-visible')) {
        const x2 = document.documentElement.clientWidth - right + 8, x1 = x2 - w - 16;
        const y2 = innerHeight - base - dock + 8, y1 = y2 - h - 16;
        const hit = el => {
          const r = el.getBoundingClientRect();
          return r.width && r.height && r.left < x2 && r.right > x1 && r.top < y2 && r.bottom > y1;
        };
        const focused = act && act !== top && act !== document.body && act.matches(':focus-visible');
        if (guards.some(hit) || (focused && hit(act))) show = false;
        if (!matchMedia('(min-width: 1200px)').matches && act && act.matches('input, select, textarea')) show = false;
      }
      shown = show;
      top.style.setProperty('--dock', dock + 'px');
      top.classList.toggle('is-visible', show);
    };
    const req = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    ['focusin', 'focusout'].forEach(ev => document.addEventListener(ev, req));
    document.addEventListener('toggle', req, true);
    top.addEventListener('click', () => {
      const logo = $('.logo');
      if (logo) logo.focus({ preventScroll: true });
      scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' });
    });
    update();
  }

  /* ---------- Hero zoom pause (WCAG 2.2.2) ---------- */
  const hero = $('#hero');
  const toggle = hero && $('.motion-toggle', hero);
  if (hero && toggle) {
    let userPaused = false, inView = true;
    const video = $('.hero__video', hero);                      // later (image director): pause/play with the zoom
    const sync = () => {
      const paused = userPaused || !inView || document.hidden;
      hero.classList.toggle('is-paused', paused);
      if (video) paused || reduce.matches ? video.pause() : video.play().catch(() => {});
      hero.classList.toggle('is-paused-user', userPaused);
      toggle.setAttribute('aria-label', userPaused ? 'Bildbewegung fortsetzen' : 'Bildbewegung anhalten');
    };
    const syncToggle = () => { toggle.hidden = reduce.matches; };
    toggle.addEventListener('click', () => { userPaused = !userPaused; sync(); });
    document.addEventListener('visibilitychange', sync);
    if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => { inView = en.isIntersecting; sync(); }).observe(hero);
    reduce.addEventListener('change', syncToggle);
    syncToggle(); sync();
    // start the zoom only after the photo is decoded (prevents long main-thread tasks on phones)
    const img = $('.hero__img img', hero);
    const start = () => setTimeout(() => hero.classList.add('is-ready'), 300);
    if (img) (img.complete ? Promise.resolve() : new Promise(r => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); }))
      .then(() => img.decode ? img.decode().catch(() => {}) : null).then(start);
  }

  /* ---------- Service tiles + FAQ items: open on anchor §5.3 / §8 ----------
     (Collapse before paint happens in the inline script after the last tile.) */
  const targetable = id => {
    if (!id) return null;
    const el = document.getElementById(id);
    return el && (el.matches('.svc') || el.matches('.faq__item')) ? el : null;
  };
  const clearTarget = () => $$('.svc.is-target').forEach(el => el.classList.remove('is-target'));
  const activate = (id, scroll = true) => {
    const el = targetable(id);
    if (!el) return false;
    if (el.matches('.svc')) {
      $('.svc__more', el).open = true;
      clearTarget();
      void el.offsetWidth; // restart the flash animation
      el.classList.add('is-target');
      $$('.toc a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + id));
      if (scroll) el.scrollIntoView({ block: 'start', behavior: reduce.matches ? 'auto' : 'smooth' });
      const title = $('.svc__title', el);
      title && title.focus({ preventScroll: true });
    } else {
      el.open = true;
      if (scroll) el.scrollIntoView({ block: 'start', behavior: reduce.matches ? 'auto' : 'smooth' });
      $('summary', el).focus({ preventScroll: true });
    }
    return true;
  };
  const hashId = () => decodeURIComponent(location.hash.slice(1));
  if (targetable(hashId())) {
    activate(hashId(), false);
    // after webfonts settle, make sure the tile sits right below the sticky header
    // (the browser's own fragment scroll on load also resets focus → focus the title again here)
    const settle = () => {
      const el = targetable(hashId()); if (!el) return;
      el.scrollIntoView({ block: 'start' });
      const f = $('.svc__title', el) || $('summary', el);
      f && f.focus({ preventScroll: true });
    };
    const ready = document.fonts ? document.fonts.ready : Promise.resolve();
    addEventListener('load', () => ready.then(() => requestAnimationFrame(settle)));
  }
  addEventListener('hashchange', () => activate(hashId()));
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="#"]');
    if (!a) { if (!e.target.closest('.svc.is-target')) clearTarget(); return; }
    const page = u => u.replace(/index\.html$/, '');   // file:// and /x/index.html = /x/
    if (page(a.pathname) !== page(location.pathname) || a.search !== location.search) return;
    const id = decodeURIComponent(a.hash.slice(1));
    if (!targetable(id)) return;
    e.preventDefault();
    if (location.hash !== a.hash) history.pushState(null, '', a.hash);
    // let the mobile menu release the scroll lock first
    requestAnimationFrame(() => activate(id));
  });

  /* ---------- Contact form: ?thema= preselects the topic ---------- */
  const topic = $('#f-thema');
  const thema = params.get('thema');
  if (topic && thema && [...topic.options].some(o => o.value === thema)) topic.value = thema;

  /* ---------- Motion package «mittel» (clients/peratuso/3-build/motion.md) ----------
     H1 line mask · scroll reveals · image masks · parallax. Everything checks reduced motion;
     no scroll work outside rAF, parallax runs only while its element is in view. */
  const root = document.documentElement;
  root.classList.add('mo');                                    // main.js ran → CSS mask failsafe off
  const motionOK = () => !reduce.matches;
  const hasIO = 'IntersectionObserver' in window;
  const tok = (name, fb) => { const v = parseFloat(getComputedStyle(root).getPropertyValue(name)); return isNaN(v) ? fb : v; };
  const byDoc = (a, b) => (a.compareDocumentPosition(b) & 4 ? -1 : 1);

  /* H1 line-by-line mask (hero + subpage heroes). Words are grouped by their rendered line, each line
     slides up inside its own clip. Afterwards the original markup is restored (resize-safe).
     Skipped (CSS block fade stays) if the H1 has markup, a word is hyphenated across lines, or the
     fallback animation is already running. */
  const splitLines = h1 => {
    if (h1.children.length) return;
    const fallback = h1.getAnimations ? h1.getAnimations()[0] : null;
    if (fallback && fallback.currentTime > 120) return;
    const original = h1.innerHTML;
    const words = h1.textContent.trim().split(/\s+/);
    h1.textContent = '';
    const spans = words.map((w, i) => {
      const s = document.createElement('span'); s.textContent = w;
      h1.appendChild(s); if (i < words.length - 1) h1.appendChild(document.createTextNode(' '));
      return s;
    });
    const lines = [];
    for (const s of spans) {
      const rects = s.getClientRects();
      if (rects.length !== 1) { h1.innerHTML = original; return; }
      const top = Math.round(rects[0].top);
      const last = lines[lines.length - 1];
      if (last && Math.abs(last.top - top) < 4) last.words.push(s.textContent); else lines.push({ top, words: [s.textContent] });
    }
    const step = tok('--stagger-line', 70);
    h1.textContent = '';
    lines.forEach((l, i) => {
      const ln = document.createElement('span'); ln.className = 'ln';
      const inner = document.createElement('span'); inner.className = 'ln__in';
      inner.style.setProperty('--d', (160 + i * step) + 'ms');
      inner.textContent = l.words.join(' ') + (i < lines.length - 1 ? ' ' : '');
      ln.appendChild(inner); h1.appendChild(ln);
    });
    h1.classList.add('is-split');
    const lastIn = h1.lastElementChild.firstElementChild;
    const restore = () => { h1.innerHTML = original; };
    lastIn.addEventListener('animationend', restore, { once: true });
    setTimeout(restore, 3000);                                 // safety: never leave the split markup behind
  };
  const heroH1 = $$('.hero h1, .phero h1');
  if (motionOK() && heroH1.length) {
    const go = () => heroH1.forEach(splitLines);
    if (!document.fonts || document.fonts.status === 'loaded') go();
    else Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 100))]).then(go);
  }

  /* Scroll reveals: only elements that start below the fold get .rv (so nothing visible ever blinks,
     and nothing is hidden without JS). Elements entering together stagger by --stagger. Once only. */
  const RV = '.sechead, .group__head, .group__intro, .ctiles > li, .svc, .usp > li, .steps > li, .timeline > li, .faqteaser__list > .faq__item, .ctaband__card';
  if (motionOK() && hasIO) {
    const vh = innerHeight;
    const target = decodeURIComponent(location.hash.slice(1));
    const els = $$(RV).filter(el => !el.closest('.hero, .phero') && el.id !== target && el.getBoundingClientRect().top > vh);
    const stagger = tok('--stagger', 60);
    const rio = new IntersectionObserver(entries => {
      entries.filter(e => e.isIntersecting).map(e => e.target).sort(byDoc).forEach((el, i) => {
        rio.unobserve(el);
        el.style.setProperty('--rv-d', Math.min(i, 6) * stagger + 'ms');
        el.classList.add('is-in');
        el.addEventListener('animationend', function done(e) {
          if (e.target !== el) return;
          el.removeEventListener('animationend', done);
          el.classList.remove('rv', 'is-in'); el.style.removeProperty('--rv-d');
        });
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => { el.classList.add('rv'); rio.observe(el); });
  }

  /* Image mask reveals (.mask): hidden before first paint by CSS (.js), revealed when in view —
     after the (lazy) image has loaded, so the wipe never uncovers an empty frame. */
  const masks = $$('.mask');
  const unmask = m => {
    const img = $('img', m);
    const go = () => m.classList.add('is-in');
    if (!img || img.complete) return go();
    const t = setTimeout(go, 1500);
    ['load', 'error'].forEach(ev => img.addEventListener(ev, () => { clearTimeout(t); go(); }, { once: true }));
  };
  if (!motionOK() || !hasIO) masks.forEach(m => m.classList.add('is-in'));
  else {
    const mio = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { mio.unobserve(e.target); unmask(e.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    masks.forEach(m => mio.observe(m));
  }

  /* Parallax: [data-plx="frame"] = portrait offset frame (≥ 1024, ± --plx-frame),
     [data-plx="band"] = image band (image travels ~10 % slower than the page). rAF-throttled,
     only for elements currently in view; nothing runs while the page is not scrolled. */
  const plx = $$('[data-plx]');
  if (plx.length && hasIO) {
    const lg = matchMedia('(min-width: 1024px)');
    const active = new Set();
    let ticking = false;
    const update = () => {
      ticking = false;
      const on = motionOK(), vh = innerHeight;
      const frame = tok('--plx-frame', 10), over = tok('--band-over', 14) / 100;
      active.forEach(el => {
        const r = el.getBoundingClientRect();
        const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / ((vh + r.height) / 2)));
        if (el.dataset.plx === 'band') {
          const img = $('img', el);
          const shift = Math.min(0.06 * (vh + r.height), over * r.height);
          img.style.transform = on ? 'translate3d(0,' + (-p * shift).toFixed(1) + 'px,0)' : '';
        } else {
          el.style.setProperty('--plx', on && lg.matches ? (-p * frame).toFixed(1) + 'px' : '0px');
        }
      });
    };
    const req = () => { if (!ticking && active.size) { ticking = true; requestAnimationFrame(update); } };
    const pio = new IntersectionObserver(entries => {
      entries.forEach(e => (e.isIntersecting ? active.add(e.target) : active.delete(e.target)));
      req();
    });
    plx.forEach(el => pio.observe(el));
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    reduce.addEventListener('change', () => {
      if (motionOK()) return req();
      plx.forEach(el => { const img = $('img', el); if (img) img.style.transform = ''; el.style.removeProperty('--plx'); });
    });
  }
})();
