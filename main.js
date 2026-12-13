/* Sudhindra G. Bhat. The page is complete without this file: it adds the menu and the motion. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width: 900px)');
  const watch = (els, fn, opt) => {
    const io = new IntersectionObserver((es) => es.forEach((e) => fn(e, io)), opt);
    els.forEach((el) => io.observe(el));
  };

  /* ---------- Header ---------- */
  const bar = $('.bar');
  const burger = $('.burger');
  const nav = $('.nav');
  const mark = document.createElement('i');
  mark.style.cssText = 'position:absolute;top:24px;left:0;width:1px;height:1px';
  mark.setAttribute('aria-hidden', 'true');
  document.body.prepend(mark);
  watch([mark], (e) => bar.classList.toggle('stuck', !e.isIntersecting));

  const setMenu = (open, focus = true) => {
    bar.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    $('.burger__t').textContent = open ? 'Close' : 'Menu';
    root.style.overflow = open ? 'hidden' : '';
    $$('main, .foot, .skip').forEach((el) => (el.inert = open));
    if (!open && focus) burger.focus();
  };
  burger.addEventListener('click', () => setMenu(!bar.classList.contains('open')));
  $$('a', bar).forEach((a) => a.addEventListener('click', () => bar.classList.contains('open') && setMenu(false, false)));
  addEventListener('keydown', (e) => e.key === 'Escape' && bar.classList.contains('open') && setMenu(false));
  wide.addEventListener('change', () => bar.classList.contains('open') && setMenu(false, false));

  const links = new Map($$('li a', nav).map((a) => [a.hash.slice(1), a]));
  watch($$('.hero, main > section[id]'), (e) => {
    if (!e.isIntersecting) return;
    links.forEach((a, id) => (id === e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }, { rootMargin: '-45% 0px -54% 0px' });

  /* ---------- Milestones: one stage, six drawings ---------- */
  const stage = $('.stage');
  const items = $$('.ms');
  const art = items.map((li) => stage.appendChild($('svg', li).cloneNode(true)));
  root.classList.add('staged');
  let shown = -1;
  const show = (i) => {
    if (i === shown) return;
    shown = i;
    items.forEach((li, n) => li.classList.toggle('on', n === i));
    art.forEach((s, n) => s.classList.toggle('on', n === i));
    requestAnimationFrame(() => requestAnimationFrame(() => art.forEach((s, n) => s.classList.toggle('go', n === i))));
  };
  show(0);
  const nearest = () => {
    const mid = innerHeight / 2;
    const gap = items.map((li) => { const r = li.getBoundingClientRect(); return Math.max(r.top - mid, mid - r.bottom, 0); });
    show(gap.indexOf(Math.min(...gap)));
  };
  watch(items, nearest, { rootMargin: '-49% 0px -50% 0px' });
  watch($$('.ms__art'), (e, io) => { if (e.isIntersecting) { e.target.classList.add('go'); io.unobserve(e.target); } }, { threshold: 0.35 });

  /* ---------- Reveals and numbers ---------- */
  $$('.rv').forEach((el) => {
    const kin = [...el.parentElement.children].filter((c) => c.classList.contains('rv'));
    el.style.setProperty('--d', Math.min(kin.indexOf(el), 6));
  });
  watch($$('.rv, .rv-pic'), (e, io) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }, { rootMargin: '0px 0px -8% 0px' });
  watch($$('[data-seen]'), (e, io) => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }, { threshold: 0.3 });
  watch($$('[data-count]'), (e, io) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    if (calm.matches) return;
    const el = e.target, end = +el.dataset.count, t0 = performance.now(), ms = 900;
    const tick = (t) => {
      if (el.dataset.held) return;
      const p = Math.min(1, (t - t0) / ms);
      el.textContent = Math.round(end * (1 - (1 - p) ** 3));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, { threshold: 0.6 });
  root.classList.add('anim');

  /* ---------- Expertise dial ---------- */
  const dial = $('.dial');
  const [big, small] = [$('.num', dial), $('em', dial)];
  const groups = $$('.grp');
  let locked = -1;
  const pick = (g) => {
    big.dataset.held = '1';
    groups.forEach((el, i) => el.classList.toggle('on', i === g));
    $$('g', dial).forEach((el, i) => el.classList.toggle('on', i === g));
    dial.classList.toggle('pick', g >= 0);
    big.textContent = g >= 0 ? $$('li', groups[g]).length : 15;
    small.textContent = g >= 0 ? $('button span', groups[g]).textContent.toLowerCase() : 'areas';
  };
  groups.forEach((el, i) => {
    $('button', el).addEventListener('click', () => {
      locked = locked === i ? -1 : i;
      groups.forEach((x, n) => $('button', x).setAttribute('aria-pressed', n === locked));
      pick(locked);
    });
    el.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && pick(i));
    el.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && pick(locked));
  });
  $$('.grp li').forEach((li) => {
    const blade = $(`path[data-i="${li.dataset.i}"]`, dial);
    li.addEventListener('pointerenter', () => blade.classList.add('hot'));
    li.addEventListener('pointerleave', () => blade.classList.remove('hot'));
  });

  /* ---------- Career lines follow the name you point at ---------- */
  const strands = $$('.net__d path');
  $$('.net__l li').forEach((li, i) => {
    li.addEventListener('pointerenter', () => strands.forEach((p, n) => { p.style.stroke = n === i ? '#fff' : '#3d4d86'; p.style.strokeWidth = n === i ? 6 : 3; }));
    li.addEventListener('pointerleave', () => strands.forEach((p) => p.removeAttribute('style')));
  });

  /* ---------- Hero exit, only for browsers without CSS scroll timelines ---------- */
  if (!CSS.supports('animation-timeline: view()')) {
    const hero = $('.hero');
    const exit = () => {
      const h = hero.offsetHeight, start = Math.max(0, h - innerHeight);
      hero.style.setProperty('--p', Math.min(1, Math.max(0, (scrollY - start) / (Math.min(h, innerHeight) * 0.7))).toFixed(4));
    };
    addEventListener('scroll', exit, { passive: true });
    addEventListener('resize', exit);
    exit();
  }

  /* ---------- Portrait depth: a few pixels, mouse only, stops when settled ---------- */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('[data-depth]').forEach((el) => {
      const d = +el.dataset.depth, sec = el.closest('section');
      let x = 0, y = 0, tx = 0, ty = 0, on = false;
      const step = () => {
        x += (tx - x) * 0.09; y += (ty - y) * 0.09;
        el.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
        on = Math.abs(tx - x) + Math.abs(ty - y) > 0.05;
        if (on) requestAnimationFrame(step);
      };
      const go = (a, b) => { tx = a; ty = b; if (!on) { on = true; requestAnimationFrame(step); } };
      sec.addEventListener('pointermove', (e) => {
        if (calm.matches || e.pointerType !== 'mouse') return;
        go((0.5 - e.clientX / innerWidth) * 2 * d, Math.max(0, 0.5 - e.clientY / innerHeight) * d);
      });
      sec.addEventListener('pointerleave', () => go(0, 0));
    });
  }
})();
