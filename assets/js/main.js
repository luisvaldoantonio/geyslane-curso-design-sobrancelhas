/* ==========================================================================
   Geyslane Lopes — Curso de Design de Sobrancelhas · comportamento da página
   Sem intro de entrada: a primeira dobra carrega pronta. Animações só ao rolar.
   ========================================================================== */
(() => {
  'use strict';
  const C = window.SITE || {};
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  if (reduce) document.documentElement.classList.add('no-motion');

  /* ---------- links (WhatsApp / Instagram / ano) ---------- */
  const waURL = `https://wa.me/${C.WHATSAPP_NUMBER || '5588988813736'}?text=${encodeURIComponent(C.WHATSAPP_MSG || '')}`;
  $$('[data-wa]').forEach(a => { a.href = waURL; });
  if (C.INSTAGRAM) $$('[data-ig]').forEach(a => { a.href = C.INSTAGRAM; });
  $$('[data-year]').forEach(e => { e.textContent = new Date().getFullYear(); });

  /* ---------- Lenis (scroll suave) ---------- */
  let lenis = null;
  const startLenis = () => {
    if (reduce || typeof Lenis === 'undefined') return;
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    window.lenis = lenis;
    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  };

  /* âncoras com compensação do header */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    closeMenu();
    const y = el.getBoundingClientRect().top + scrollY - 40;
    if (lenis) lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ---------- header / progresso ---------- */
  const header = $('#header'), bar = $('.progress span');
  const onScroll = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    header?.classList.toggle('is-scrolled', y > 40);
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- menu mobile ---------- */
  const burger = $('.burger'), mob = $('#mobmenu');
  function closeMenu() { if (!mob) return; mob.classList.remove('is-open'); mob.setAttribute('aria-hidden', 'true'); burger?.setAttribute('aria-expanded', 'false'); lenis?.start(); }
  burger?.addEventListener('click', () => {
    const open = !mob.classList.contains('is-open');
    mob.classList.toggle('is-open', open); mob.setAttribute('aria-hidden', String(!open)); burger.setAttribute('aria-expanded', String(open));
    open ? lenis?.stop() : lenis?.start();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- brilho que segue o mouse (hero + cards) ---------- */
  const hero = $('.hero');
  if (fine && hero) hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    hero.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  }, { passive: true });
  if (fine) document.addEventListener('pointermove', e => {
    const c = e.target.closest?.('.glowcard'); if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* ---------- botões magnéticos ---------- */
  if (fine && !reduce) $$('.magnetic').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.18, y = (e.clientY - r.top - r.height / 2) * 0.3;
      b.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
  });

  /* ---------- VSL (YouTube só no clique) ---------- */
  const vslBtn = $('#vslPlay');
  let ytReady = null;
  const loadYT = () => ytReady || (ytReady = new Promise(res => {
    if (window.YT && YT.Player) return res();
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev && prev(); res(); };
    const t = document.createElement('script'); t.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(t);
  }));
  vslBtn?.addEventListener('click', async () => {
    if (!C.YOUTUBE_ID || vslBtn.classList.contains('is-loading')) return;
    vslBtn.classList.add('is-loading');
    const frame = $('.vsl__frame'), host = document.createElement('div'), slot = document.createElement('div');
    host.className = 'vsl__player'; host.appendChild(slot); frame.appendChild(host);
    let shown = false;
    const reveal = () => { if (shown) return; shown = true; host.classList.add('is-on'); vslBtn.style.opacity = '0'; setTimeout(() => vslBtn.remove(), 500); };
    try {
      await Promise.race([loadYT(), new Promise((_, rej) => setTimeout(rej, 6000))]);
      new YT.Player(slot, {
        videoId: C.YOUTUBE_ID, host: 'https://www.youtube-nocookie.com',
        playerVars: { autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1 },
        events: { onReady: e => { e.target.playVideo(); setTimeout(reveal, 400); }, onStateChange: e => { if (e.data === 1) reveal(); } }
      });
      setTimeout(reveal, 2500);
    } catch (err) {
      host.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${C.YOUTUBE_ID}?autoplay=1&rel=0&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Vídeo de apresentação do curso"></iframe>`;
      reveal();
    }
  });

  /* ---------- revelar ao rolar ---------- */
  const revealEls = $$('[data-reveal], [data-stagger], .hl');
  $$('[data-stagger]').forEach(g => [...g.children].forEach((c, i) => { c.style.transitionDelay = `${i * 90}ms`; }));
  if (reduce || !('IntersectionObserver' in window)) revealEls.forEach(el => el.classList.add('is-in'));
  else {
    const io = new IntersectionObserver(items => items.forEach(it => {
      if (!it.isIntersecting) return;
      it.target.classList.add('is-in');
      if (it.target.hasAttribute('data-stagger')) setTimeout(() => [...it.target.children].forEach(c => { c.style.transitionDelay = ''; }), 1600);
      io.unobserve(it.target);
    }), { rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(el => io.observe(el));
  }

  /* ---------- contadores ---------- */
  const counters = $$('[data-count]');
  const runCount = el => {
    const to = +el.dataset.count; if (to <= 1 || reduce) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1600;
    const step = now => { const p = clamp((now - t0) / dur, 0, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    el.textContent = '0'; requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver(items => items.forEach(it => { if (it.isIntersecting) { runCount(it.target); cio.unobserve(it.target); } }), { threshold: .6 });
    counters.forEach(c => cio.observe(c));
  }

  /* ---------- mapeamento interativo ---------- */
  const mapcard = $('#mapcard');
  const hairs = { L: $('#hairsL'), R: $('#hairsR') };
  let hairData = [], mapLocked = false, mapP = 0;
  const NS = 'http://www.w3.org/2000/svg';
  const bez = (t, a, c, b) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * c + t * t * b;
  if (mapcard) {
    // linha central da sobrancelha (início -> arco -> cauda)
    const P0 = [238, 160], P1 = [135, 105], P2 = [94, 157];
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const side of ['L', 'R']) {
      for (let i = 0; i < 95; i++) {
        const t = Math.pow(rnd(), .85);
        const x = bez(t, P0[0], P1[0], P2[0]), y = bez(t, P0[1], P1[1], P2[1]);
        const tx = 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]);
        const ty = 2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]);
        const tl = Math.hypot(tx, ty), ux = tx / tl, uy = ty / tl;
        const nx = -uy, ny = ux;
        const th = 17 * Math.pow(1 - t, .7) + 3;
        const off = (rnd() - .5) * th;
        const px = x + nx * off, py = y + ny * off;
        const k = clamp(t / .22, 0, 1);
        let dx = lerp(-.25, ux, k), dy = lerp(-1, uy - .35, k);
        const dl = Math.hypot(dx, dy); dx /= dl; dy /= dl;
        const target = Math.atan2(dy, dx), start = rnd() * Math.PI * 2;
        const len = 8 + rnd() * 7 * (1 - t * .5);
        const line = document.createElementNS(NS, 'line');
        hairs[side].appendChild(line);
        hairData.push({ line, px, py, target, start, len, sx: (rnd() - .5) * 46, sy: (rnd() - .5) * 46 });
      }
    }
    const drawHairs = p => {
      const e = 1 - Math.pow(1 - p, 3);
      for (const h of hairData) {
        let d = h.target - h.start; d = Math.atan2(Math.sin(d), Math.cos(d));
        const a = h.start + d * e;
        const x = h.px + h.sx * (1 - e), y = h.py + h.sy * (1 - e);
        h.line.setAttribute('x1', x.toFixed(1)); h.line.setAttribute('y1', y.toFixed(1));
        h.line.setAttribute('x2', (x + Math.cos(a) * h.len).toFixed(1)); h.line.setAttribute('y2', (y + Math.sin(a) * h.len).toFixed(1));
      }
    };
    const labels = { map: 'Mapeamento', design: 'Design', henna: 'Henna ombré' };
    const setMode = m => {
      mapcard.dataset.mode = m; $('#mapStep').textContent = labels[m];
      $$('.tab').forEach(t => { const on = t.dataset.mode === m; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on); });
    };
    $$('.tab').forEach(t => t.addEventListener('click', () => { mapLocked = true; setMode(t.dataset.mode); drawHairs(1); }));
    const updateMap = p => {
      mapP = p; drawHairs(clamp(p / .7, 0, 1));
      $('#mapBar').style.transform = `scaleX(${p})`;
      if (!mapLocked) setMode(p < .45 ? 'map' : p < .8 ? 'design' : 'henna');
    };
    window.__updateMap = updateMap;
    drawHairs(reduce ? 1 : 0);
    if (reduce) { updateMap(1); }
    // paquímetro segue o cursor
    const svg = $('.mapsvg'), cal = $('#caliper');
    if (fine) {
      svg.addEventListener('pointerenter', () => mapcard.classList.add('is-hover'));
      svg.addEventListener('pointerleave', () => mapcard.classList.remove('is-hover'));
      svg.addEventListener('pointermove', e => {
        const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        const p = pt.matrixTransform(svg.getScreenCTM().inverse());
        cal.setAttribute('transform', `translate(${p.x.toFixed(1)} ${(p.y - 26).toFixed(1)}) rotate(${((p.x - 300) / 300 * -10).toFixed(1)})`);
      });
    }
  }

  /* ---------- trilha do conteúdo ---------- */
  const blocks = $$('.block'), modLinks = $$('.mods__nav a[href^="#bloco"]');
  if (blocks.length && 'IntersectionObserver' in window) {
    const mio = new IntersectionObserver(items => items.forEach(it => {
      if (!it.isIntersecting) return;
      const i = blocks.indexOf(it.target);
      modLinks.forEach((a, k) => a.classList.toggle('is-on', k === i));
      $('#modNow').textContent = String(i + 1).padStart(2, '0');
      $('#modBar').style.transform = `scaleX(${(i + 1) / blocks.length})`;
    }), { rootMargin: '-45% 0px -50% 0px' });
    blocks.forEach(b => mio.observe(b));
  }

  /* ---------- portfólio: carrossel cilíndrico 3D ---------- */
  const caps = ['Design natural', 'Simetria', 'Leitura do rosto', 'Acabamento limpo', 'Proporção', 'Fio a fio', 'Henna na medida', 'Olhar valorizado'];
  const results = Array.from({ length: 16 }, (_, i) => ({ src: `assets/img/res-${String(i + 1).padStart(2, '0')}.webp`, sm: `assets/img/res-${String(i + 1).padStart(2, '0')}-sm.webp`, cap: caps[i % caps.length] }));
  const cyl = $('#cyl'), ring = $('#cylRing');
  if (cyl && ring) {
    const N = results.length, step = 360 / N;
    const cards = results.map((r, i) => {
      const f = document.createElement('figure'); f.className = 'cyl__card';
      f.innerHTML = `<img src="${r.sm}" data-full="${r.src}" alt="Resultado de design de sobrancelhas ${i + 1} — ${r.cap}" loading="lazy" draggable="false">`;
      ring.appendChild(f); return f;
    });
    const TILT = -6, DEPTH = .55, PARA = .3;
    let R = 0, rot = 0, target = 0, drag = false, lastX = 0, vel = 0, moved = 0, visible = false, hover = false;
    const layout = () => {
      const w = ring.offsetWidth, gap = Math.max(12, w * .11); R = Math.round((w + gap) / (2 * Math.tan(Math.PI / N)));
      cards.forEach((c, i) => { c.style.transform = `rotateY(${i * step}deg) translateZ(${R}px)`; });
    };
    layout(); addEventListener("resize", layout);
    const front = () => ((Math.round(-rot / step) % N) + N) % N;
    let lastFront = -1, tPrev = performance.now(), idle = 0;
    const tick = t => {
      const dt = Math.min(.05, (t - tPrev) / 1000); tPrev = t;
      if (visible) {
        if (!drag && !hover && !reduce) { idle += dt; if (idle > 2.4) { idle = 0; target = Math.round(target / step) * step - step; } } else idle = 0;
        rot = drag ? target : lerp(rot, target, 1 - Math.pow(.0009, dt));
        const lift = R * Math.sin(Math.abs(TILT) * Math.PI / 180);
        ring.style.transform = `translateY(${(-lift).toFixed(1)}px) translateZ(${-R}px) rotateX(${TILT}deg) rotateY(${rot}deg)`;
        cards.forEach((c, i) => {
          const rel = ((i * step + rot) % 360 + 360) % 360, rad = rel * Math.PI / 180, f = (Math.cos(rad) + 1) / 2;
          c.style.filter = `brightness(${(1 - DEPTH * (1 - f)).toFixed(3)})`;
          c.style.opacity = (.25 + .75 * f).toFixed(3);
          c.style.zIndex = Math.round(f * 100);
          c.style.setProperty("--px", (-Math.sin(rad) * PARA * 20).toFixed(2) + "%");
        });
        const fr = front();
        if (fr !== lastFront) { lastFront = fr; cards.forEach((c, i) => c.classList.toggle("is-front", i === fr)); $("#cylCap").textContent = results[fr].cap; }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    new IntersectionObserver(e => { visible = e[0].isIntersecting; }, { rootMargin: "100px" }).observe(cyl);
    cyl.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hover = true; });
    cyl.addEventListener("pointerleave", () => { hover = false; });
    cyl.addEventListener("pointerdown", e => { drag = true; moved = 0; vel = 0; lastX = e.clientX; target = rot; cyl.classList.add("is-drag"); cyl.setPointerCapture(e.pointerId); });
    cyl.addEventListener("pointermove", e => {
      if (!drag) return; const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
      vel = dx * (step / ring.offsetWidth) * 1.1; target += vel;
    });
    const end = e => {
      if (!drag) return; drag = false; cyl.classList.remove("is-drag");
      if (moved < 6) {
        const el = document.elementsFromPoint(e.clientX, e.clientY).find(n => n.classList?.contains("cyl__card"));
        if (el) { const i = cards.indexOf(el); if (i === front()) openLB(i); else { const a = -i * step; target = a + Math.round((rot - a) / 360) * 360; } }
      } else { target += vel * 8; target = Math.round(target / step) * step; }
    };
    cyl.addEventListener("pointerup", end); cyl.addEventListener("pointercancel", end);
    const go = d => { idle = 0; target = Math.round(target / step) * step + d * step; };
    $('#cylPrev').addEventListener('click', () => go(1));
    $('#cylNext').addEventListener('click', () => go(-1));
    cyl.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(1); if (e.key === 'ArrowRight') go(-1); if (e.key === 'Enter') openLB(front()); });
  }

  /* ---------- lightbox ---------- */
  const lb = $('#lightbox'); let lbI = 0;
  function openLB(i) {
    if (!lb) return; lbI = (i + results.length) % results.length;
    const r = results[lbI]; $('img', lb).src = r.src; $('img', lb).alt = r.cap; $('.lightbox__cap', lb).textContent = r.cap;
    lb.hidden = false; lenis?.stop(); $('.lightbox__close', lb).focus();
  }
  const closeLB = () => { lb.hidden = true; lenis?.start(); };
  if (lb) {
    $('.lightbox__close', lb).addEventListener('click', closeLB);
    $('.lightbox__nav--prev', lb).addEventListener('click', () => openLB(lbI - 1));
    $('.lightbox__nav--next', lb).addEventListener('click', () => openLB(lbI + 1));
    lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
    addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') closeLB(); if (e.key === 'ArrowLeft') openLB(lbI - 1); if (e.key === 'ArrowRight') openLB(lbI + 1); });
  }

  /* ---------- lupa ---------- */
  const lupa = $('#lupa'), lens = $('#lupaLens'), lImg = $('#lupaImg');
  if (lupa) {
    let z = 3;
    const place = e => {
      const r = lupa.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top;
      const nw = lImg.naturalWidth || 900, nh = lImg.naturalHeight || 1200;
      const s = Math.max(r.width / nw, r.height / nh), rw = nw * s, rh = nh * s, ox = (r.width - rw) / 2, oy = (r.height - rh) / 2;
      const L = lens.offsetWidth;
      lens.style.left = x + 'px'; lens.style.top = y + 'px';
      lens.style.backgroundImage = `url("${lImg.currentSrc || lImg.src}")`;
      lens.style.backgroundSize = `${rw * z}px ${rh * z}px`;
      lens.style.backgroundPosition = `${-((x - ox) * z - L / 2)}px ${-((y - oy) * z - L / 2)}px`;
    };
    lupa.addEventListener('pointerdown', e => { lupa.classList.add('is-on'); place(e); });
    lupa.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') lupa.classList.add('is-on'); if (lupa.classList.contains('is-on')) place(e); });
    lupa.addEventListener('pointerleave', () => lupa.classList.remove('is-on'));
    lupa.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') lupa.classList.remove('is-on'); });
    $$('.zooms button').forEach(b => b.addEventListener('click', () => { z = +b.dataset.z; $$('.zooms button').forEach(x => x.classList.toggle('is-on', x === b)); }));
    $$('.lupa__thumbs button').forEach(b => b.addEventListener('click', () => { lImg.src = b.dataset.src; $$('.lupa__thumbs button').forEach(x => x.classList.toggle('is-on', x === b)); }));
  }

  /* ---------- TrueFocus ---------- */
  const tf = $('#truefocus');
  if (tf) {
    const words = $$('.tf-word', tf), frame = $('.tf-frame', tf); let i = 0;
    const focus = () => {
      words.forEach((w, k) => w.classList.toggle('is-on', k === i));
      const w = words[i];
      Object.assign(frame.style, { left: w.offsetLeft + 'px', top: w.offsetTop + 'px', width: w.offsetWidth + 'px', height: w.offsetHeight + 'px' });
    };
    focus(); addEventListener('resize', focus);
    document.fonts?.ready.then(focus);
    if (!reduce) setInterval(() => { i = (i + 1) % words.length; focus(); }, 2000);
    words.forEach((w, k) => w.addEventListener('pointerenter', () => { i = k; focus(); }));
  }

  /* ---------- alunas: faixa arrastável ---------- */
  const track = $('#alTrack');
  if (track) {
    const figs = $$('figure', track); $('#alTot').textContent = String(figs.length).padStart(2, '0');
    const upd = () => {
      const max = track.scrollWidth - track.clientWidth; const p = max > 0 ? track.scrollLeft / max : 0;
      $('#alBar').style.transform = `scaleX(${Math.max(.08, p)})`;
      const w = figs[0].offsetWidth + parseFloat(getComputedStyle(track).columnGap || 16);
      $('#alNow').textContent = String(clamp(Math.round(track.scrollLeft / w) + 1, 1, figs.length)).padStart(2, '0');
    };
    track.addEventListener('scroll', upd, { passive: true }); upd();
    const by = d => track.scrollBy({ left: d * (figs[0].offsetWidth + 18), behavior: 'smooth' });
    $('#alPrev').addEventListener('click', () => by(-1)); $('#alNext').addEventListener('click', () => by(1));
    let down = false, sx = 0, sl = 0;
    track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = track.scrollLeft; track.classList.add('is-drag'); });
    addEventListener('pointermove', e => { if (down) track.scrollLeft = sl - (e.clientX - sx); });
    addEventListener('pointerup', () => { if (!down) return; down = false; track.classList.remove('is-drag'); });
  }

  /* ---------- CTA: parede de fotos ---------- */
  const wall = $('#ctaWall');
  if (wall) {
    const pool = [...results.map(r => r.sm), ...Array.from({ length: 11 }, (_, i) => `assets/img/aluna-${String(i + 1).padStart(2, '0')}-sm.webp`)];
    const cls = ['', 'cta__col--down', '', 'cta__col--down', 'cta__col--wide'];
    cls.forEach((c, ci) => {
      const imgs = Array.from({ length: 7 }, (_, k) => pool[(ci * 5 + k * 3) % pool.length]);
      const html = [...imgs, ...imgs].map(s => `<img src="${s}" alt="" loading="lazy">`).join('');
      wall.insertAdjacentHTML('beforeend', `<div class="cta__col ${c}"><div class="cta__strip">${html}</div></div>`);
    });
  }

  /* ---------- GSAP: animações ligadas ao scroll ---------- */
  const initGSAP = () => {
    if (!window.gsap || !window.ScrollTrigger) { if (mapcard && window.__updateMap) window.__updateMap(1); return; }
    gsap.registerPlugin(ScrollTrigger);
    if (reduce) return;
    // mapeamento nasce com o scroll
    if (mapcard) ScrollTrigger.create({ trigger: mapcard, start: () => innerWidth < 768 ? 'top 95%' : 'top 85%', end: () => innerWidth < 768 ? 'center 62%' : 'center 50%', invalidateOnRefresh: true, scrub: true, onUpdate: s => window.__updateMap(s.progress) });
    // palavras gigantes
    $$('.folder__ghost').forEach(g => gsap.fromTo(g, { yPercent: 28, opacity: .2 }, { yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: g.parentElement, start: 'top 95%', end: 'top 35%', scrub: true } }));
    gsap.fromTo('.final__word', { xPercent: -42 }, { xPercent: -58, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.vsl__ghost', { xPercent: 0 }, { xPercent: -12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    // foto da Geyslane
    gsap.fromTo('.about__img', { yPercent: 8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.about__media', start: 'top bottom', end: 'center center', scrub: true } });
    // certificado 3D
    gsap.fromTo('#cert', { rotateY: -30, rotateX: 16 }, { rotateY: -6, rotateX: 4, ease: 'none', scrollTrigger: { trigger: '.kit__visual', start: 'top bottom', end: 'center 40%', scrub: true } });
    // parede do CTA abre em zoom
    gsap.fromTo('#ctaWall', { scale: 1.25, opacity: .35 }, { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'top 20%', scrub: 1 } });
    // faixas de palavras com leve parallax
    $$('.words').forEach(w => gsap.fromTo(w.firstElementChild, { y: 24 }, { y: -24, ease: 'none', scrollTrigger: { trigger: w, start: 'top bottom', end: 'bottom top', scrub: true } }));
    addEventListener('load', () => ScrollTrigger.refresh());
  };

  const boot = () => { startLenis(); initGSAP(); };
  if (document.readyState === 'complete' || document.readyState === 'interactive') boot();
  else document.addEventListener('DOMContentLoaded', boot);
})();
