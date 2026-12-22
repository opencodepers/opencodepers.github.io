(function () {
  if (window.__meridianInit) return;
  window.__meridianInit = true;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const safe = (fn) => { try { return fn(); } catch { return null; } };
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const root = document.documentElement;
  const basePath = document.body.getAttribute('data-base') || './';
  const currentPage = document.body.getAttribute('data-page') || 'home';

  /* ------------------------------------------------------------------------
     1. THEME TOGGLE
     ------------------------------------------------------------------------ */
  const savedTheme = safe(() => localStorage.getItem('mer-theme')) || 'dark';
  root.setAttribute('data-theme', savedTheme);

  const themeBtn = $('#theme');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      safe(() => localStorage.setItem('mer-theme', next));
      toast(next === 'dark' ? 'Dark theme' : 'Light theme');
    });
  }

  /* ------------------------------------------------------------------------
     2. TOAST & COPY UTILITIES
     ------------------------------------------------------------------------ */
  function toast(msg) {
    const host = $('#toasts');
    if (!host) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    host.appendChild(el);
    setTimeout(() => {
      el.classList.add('out');
      setTimeout(() => el.remove(), 350);
    }, 2400);
  }
  window.merToast = toast;

  function copyText(text, msg) {
    const done = () => toast(msg || `Copied ${text}`);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, done);
    } else {
      done();
    }
  }

  $$('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      copyText(btn.getAttribute('data-copy'), btn.getAttribute('data-copy-msg'));
    });
  });

  /* ------------------------------------------------------------------------
     3. MOBILE MENU DRAWER
     ------------------------------------------------------------------------ */
  const menuBtn = $('#menu-btn');
  const mnav = $('#mnav');
  if (menuBtn && mnav) {
    const closeMenu = () => {
      mnav.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    };
    menuBtn.addEventListener('click', () => {
      const open = !mnav.classList.contains('open');
      mnav.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    $$('a', mnav).forEach((a) => a.addEventListener('click', closeMenu));
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mnav.classList.contains('open')) closeMenu();
    });
  }

  /* ------------------------------------------------------------------------
     4. COMMAND PALETTE
     ------------------------------------------------------------------------ */
  const modal = $('#modal');
  const pin = $('#pin');
  const plist = $('#plist');
  if (modal && pin && plist) {
    const items = [
      ['Home', basePath + 'index.html', 'page'],
      ['Projects', basePath + 'projects.html', 'page'],
      ['Stream — Procedural 3D SOP Workspace', basePath + 'projects/stream.html', 'shipped'],
      ['Grove — Procedural Tree & Plant Generator', basePath + 'projects/grove.html', 'active · v0.1.0'],
      ['OpenEmber — Real-time Smoke & Fire Simulator', 'https://opencodepers.github.io/openember/', 'live · v0.28.0'],
      ['Muslin — 3D Clothing Design & Cloth Simulation', 'https://opencodepers.github.io/muslin/', 'live · v1.8.0'],
      ['Gouge — 3D Sculpting Engine for Tens of Millions of Polygons', 'https://opencodepers.github.io/gouge/', 'live · v1.6.0'],
      ['Terrane — Free MIT Terrain Studio with Material Layers, glTF Scenes and Project Format v2', 'https://opencodepers.github.io/terrane/', 'live · v1.3.0'],
      ['Glaze — Procedural PBR Material Studio with .glaze Format v4, 116 Nodes, Graph Iteration, Pixel Scripting, Volumes and Queue Security, CLI & MCP', 'https://opencodepers.github.io/glaze/', 'live · v2.2.0'],
      ['About — cudic · Story, skills & timeline', basePath + 'about.html', 'page'],
      ['Connect — GitHub, Discord & Reddit', basePath + 'connect.html', 'page'],
      ['GitHub — github.com/opencodepers', 'https://github.com/opencodepers', 'external'],
      ['Discord — User 1553117800543821969', 'https://discord.com/users/1553117800543821969', 'external'],
      ['Reddit — u/STRIUDER', 'https://www.reddit.com/user/STRIUDER/', 'external'],
    ];

    let shown = items;
    let sel = 0;

    function render() {
      if (!shown.length) {
        plist.innerHTML = '<li style="padding:16px;color:var(--faint)">No matching pages or projects.</li>';
        return;
      }
      plist.innerHTML = shown
        .map((it, i) => {
          const ext = it[1].startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : '';
          return `<li><a href="${it[1]}"${ext} class="${i === sel ? 'sel' : ''}">${it[0]}<span>${it[2]}</span></a></li>`;
        })
        .join('');
      $$('a', plist).forEach((a) => a.addEventListener('click', closePal));
    }

    function openPal() {
      modal.classList.add('open');
      pin.value = '';
      shown = items;
      sel = 0;
      render();
      setTimeout(() => pin.focus(), 20);
    }

    function closePal() {
      modal.classList.remove('open');
    }

    $$('[data-open-pal]').forEach((b) => b.addEventListener('click', openPal));
    modal.addEventListener('mousedown', (e) => {
      if (e.target === modal) closePal();
    });
    pin.addEventListener('input', () => {
      const q = pin.value.trim().toLowerCase();
      shown = items.filter((i) => i[0].toLowerCase().includes(q) || i[2].toLowerCase().includes(q));
      sel = 0;
      render();
    });

    window.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        modal.classList.contains('open') ? closePal() : openPal();
        return;
      }
      if (!modal.classList.contains('open')) return;
      if (e.key === 'Escape') closePal();
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        sel = Math.min(sel + 1, shown.length - 1);
        render();
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        sel = Math.max(sel - 1, 0);
        render();
      }
      if (e.key === 'Enter' && shown[sel]) {
        const target = shown[sel][1];
        closePal();
        if (target.startsWith('http')) {
          window.open(target, '_blank', 'noopener,noreferrer');
        } else {
          window.location.href = target;
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. SCROLL-LINKED VERTICAL PROGRESS & REVEAL OBSERVERS
     ------------------------------------------------------------------------ */
  function updatePageScroll() {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const p = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
    root.style.setProperty('--scroll-p', p.toFixed(4));
  }
  window.addEventListener('scroll', updatePageScroll, { passive: true });
  window.addEventListener('resize', updatePageScroll, { passive: true });
  updatePageScroll();

  const rvEls = $$('.rv');
  if (rvEls.length) {
    if (reducedMotion() || !('IntersectionObserver' in window)) {
      rvEls.forEach((el) => el.classList.add('in'));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in');
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 }
      );
      rvEls.forEach((el) => io.observe(el));
    }
  }

  /* ------------------------------------------------------------------------
     6. PINNED VERTICAL-TO-HORIZONTAL SHOWCASE RAIL
     ------------------------------------------------------------------------ */
  $$('[data-h-pin]').forEach((section) => {
    const sticky = $('.h-pin-sticky', section);
    const viewport = $('.h-pin-viewport', section);
    const track = $('.h-pin-track', section);
    const cards = $$('.h-project-card', track);
    const prevBtn = $('[data-pin-prev]', section);
    const nextBtn = $('[data-pin-next]', section);
    const counter = $('[data-pin-counter]', section);

    if (!sticky || !viewport || !track || !cards.length) return;

    let maxTravel = 0;
    let activeIdx = 0;
    let targetX = 0;
    let currentX = 0;
    let rafPin = 0;

    function isDesktopPin() {
      return window.innerWidth >= 901 && !reducedMotion();
    }

    function tickPin() {
      rafPin = 0;
      if (!isDesktopPin()) return;
      const diff = targetX - currentX;
      if (Math.abs(diff) > 0.25) {
        currentX += diff * 0.22;
        track.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;
        rafPin = requestAnimationFrame(tickPin);
      } else {
        currentX = targetX;
        track.style.transform = `translate3d(${currentX.toFixed(1)}px, 0, 0)`;
      }
    }

    function measure() {
      if (!isDesktopPin()) {
        section.classList.remove('is-pinned');
        section.style.removeProperty('--pin-height');
        track.style.transform = '';
        currentX = 0;
        targetX = 0;
        return;
      }
      section.classList.add('is-pinned');
      const totalWidth = track.scrollWidth;
      const visibleWidth = viewport.clientWidth;
      maxTravel = Math.max(0, totalWidth - visibleWidth);
      const pinHeight = window.innerHeight + maxTravel;
      section.style.setProperty('--pin-height', `${Math.round(pinHeight)}px`);
      onScroll(true);
    }

    function setCounter(idx) {
      activeIdx = Math.max(0, Math.min(cards.length - 1, idx));
      if (counter) counter.textContent = `0${activeIdx + 1} / 0${cards.length}`;
      if (prevBtn) prevBtn.disabled = activeIdx === 0;
      if (nextBtn) nextBtn.disabled = activeIdx === cards.length - 1;
    }

    function onScroll(immediate) {
      if (!isDesktopPin()) return;
      const rect = section.getBoundingClientRect();
      const scrollable = section.offsetHeight - window.innerHeight;
      const raw = scrollable > 0 ? (-rect.top + 56) / scrollable : 0;
      const progress = Math.min(1, Math.max(0, raw));
      section.classList.toggle('is-scrubbing', progress > 0 && progress < 1);
      section.style.setProperty('--h-progress', progress.toFixed(4));
      targetX = -progress * maxTravel;
      if (immediate === true) {
        currentX = targetX;
        track.style.transform = `translate3d(${currentX.toFixed(1)}px, 0, 0)`;
      } else if (!rafPin) {
        rafPin = requestAnimationFrame(tickPin);
      }
      const idx = Math.round(progress * (cards.length - 1));
      setCounter(idx);
    }

    function jumpTo(idx) {
      const targetIdx = Math.max(0, Math.min(cards.length - 1, idx));
      if (!isDesktopPin()) {
        cards[targetIdx].scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', inline: 'start', block: 'nearest' });
        setCounter(targetIdx);
        return;
      }
      const scrollable = section.offsetHeight - window.innerHeight;
      const targetProgress = cards.length > 1 ? targetIdx / (cards.length - 1) : 0;
      const top = section.offsetTop - 56 + targetProgress * scrollable;
      window.scrollTo({ top, behavior: 'smooth' });
    }

    if (prevBtn) prevBtn.addEventListener('click', () => jumpTo(activeIdx - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => jumpTo(activeIdx + 1));

    viewport.addEventListener('scroll', () => {
      if (isDesktopPin()) return;
      const step = cards[0].offsetWidth + 16;
      const idx = step > 0 ? Math.round(viewport.scrollLeft / step) : 0;
      setCounter(idx);
    }, { passive: true });

    window.addEventListener('scroll', () => onScroll(false), { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();
    setCounter(0);
  });

  /* ------------------------------------------------------------------------
     7. HORIZONTAL DRAG / SNAP CAROUSELS
     ------------------------------------------------------------------------ */
  $$('[data-carousel]').forEach((wrap) => {
    const track = $('[data-carousel-track]', wrap);
    const prev = $('[data-carousel-prev]', wrap);
    const next = $('[data-carousel-next]', wrap);
    const counter = $('[data-carousel-counter]', wrap);
    const slides = $$('.h-slide', track);
    if (!track || !slides.length) return;

    let activeIdx = 0;

    function syncUi(idx) {
      activeIdx = Math.max(0, Math.min(slides.length - 1, idx));
      if (counter) {
        const cur = String(activeIdx + 1).padStart(2, '0');
        const tot = String(slides.length).padStart(2, '0');
        counter.textContent = `${cur} / ${tot}`;
      }
      slides.forEach((s, i) => s.classList.toggle('is-active', i === activeIdx));
      if (prev) prev.disabled = activeIdx <= 0;
      if (next) next.disabled = activeIdx >= slides.length - 1;
    }

    function updateFromScroll() {
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      if (maxScroll <= 4) {
        syncUi(activeIdx);
        return;
      }
      const step = (slides[0].offsetWidth || 360) + 18;
      let idx = Math.round(track.scrollLeft / step);
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) {
        idx = slides.length - 1;
      }
      syncUi(idx);
    }

    function goTo(idx) {
      const targetIdx = Math.max(0, Math.min(slides.length - 1, idx));
      syncUi(targetIdx);
      const slide = slides[targetIdx];
      if (!slide) return;
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      if (maxScroll > 4) {
        const left = Math.min(maxScroll, Math.max(0, slide.offsetLeft - track.offsetLeft));
        track.scrollTo({ left, behavior: reducedMotion() ? 'auto' : 'smooth' });
      }
    }

    if (prev) prev.addEventListener('click', () => goTo(activeIdx - 1));
    if (next) next.addEventListener('click', () => goTo(activeIdx + 1));
    track.addEventListener('scroll', updateFromScroll, { passive: true });
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(activeIdx + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(activeIdx - 1); }
    });

    let down = false;
    let startX = 0;
    let startLeft = 0;
    let moved = false;

    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      down = true;
      moved = false;
      startX = e.clientX;
      startLeft = track.scrollLeft;
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) moved = true;
      if (moved) track.scrollLeft = startLeft - dx;
    });
    window.addEventListener('pointerup', () => { down = false; });

    syncUi(0);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateFromScroll);
    window.addEventListener('resize', updateFromScroll, { passive: true });
  });

  /* ------------------------------------------------------------------------
     8. SEGMENTED CONTROLS + PROJECTS STATUS FILTER
     ------------------------------------------------------------------------ */
  $$('.seg').forEach((seg) => {
    const btns = $$('button', seg);
    const bg = $('.pillbg', seg);
    if (!btns.length || !bg) return;

    function place(b) {
      if (!b) return;
      bg.style.left = b.offsetLeft + 'px';
      bg.style.width = b.offsetWidth + 'px';
    }

    btns.forEach((b) => {
      b.addEventListener('click', () => {
        btns.forEach((x) => x.setAttribute('aria-selected', String(x === b)));
        place(b);
        const filterVal = b.getAttribute('data-filter');
        if (filterVal) applyProjectFilter(filterVal);
      });
    });

    const selected = $('[aria-selected="true"]', seg) || btns[0];
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => place(selected));
    place(selected);
    window.addEventListener('resize', () => place($('[aria-selected="true"]', seg)));
  });

  function applyProjectFilter(filterVal) {
    const rows = $$('[data-project-status]');
    rows.forEach((row) => {
      const status = row.getAttribute('data-project-status');
      const show = filterVal === 'all' || status === filterVal;
      row.hidden = !show;
    });
  }

  /* ------------------------------------------------------------------------
     9. STREAM 3D MOTION STAGE (DAMPED SPRING + CLICKY IMPULSE) & BLOCK WAVE
     ------------------------------------------------------------------------ */
  $$('.block-strip').forEach((strip) => {
    const links = $$('a.b-link', strip);
    links.forEach((link, idx) => {
      link.addEventListener('mouseenter', () => {
        if (reducedMotion()) return;
        links.forEach((sib, sIdx) => {
          const dist = Math.abs(sIdx - idx);
          setTimeout(() => {
            sib.classList.add('is-kicked');
            setTimeout(() => sib.classList.remove('is-kicked'), 240);
          }, dist * 45);
        });
      });
    });
  });

  $$('[data-stream-stage]').forEach((stage) => {
    const rig = $('.stream-rig', stage);
    if (!rig) return;

    const spring = {
      rx: 12, ry: -16, rz: 1,
      tx: 12, ty: -16, tz: 1,
      vx: 0, vy: 0, vz: 0,
      raf: 0,
    };

    function stepSpring() {
      spring.raf = 0;
      if (reducedMotion()) return;
      const k = 0.17;
      const d = 0.72;
      spring.vx = (spring.vx + (spring.tx - spring.rx) * k) * d;
      spring.vy = (spring.vy + (spring.ty - spring.ry) * k) * d;
      spring.vz = (spring.vz + (spring.tz - spring.rz) * 0.24) * 0.68;

      spring.rx += spring.vx;
      spring.ry += spring.vy;
      spring.rz += spring.vz;

      rig.style.setProperty('--rx', `${spring.rx.toFixed(2)}deg`);
      rig.style.setProperty('--ry', `${spring.ry.toFixed(2)}deg`);
      rig.style.setProperty('--rz', spring.rz.toFixed(4));

      const moving =
        Math.abs(spring.vx) > 0.02 ||
        Math.abs(spring.vy) > 0.02 ||
        Math.abs(spring.vz) > 0.001 ||
        Math.abs(spring.tx - spring.rx) > 0.05 ||
        Math.abs(spring.ty - spring.ry) > 0.05;
      if (moving) spring.raf = requestAnimationFrame(stepSpring);
    }

    function kickSpring(vx, vy, vz) {
      if (reducedMotion()) return;
      spring.vx += vx;
      spring.vy += vy;
      spring.vz += vz;
      if (!spring.raf) spring.raf = requestAnimationFrame(stepSpring);
    }

    stage.addEventListener('pointermove', (e) => {
      if (reducedMotion()) return;
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      spring.ty = nx * 30;
      spring.tx = -ny * 22;
      if (!spring.raf) spring.raf = requestAnimationFrame(stepSpring);
    });

    stage.addEventListener('pointerdown', (e) => {
      if (reducedMotion()) return;
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      kickSpring(-ny * 8, nx * 10, -0.055);
    });

    stage.addEventListener('pointerleave', () => {
      spring.tx = 12;
      spring.ty = -16;
      spring.tz = 1;
      if (!spring.raf) spring.raf = requestAnimationFrame(stepSpring);
    });

    const rootWrap = stage.closest('[data-stream-demo]') || document;
    $$('[data-stream-preset]', rootWrap).forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-stream-preset');
        if (mode === 'tilt') {
          spring.tx = 18;
          spring.ty = 24;
          kickSpring(2, 6, -0.045);
        } else if (mode === 'flat') {
          spring.tx = 0;
          spring.ty = 0;
          kickSpring(-3, 0, -0.05);
        } else {
          spring.tx = 12;
          spring.ty = -16;
          kickSpring(2, -5, -0.045);
        }
        if (reducedMotion()) {
          rig.style.setProperty('--rx', `${spring.tx}deg`);
          rig.style.setProperty('--ry', `${spring.ty}deg`);
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     10. LIVE GITHUB REPO STATUS, COMMIT EXPLAINER & IN-APP COMMIT INSPECTOR
     ------------------------------------------------------------------------ */
  const REPO_CONFIG = {
    Stream: {
      repo: 'opencodepers/Stream',
      label: 'Stream',
      pageUrl: 'projects/stream.html',
      badgeClass: 'g',
      statusText: 'Shipped · Active',
      accentVar: 'var(--accent-stream)',
      fallbackMeta: { language: 'Rust', stargazers_count: 5, pushed_at: '2026-12-13T12:20:25Z', license: { spdx_id: 'MIT' } },
      fallbackCommits: [
        {
          sha: 'd15b2b6',
          date: '2026-12-13T12:17:55Z',
          message: 'Add checked-in screenshots of every pane at 1440x900\n\nGenerated with --ui-shot for sop, dop, pop, fem, vop, chop, lop, cop, mat, top, main, and viewport. No layout faults found on review.',
          stats: { additions: 312, deletions: 14 },
          files: [
            { filename: 'docs/ui-shots/viewport_1440x900.png', status: 'added', additions: 120, deletions: 0 },
            { filename: 'docs/ui-shots/sop_pane_1440x900.png', status: 'added', additions: 108, deletions: 0 },
            { filename: 'crates/stream-app/src/shot_manifest.rs', status: 'modified', additions: 84, deletions: 14 },
          ],
        },
        {
          sha: '5ced387',
          date: '2026-12-13T12:17:50Z',
          message: 'Add offscreen UI shots for every pane\n\nAdd a software rasteriser that draws the real pane code without a window or GPU, plus a demo app, shot names for all twenty panes, and the --ui-shot flag.',
          stats: { additions: 428, deletions: 22 },
          files: [
            { filename: 'crates/stream-ui/src/offscreen.rs', status: 'added', additions: 274, deletions: 0 },
            { filename: 'crates/stream-app/src/cli.rs', status: 'modified', additions: 96, deletions: 14 },
            { filename: 'crates/stream-ui/src/panes.rs', status: 'modified', additions: 58, deletions: 8 },
          ],
        },
        {
          sha: '8c3504d',
          date: '2026-12-12T21:56:03Z',
          message: 'Add the TOP network: work items, twelve scheduling nodes, a dependency-ordered local queue with a file cache, and eighteen tests for order, cache and failures.',
          stats: { additions: 640, deletions: 35 },
          files: [
            { filename: 'crates/stream-top/src/scheduler.rs', status: 'added', additions: 390, deletions: 0 },
            { filename: 'crates/stream-top/src/cache.rs', status: 'added', additions: 142, deletions: 0 },
            { filename: 'crates/stream-top/tests/order.rs', status: 'added', additions: 108, deletions: 35 },
          ],
        },
        {
          sha: 'cba2903',
          date: '2026-12-12T21:16:39Z',
          message: 'Document the material and shader system and move four material parity rows to Done, with the shading scenarios as proof.',
          stats: { additions: 186, deletions: 41 },
          files: [
            { filename: 'docs/materials-and-shaders.md', status: 'modified', additions: 144, deletions: 29 },
            { filename: 'docs/parity-matrix.md', status: 'modified', additions: 42, deletions: 12 },
          ],
        },
      ],
    },
    grove: {
      repo: 'opencodepers/grove',
      label: 'Grove',
      pageUrl: 'projects/grove.html',
      badgeClass: 'g',
      statusText: 'Active · v0.1.0',
      accentVar: 'var(--accent-grove)',
      fallbackMeta: { language: 'Rust', stargazers_count: 0, pushed_at: '2026-12-12T13:36:41Z', license: { spdx_id: 'MIT' } },
      fallbackCommits: [
        {
          sha: '11930ec',
          date: '2026-12-12T13:36:41Z',
          message: 'Grove v0.1.0 — import: mesh builders and the node graph',
          stats: { additions: 518, deletions: 24 },
          files: [
            { filename: 'src/mesh/trunk_builder.rs', status: 'added', additions: 248, deletions: 0 },
            { filename: 'src/mesh/branch_builder.rs', status: 'added', additions: 176, deletions: 12 },
            { filename: 'src/graph/node_editor.rs', status: 'modified', additions: 94, deletions: 12 },
          ],
        },
        {
          sha: '073a737',
          date: '2026-12-12T13:36:07Z',
          message: 'Grove v0.1.0 — import: parameters, mesh builders and the node graph',
          stats: { additions: 384, deletions: 18 },
          files: [
            { filename: 'src/params/growth.rs', status: 'added', additions: 210, deletions: 0 },
            { filename: 'src/graph/wiring.rs', status: 'modified', additions: 174, deletions: 18 },
          ],
        },
        {
          sha: '231762c',
          date: '2026-12-12T13:34:11Z',
          message: 'Grove v0.1.0 — import: core, camera and tree module roots',
          stats: { additions: 264, deletions: 10 },
          files: [
            { filename: 'src/core/mod.rs', status: 'added', additions: 92, deletions: 0 },
            { filename: 'src/camera/orbit.rs', status: 'added', additions: 112, deletions: 6 },
            { filename: 'src/tree/mod.rs', status: 'added', additions: 60, deletions: 4 },
          ],
        },
        {
          sha: 'f2ac287',
          date: '2026-12-12T13:34:07Z',
          message: 'Grove v0.1.0 — import: scene format and LOD settings',
          stats: { additions: 192, deletions: 8 },
          files: [
            { filename: 'src/scene/format.rs', status: 'added', additions: 118, deletions: 4 },
            { filename: 'src/scene/lod.rs', status: 'added', additions: 74, deletions: 4 },
          ],
        },
      ],
    },
    openember: {
      repo: 'opencodepers/openember',
      label: 'OpenEmber',
      pageUrl: 'https://opencodepers.github.io/openember/',
      badgeClass: 'e',
      statusText: 'Live · v0.28.0',
      accentVar: 'var(--accent-ember)',
      fallbackMeta: { language: 'Rust', stargazers_count: 159, pushed_at: '2026-12-22T05:25:26Z', license: { spdx_id: 'MIT' } },
      fallbackCommits: [
        {
          sha: '12dd07b',
          date: '2026-12-22T05:25:22Z',
          message: 'feat(release): OpenEmber 0.28.0 with linked Shape puffs, Force Mode and full particle force math, live channel preview\n\n- Particle Emitter spawns from the Shape node linked to its Shape pin (any primitive or mesh, placement, rotation, scale, surface or volume), and the Shape tab shows the linked Shape and hides unused fallback rows.\n- Every Force node has EmberGen\'s Mode (Volume, Particles, Both; default Both), the solver and particle flight gate on it, and Line, Toroidal, Vector Field and Vorticles run the solver\'s math on puffs.\n- The Preview tab shows live Density, Temperature and Velocity channel tiles with toggles and maxima.\n- Fresh Primer dark/light preview screenshots, fresh showcase renders for all eight sample scenes, docs, version 0.28.0.',
          stats: { additions: 1920, deletions: 108 },
          files: [
            { filename: 'CHANGELOG.md', status: 'modified', additions: 72, deletions: 0 },
            { filename: 'Cargo.lock', status: 'modified', additions: 12, deletions: 12 },
            { filename: 'Cargo.toml', status: 'modified', additions: 1, deletions: 1 },
          ],
        },
        {
          sha: '4781e49',
          date: '2026-12-21T19:00:43Z',
          message: 'feat(release): OpenEmber 0.27.0 with wider OpenVDB, coarse-first 256³ projection, cinematic presets and usable export\n\nShip velocity and level-set VDB support, Zip/Blosc write and writes up to 256³; a coarse-first pressure projection at 64³ and above measured 12.0 percent faster on software Vulkan at 256³; three cinematic presets with saved cameras and rendered previews; PNG sequence and ffmpeg MP4 export with a launch-clip recipe; and fresh Primer dark/light Export screenshots. Bump to 0.27.0 with docs, samples and tests.',
          stats: { additions: 4327, deletions: 322 },
          files: [
            { filename: 'CHANGELOG.md', status: 'modified', additions: 74, deletions: 0 },
            { filename: 'Cargo.lock', status: 'modified', additions: 12, deletions: 12 },
            { filename: 'Cargo.toml', status: 'modified', additions: 1, deletions: 1 },
          ],
        },
        {
          sha: '17d1135',
          date: '2026-12-21T00:49:34Z',
          message: 'fix(solver): copy advected fields back into stable state buffers\n\nRestore collider, force, injection and field passes that hold prebuilt bind groups: the state buffers must keep their identity, so each advection pass copies its scratch output back. Re-measure the A/B against the v0.25.0 CLI: median 9434.0 to 9096.9 ms (3.8 percent), CPU 75.28 to 70.26 s (6.7 percent) on nzbbxdksu8 with lavapipe. Update release docs and the changelog typo.',
          stats: { additions: 98, deletions: 78 },
          files: [
            { filename: 'CHANGELOG.md', status: 'modified', additions: 9, deletions: 8 },
            { filename: 'README.md', status: 'modified', additions: 1, deletions: 1 },
            { filename: 'crates/openember-gpu/src/solver/mod.rs', status: 'modified', additions: 33, deletions: 18 },
          ],
        },
        {
          sha: '6db707b',
          date: '2026-12-21T00:22:11Z',
          message: 'feat(release): OpenEmber 0.26.0 with interactive flow, device benchmark JSON, real OpenVDB and faster 256³ solver\n\nShip the interactive scrubbing/pause/step and render-scale preferences, trustworthy benchmark --device --json adapter record, real OpenVDB density/temperature read and write with sample, and solver passes that ping-pong fields, fuse the gradient and scalar step and clamp boundaries in place.',
          stats: { additions: 2908, deletions: 239 },
          files: [
            { filename: 'CHANGELOG.md', status: 'modified', additions: 80, deletions: 0 },
            { filename: 'Cargo.lock', status: 'modified', additions: 12, deletions: 12 },
            { filename: 'Cargo.toml', status: 'modified', additions: 1, deletions: 1 },
          ],
        },
      ],
    },
    muslin: {
      repo: 'opencodepers/muslin',
      label: 'Muslin',
      pageUrl: 'https://opencodepers.github.io/muslin/',
      badgeClass: 'm',
      statusText: 'Live · v1.8.0',
      accentVar: 'var(--accent-muslin)',
      fallbackMeta: { language: 'Rust', stargazers_count: 0, pushed_at: '2026-12-22T15:05:18Z', license: { spdx_id: 'MIT' } },
      fallbackCommits: [
        {
          sha: '07b5721',
          date: '2026-12-22T15:02:34Z',
          message: 'ci: remove temporary Windows diagnostic workflows',
          stats: { additions: 0, deletions: 86 },
          files: [
            { filename: '.github/workflows/apply-win-stack-fix.yml', status: 'removed', additions: 0, deletions: 64 },
            { filename: '.github/workflows/debug-win.yml', status: 'removed', additions: 0, deletions: 22 },
          ],
        },
        {
          sha: '6d109d4',
          date: '2026-12-22T15:02:10Z',
          message: 'fix(cli): run main on a 16 MB stack thread',
          stats: { additions: 18, deletions: 1 },
          files: [
            { filename: 'crates/muslin-cli/src/main.rs', status: 'modified', additions: 18, deletions: 1 },
          ],
        },
        {
          sha: '7762e38',
          date: '2026-12-22T15:01:54Z',
          message: 'ci: fix workflow YAML',
          stats: { additions: 2, deletions: 44 },
          files: [
            { filename: '.github/workflows/debug-win.yml', status: 'modified', additions: 2, deletions: 44 },
          ],
        },
        {
          sha: 'fdd2e49',
          date: '2026-12-22T14:59:58Z',
          message: 'ci: apply Windows CLI stack fix via registered workflow',
          stats: { additions: 52, deletions: 13 },
          files: [
            { filename: '.github/workflows/debug-win.yml', status: 'modified', additions: 52, deletions: 13 },
          ],
        },
      ],
    },
      gouge: {
        repo: 'opencodepers/gouge',
        label: 'Gouge',
        pageUrl: 'https://opencodepers.github.io/gouge/',
        badgeClass: 'gouge',
        statusText: 'Live · v1.6.0',
        accentVar: 'var(--accent-gouge)',
        fallbackMeta: { language: 'Rust', stargazers_count: 1, pushed_at: '2026-12-22T12:00:30Z', license: { spdx_id: 'MIT' } },
        fallbackCommits: [
          {
            sha: '44474e6',
            date: '2026-12-22T11:57:08Z',
            message: 'Add bundled fonts and showcase renders from the engine and editor',
            stats: { additions: 0, deletions: 0 },
            files: [
              { filename: 'assets/showcase/v15-editor-shell-dark.png', status: 'modified', additions: 0, deletions: 0 },
              { filename: 'assets/showcase/v15-editor-shell-light.png', status: 'modified', additions: 0, deletions: 0 },
              { filename: 'assets/showcase/v16-bake-baked.png', status: 'added', additions: 0, deletions: 0 },
            ],
          },
          {
            sha: '2dd400a',
            date: '2026-12-22T11:53:36Z',
            message: 'Showcase: render the v1.6.0 images after the v1.5.0 set',
            stats: { additions: 2, deletions: 0 },
            files: [
              { filename: '.github/workflows/showcase.yml', status: 'modified', additions: 2, deletions: 0 },
            ],
          },
          {
            sha: 'e70c6a3',
            date: '2026-12-22T11:49:43Z',
            message: 'Gouge v1.6.0: clip-curve dabs, bake keeping levels, shell copies and multi-ray thickness, docs, tests and scripts',
            stats: { additions: 2942, deletions: 212 },
            files: [
              { filename: 'Cargo.lock', status: 'modified', additions: 6, deletions: 6 },
              { filename: 'Cargo.toml', status: 'modified', additions: 5, deletions: 5 },
              { filename: 'README.md', status: 'modified', additions: 59, deletions: 21 },
            ],
          },
          {
            sha: 'b0ba6ad',
            date: '2026-12-22T10:45:02Z',
            message: 'Add bundled fonts and showcase renders from the engine and editor',
            stats: { additions: 0, deletions: 0 },
            files: [
              { filename: 'assets/showcase/editor.png', status: 'modified', additions: 0, deletions: 0 },
              { filename: 'assets/showcase/insert-mesh.png', status: 'modified', additions: 0, deletions: 0 },
              { filename: 'assets/showcase/mask-overlay.png', status: 'modified', additions: 0, deletions: 0 },
            ],
          },
        ],
      },
      terrane: {
        repo: 'opencodepers/terrane',
        label: 'Terrane',
        pageUrl: 'https://opencodepers.github.io/terrane/',
        badgeClass: 'terrane',
        statusText: 'Live · v1.3.0',
        accentVar: 'var(--accent-terrane)',
        fallbackMeta: { language: 'Rust', stargazers_count: 0, pushed_at: '2026-12-21T02:39:50Z', license: { spdx_id: 'MIT' } },
        fallbackCommits: [
          {
            sha: '03ffc8b',
            date: '2026-12-21T02:39:50Z',
            message: 'Pin Homebrew and Scoop archives to v1.3.0 release sha256',
            stats: { additions: 8, deletions: 8 },
            files: [
              { filename: 'packaging/homebrew/terrane.rb', status: 'modified', additions: 4, deletions: 4 },
              { filename: 'packaging/scoop/terrane.json', status: 'modified', additions: 4, deletions: 4 },
            ],
          },
          {
            sha: '85a317a',
            date: '2026-12-21T02:35:43Z',
            message: 'Update lockfile and showcase renders from the release binary',
            stats: { additions: 0, deletions: 0 },
            files: [
              { filename: 'examples/renders/editor-full-node-set.png', status: 'modified', additions: 0, deletions: 0 },
              { filename: 'examples/renders/editor-graph.png', status: 'modified', additions: 0, deletions: 0 },
              { filename: 'examples/renders/editor-light.png', status: 'modified', additions: 0, deletions: 0 },
            ],
          },
          {
            sha: '04bdcca',
            date: '2026-12-21T02:28:44Z',
            message: 'Remove one-time tag fix workflow for v1.3.0',
            stats: { additions: 0, deletions: 25 },
            files: [
              { filename: '.github/workflows/fix-tag.yml', status: 'removed', additions: 0, deletions: 25 },
            ],
          },
          {
            sha: 'fe3002b',
            date: '2026-12-21T02:28:07Z',
            message: 'Add one-time tag fix workflow for v1.3.0',
            stats: { additions: 25, deletions: 0 },
            files: [
              { filename: '.github/workflows/fix-tag.yml', status: 'added', additions: 25, deletions: 0 },
            ],
          },
        ],
      },
      glaze: {
        repo: 'opencodepers/glaze',
        label: 'Glaze',
        pageUrl: 'https://opencodepers.github.io/glaze/',
        badgeClass: 'glaze',
        statusText: 'Live · v2.2.0',
        accentVar: 'var(--accent-glaze)',
        fallbackMeta: { language: 'Rust', stargazers_count: 0, pushed_at: '2026-12-22T12:10:36Z', license: { spdx_id: 'MIT' } },
        fallbackCommits: [
          {
            sha: 'ae455c7',
            date: '2026-12-22T12:10:25Z',
            message: 'ci: remove temporary v2.2.0 sync workflow',
            stats: { additions: 0, deletions: 23 },
            files: [
              { filename: '.github/workflows/sync.yml', status: 'removed', additions: 0, deletions: 23 },
            ],
          },
          {
            sha: '79f3da4',
            date: '2026-12-22T12:09:23Z',
            message: 'test: make queue security refusal tests deterministic',
            stats: { additions: 21, deletions: 13 },
            files: [
              { filename: 'crates/glaze-core/tests/v220_queue_security.rs', status: 'modified', additions: 21, deletions: 13 },
            ],
          },
          {
            sha: '150bf8b',
            date: '2026-12-22T12:09:35Z',
            message: 'ci: temporary v2.2.0 sync workflow for test fix',
            stats: { additions: 23, deletions: 0 },
            files: [
              { filename: '.github/workflows/sync.yml', status: 'added', additions: 23, deletions: 0 },
            ],
          },
          {
            sha: 'd9540f3',
            date: '2026-12-22T12:03:24Z',
            message: 'chore: v2.2.0 screenshots',
            stats: { additions: 0, deletions: 0 },
            files: [
              { filename: 'assets/screenshots/curve-editor-dark.png', status: 'modified', additions: 0, deletions: 0 },
              { filename: 'assets/screenshots/curve-editor-light.png', status: 'modified', additions: 0, deletions: 0 },
              { filename: 'assets/screenshots/displaced-preview-dark.png', status: 'modified', additions: 0, deletions: 0 },
            ],
          },
        ],
      },
    };

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatRelTime(iso) {
    if (!iso) return 'recently';
    const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
    if (diffSec < 60) return 'just now';
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days}d ago`;
    return new Date(iso).toLocaleDateString('en-GB', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function formatAbsTime(iso) {
    if (!iso) return '';
    return new Date(iso).toLocaleString('en-GB', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  function explainCommit(rawMsg, repoKey) {
    const cleanLines = String(rawMsg || '')
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('Generated with') && !l.startsWith('Co-Authored-By:') && !l.startsWith('🤖'));
    const title = cleanLines[0] || 'Repository update';
    const fullBody = cleanLines
      .slice(1)
      .join(' ')
      .replace(/\s*Generated with[\s\S]*$/i, '')
      .trim();

    if (fullBody) {
      const firstSentence = fullBody.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ');
      return { title, summary: firstSentence, notes: fullBody };
    }
    const lower = title.toLowerCase();
    const repoLabel = REPO_CONFIG[repoKey]?.label || repoKey;
    if (repoKey === 'grove' && lower.includes('mesh builders')) {
      const s = 'Brings in the procedural trunk/branch mesh generation pipeline and the interactive node graph wiring for Grove v0.1.0.';
      return { title, summary: s, notes: s };
    }
    if (repoKey === 'grove' && lower.includes('parameters')) {
      const s = 'Imports adjustable growth parameters alongside mesh builders so tree structure updates directly from graph values.';
      return { title, summary: s, notes: s };
    }
    if (repoKey === 'grove' && lower.includes('camera')) {
      const s = 'Sets up the core application roots, 3D viewport camera controls, and tree data model modules.';
      return { title, summary: s, notes: s };
    }
    if (repoKey === 'grove' && lower.includes('scene format')) {
      const s = 'Adds serialised scene file structure and level-of-detail (LOD) configuration for real-time plant previews.';
      return { title, summary: s, notes: s };
    }
    if (lower.includes('merge')) {
      const s = `Syncs recent branch changes cleanly into ${repoLabel}'s main history.`;
      return { title, summary: s, notes: s };
    }
    const stripped = title.replace(/^[a-z]+(\([^)]+\))?:\s*/i, '');
    const m = stripped.match(/^(Add|Fix|Update|Send|Move|Remove|Refactor|Document|Implement|Improve|Clean|Enable|Support)\s+(.+)$/i);
    if (m) {
      const verbMap = {
        add: 'Introduces',
        fix: 'Resolves an issue with',
        update: 'Updates',
        send: 'Routes',
        move: 'Reorganises',
        remove: 'Cleans up and removes',
        refactor: 'Restructures',
        document: 'Documents',
        implement: 'Implements',
        improve: 'Refines',
        clean: 'Tidies up',
        enable: 'Enables',
        support: 'Adds support for',
      };
      const lead = verbMap[m[1].toLowerCase()] || 'Updates';
      const detail = m[2].replace(/\.$/, '');
      const s = `${lead} ${detail} inside ${repoLabel}.`;
      return { title, summary: s, notes: s };
    }
    const fallbackNote = `${stripped.replace(/\.$/, '')} — committed to ${repoLabel} on GitHub.`;
    return { title, summary: fallbackNote, notes: fallbackNote };
  }

  async function fetchRepoLive(key) {
    const cfg = REPO_CONFIG[key];
    if (!cfg) return null;
    const cacheKey = `gh-cache-v2-${key}`;
    const cached = safe(() => JSON.parse(sessionStorage.getItem(cacheKey) || 'null'));
    if (cached && Date.now() - cached.ts < 5 * 60 * 1000) {
      return { ...cached.data, source: 'live-cached' };
    }

    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4500);
      const [metaRes, commitsRes] = await Promise.all([
        fetch(`https://api.github.com/repos/${cfg.repo}`, { headers: { Accept: 'application/vnd.github+json' }, signal: ctrl.signal }),
        fetch(`https://api.github.com/repos/${cfg.repo}/commits?per_page=5`, { headers: { Accept: 'application/vnd.github+json' }, signal: ctrl.signal }),
      ]);
      clearTimeout(timer);
      if (!metaRes.ok || !commitsRes.ok) throw new Error('GitHub API limit');
      const meta = await metaRes.json();
      const rawCommits = await commitsRes.json();
      const commits = Array.isArray(rawCommits)
        ? rawCommits.map((c) => ({
            sha: String(c.sha || '').slice(0, 7),
            fullSha: String(c.sha || ''),
            date: c.commit?.author?.date || meta.pushed_at,
            message: c.commit?.message || 'Commit update',
            url: c.html_url || `https://github.com/${cfg.repo}/commit/${c.sha}`,
          }))
        : [];
      const data = { meta, commits };
      safe(() => sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data })));
      return { ...data, source: 'live' };
    } catch {
      return {
        meta: cfg.fallbackMeta,
        commits: cfg.fallbackCommits.map((c) => ({
          ...c,
          fullSha: c.sha,
          url: `https://github.com/${cfg.repo}/commit/${c.sha}`,
        })),
        source: 'snapshot',
      };
    }
  }

  /* In-App Tactile Commit Inspector Drawer */
  const commitInspector = (() => {
    let modal = null;
    let bodyEl = null;
    let counterEl = null;
    let prevBtn = null;
    let nextBtn = null;
    let accentBar = null;
    let activeList = [];
    let activeIdx = 0;
    let lastFocus = null;
    const detailCache = new Map();

    function ensureDom() {
      if (modal) return;
      modal = document.createElement('div');
      modal.className = 'commit-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-label', 'Commit inspector');
      modal.innerHTML = `
        <div class="commit-sheet">
          <div class="commit-sheet-accent" data-ci-accent></div>
          <div class="commit-sheet-bar">
            <div style="display:flex;align-items:center;gap:10px">
              <span class="label">Commit Inspector</span>
              <span class="h-pin-counter" data-ci-counter>01 / 01</span>
            </div>
            <div class="commit-stage-controls">
              <button class="icon-btn" type="button" data-ci-prev aria-label="Previous commit" style="width:34px;height:34px">←</button>
              <button class="icon-btn" type="button" data-ci-next aria-label="Next commit" style="width:34px;height:34px">→</button>
              <button class="tbtn" type="button" data-ci-close aria-label="Close commit inspector">Close · Esc</button>
            </div>
          </div>
          <div class="commit-sheet-body" data-ci-body></div>
          <div class="commit-sheet-foot" data-ci-foot></div>
        </div>
      `;
      document.body.appendChild(modal);

      bodyEl = $('[data-ci-body]', modal);
      counterEl = $('[data-ci-counter]', modal);
      prevBtn = $('[data-ci-prev]', modal);
      nextBtn = $('[data-ci-next]', modal);
      accentBar = $('[data-ci-accent]', modal);

      $('[data-ci-close]', modal).addEventListener('click', close);
      modal.addEventListener('click', (e) => {
        if (e.target === modal) close();
      });
      prevBtn.addEventListener('click', () => step(-1));
      nextBtn.addEventListener('click', () => step(1));

      document.addEventListener('keydown', (e) => {
        if (!modal.classList.contains('open')) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          close();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          step(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          step(1);
        }
      });
    }

    async function hydrateLiveDiff(item) {
      const key = `${item.repo}:${item.fullSha || item.sha}`;
      if (detailCache.has(key)) return detailCache.get(key);
      const cached = safe(() => JSON.parse(sessionStorage.getItem(`gh-commit-${key}`) || 'null'));
      if (cached) {
        detailCache.set(key, cached);
        return cached;
      }
      if (!item.fullSha || item.fullSha.length < 12) return null;
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 3500);
        const res = await fetch(`https://api.github.com/repos/${item.repo}/commits/${item.fullSha}`, {
          headers: { Accept: 'application/vnd.github+json' },
          signal: ctrl.signal,
        });
        clearTimeout(t);
        if (!res.ok) return null;
        const json = await res.json();
        const detail = {
          stats: json.stats || null,
          files: Array.isArray(json.files)
            ? json.files.slice(0, 8).map((f) => ({
                filename: f.filename,
                status: f.status,
                additions: f.additions || 0,
                deletions: f.deletions || 0,
              }))
            : [],
        };
        detailCache.set(key, detail);
        safe(() => sessionStorage.setItem(`gh-commit-${key}`, JSON.stringify(detail)));
        return detail;
      } catch {
        return null;
      }
    }

    function renderDiffHtml(item) {
      const stats = item.stats || { additions: 0, deletions: 0 };
      const files = Array.isArray(item.files) ? item.files : [];
      const totalChanges = Math.max(1, (stats.additions || 0) + (stats.deletions || 0));
      const addPct = Math.round(((stats.additions || 0) / totalChanges) * 100);
      const delPct = 100 - addPct;

      return `
        ${(stats.additions || stats.deletions || files.length) ? `
          <div class="commit-diff-bar">
            <div class="commit-diff-head">
              <span>${files.length || 1} file${files.length === 1 ? '' : 's'} touched</span>
              <span style="display:flex;gap:12px">
                <span style="color:var(--accent-grove)" data-count-to="${stats.additions || 0}" data-count-prefix="+" data-count-suffix=" additions">+${stats.additions || 0} additions</span>
                <span style="color:var(--accent-ember)" data-count-to="${stats.deletions || 0}" data-count-prefix="−" data-count-suffix=" deletions">−${stats.deletions || 0} deletions</span>
              </span>
            </div>
            <div class="commit-diff-track" aria-hidden="true">
              <div class="commit-diff-add" style="width:${addPct}%"></div>
              <div class="commit-diff-del" style="width:${delPct}%"></div>
            </div>
          </div>
        ` : ''}

        ${files.length ? `
          <div>
            <span class="label" style="display:block;margin-bottom:8px">Changed Files</span>
            <div class="commit-files">
              ${files.map((f, idx) => `
                <div class="commit-file-row" style="--row-i:${idx}">
                  <span class="commit-file-path">${escapeHtml(f.filename)}</span>
                  <span style="color:var(--faint);text-transform:uppercase;font-size:11px">${escapeHtml(f.status)}</span>
                  <span class="commit-file-stat">
                    <span style="color:var(--accent-grove)">+${f.additions}</span>
                    <span style="color:var(--accent-ember)">−${f.deletions}</span>
                  </span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      `;
    }

    function animateDiffNumbers(rootEl) {
      if (!rootEl || reducedMotion()) return;
      $$('[data-count-to]', rootEl).forEach((el) => {
        const target = Number(el.getAttribute('data-count-to') || 0);
        const prefix = el.getAttribute('data-count-prefix') || '';
        const suffix = el.getAttribute('data-count-suffix') || '';
        if (!target) return;
        const start = performance.now();
        const dur = 340;
        function tick(now) {
          const t = Math.min(1, (now - start) / dur);
          const ease = 1 - Math.pow(1 - t, 3);
          el.textContent = `${prefix}${Math.round(target * ease)}${suffix}`;
          if (t < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }

    function render(item, dir) {
      if (!item) return;
      if (accentBar) accentBar.style.background = item.accentVar;
      if (bodyEl) bodyEl.style.setProperty('--commit-accent', item.accentVar);
      if (counterEl) {
        const cur = String(activeIdx + 1).padStart(2, '0');
        const tot = String(activeList.length).padStart(2, '0');
        counterEl.textContent = `${cur} / ${tot}`;
      }
      if (prevBtn) prevBtn.disabled = activeList.length <= 1;
      if (nextBtn) nextBtn.disabled = activeList.length <= 1;

      const footEl = $('[data-ci-foot]', modal);
      const pageHref = /^https?:\/\//.test(item.pageUrl) ? item.pageUrl : basePath + item.pageUrl;

      bodyEl.classList.remove('is-step-next', 'is-step-prev');
      if (!reducedMotion()) {
        bodyEl.style.setProperty('--enter-x', dir < 0 ? '-24px' : '24px');
        void bodyEl.offsetWidth;
        bodyEl.classList.add(dir < 0 ? 'is-step-prev' : 'is-step-next');
      }

      bodyEl.innerHTML = `
        <div class="commit-sheet-head" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <span class="status-tag"><span class="sq" style="background:${item.accentVar}"></span>${escapeHtml(item.repoLabel)}</span>
            <span class="mono" style="font-size:12px;color:${item.accentVar};padding:2px 8px;border:1px solid var(--line-strong);border-radius:3px">${escapeHtml(item.sha)}</span>
            <span class="mono" style="font-size:12px;color:var(--faint)">${escapeHtml(item.relTime)} · ${escapeHtml(formatAbsTime(item.date))}</span>
          </div>
          <button class="tbtn" type="button" data-copy-sha="${escapeHtml(item.sha)}">Copy SHA</button>
        </div>

        <h2 class="commit-sheet-title">${escapeHtml(item.title)}</h2>

        <div class="commit-explain">
          <strong>What changed:</strong> ${escapeHtml(item.summary)}
        </div>

        ${item.notes && item.notes !== item.summary ? `
          <div>
            <span class="label" style="display:block;margin-bottom:8px">Technical Notes</span>
            <div class="commit-notes">${escapeHtml(item.notes)}</div>
          </div>
        ` : ''}

        <div data-ci-diff-slot style="display:grid;gap:20px">${renderDiffHtml(item)}</div>
      `;

      animateDiffNumbers(bodyEl);

      const copyBtn = $('[data-copy-sha]', bodyEl);
      if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
          await safe(() => navigator.clipboard?.writeText(item.fullSha || item.sha));
          toast(`Copied commit ${item.sha}`);
        });
      }

      if (footEl) {
        footEl.innerHTML = `
          <a class="btn btn-secondary btn-sm" href="${escapeHtml(pageHref)}">Open ${escapeHtml(item.repoLabel)} page</a>
          <a class="btn btn-primary btn-sm" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">Open on GitHub ↗</a>
        `;
      }

      // Hydrate live diff stats into the dedicated diff slot ONLY (never calls render())
      if (!item._diffHydrated && item.fullSha && item.fullSha.length >= 12) {
        item._diffHydrated = true;
        hydrateLiveDiff(item).then((live) => {
          if (!live || !modal.classList.contains('open') || activeList[activeIdx]?.sha !== item.sha) return;
          item.stats = live.stats || item.stats;
          item.files = live.files?.length ? live.files : item.files;
          const slot = $('[data-ci-diff-slot]', bodyEl);
          if (slot) {
            slot.innerHTML = renderDiffHtml(item);
            animateDiffNumbers(slot);
          }
        });
      }
    }

    function open(list, idx) {
      ensureDom();
      lastFocus = document.activeElement;
      activeList = list || [];
      activeIdx = Math.max(0, Math.min(activeList.length - 1, idx || 0));
      modal.classList.remove('is-closing');
      modal.classList.add('open');
      render(activeList[activeIdx], 0);
      $('[data-ci-close]', modal).focus();
    }

    function step(dir) {
      if (!activeList.length) return;
      activeIdx = (activeIdx + dir + activeList.length) % activeList.length;
      render(activeList[activeIdx], dir);
    }

    function close() {
      if (!modal || !modal.classList.contains('open')) return;
      if (reducedMotion()) {
        modal.classList.remove('open');
      } else {
        modal.classList.add('is-closing');
        setTimeout(() => {
          modal.classList.remove('open', 'is-closing');
        }, 170);
      }
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    }

    return { open };
  })();

  function applyRepoDataToDom(repoMap, statusSlots, commitFeeds) {
    // 1. Update Project Status cards/fields dynamically
    statusSlots.forEach((el) => {
      const key = el.getAttribute('data-repo-status');
      const info = repoMap[key];
      const cfg = REPO_CONFIG[key];
      if (!info || !cfg) return;
      const meta = info.meta || cfg.fallbackMeta;
      const pushed = formatRelTime(meta.pushed_at);
      const stars = typeof meta.stargazers_count === 'number' ? meta.stargazers_count : 0;
      const lang = meta.language || 'Rust';
      const latest = info.commits[0];

      const pushedEl = $('[data-st-pushed]', el);
      const starsEl = $('[data-st-stars]', el);
      const langEl = $('[data-st-lang]', el);
      const headEl = $('[data-st-head]', el);
      const sourceEl = $('[data-st-source]', el);

      if (pushedEl) pushedEl.textContent = pushed;
      if (starsEl) starsEl.textContent = `${stars} ★`;
      if (langEl) langEl.textContent = lang;
      if (headEl && latest) headEl.textContent = `${latest.sha} · ${explainCommit(latest.message, key).title}`;
      if (sourceEl) sourceEl.textContent = info.source === 'snapshot' ? 'Verified sync' : 'Live GitHub';
    });

    // 2. Render Animated Commit Explainers + Tactile Inspector Hook
    commitFeeds.forEach((feed) => {
      const scope = feed.getAttribute('data-commit-feed');
      const keys = scope === 'all' ? ['openember', 'muslin', 'gouge', 'terrane', 'glaze', 'Stream', 'grove'] : [scope];
      const combined = [];

      keys.forEach((k) => {
        const info = repoMap[k];
        const cfg = REPO_CONFIG[k];
        if (!info || !cfg) return;
        const limit = scope === 'all' ? 2 : 5;
        info.commits.slice(0, limit).forEach((c) => {
          const parsed = explainCommit(c.message, k);
          combined.push({
            repoKey: k,
            repo: cfg.repo,
            repoLabel: cfg.label,
            pageUrl: cfg.pageUrl,
            badgeClass: cfg.badgeClass,
            accentVar: cfg.accentVar,
            sha: c.sha,
            fullSha: c.fullSha || c.sha,
            date: c.date,
            relTime: formatRelTime(c.date),
            title: parsed.title,
            summary: parsed.summary,
            notes: parsed.notes,
            stats: c.stats || null,
            files: c.files || [],
            url: c.url,
          });
        });
      });

      combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      if (!combined.length) return;

      const spotlightEl = $('[data-commit-spotlight]', feed);
      const listEl = $('[data-commit-list]', feed);
      const togglePlayBtn = $('[data-commit-play]', feed);
      const prevBtn = $('[data-commit-prev]', feed);
      const nextBtn = $('[data-commit-next]', feed);
      const counterEl = $('[data-commit-counter]', feed);
      const timerBar = $('[data-commit-timer]', feed);

      const stageBar = $('.commit-stage-bar', feed);
      const stageLabel = stageBar && $('.label', stageBar);
      if (stageLabel && !$('.commit-stage-pip', stageBar)) {
        const titleWrap = document.createElement('span');
        titleWrap.className = 'commit-stage-title';
        const pip = document.createElement('span');
        pip.className = 'commit-stage-pip';
        pip.setAttribute('aria-hidden', 'true');
        stageLabel.parentNode.insertBefore(titleWrap, stageLabel);
        titleWrap.appendChild(pip);
        titleWrap.appendChild(stageLabel);
      }

      const state = feed._commitState || { idx: 0, playing: !reducedMotion(), progress: 0, lastTick: performance.now(), loopStarted: false };
      state.items = combined;
      if (state.idx >= combined.length) state.idx = 0;
      feed._commitState = state;
      feed.classList.toggle('is-playing', Boolean(state.playing && !reducedMotion()));

      function renderSpotlight(item, animateDir) {
        if (!spotlightEl || !item) return;
        feed.style.setProperty('--commit-accent', item.accentVar);
        const applyContent = () => {
          spotlightEl.innerHTML = `
            <div class="commit-spotlight-head">
              <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
                <span class="status-tag"><span class="sq" style="background:${item.accentVar}"></span>${escapeHtml(item.repoLabel)}</span>
                <span class="mono" style="font-size:12px;color:${item.accentVar}">commit ${escapeHtml(item.sha)}</span>
                <span class="mono" style="font-size:12px;color:var(--faint)">${escapeHtml(item.relTime)}</span>
              </div>
              <button class="btn btn-secondary btn-sm" type="button" data-inspect-active>Inspect commit</button>
            </div>
            <h3>${escapeHtml(item.title)}</h3>
            <div class="commit-explain">
              <strong>What changed:</strong> ${escapeHtml(item.summary)}
            </div>
          `;
          spotlightEl.classList.remove('is-switching-next', 'is-switching-prev');
          if (!reducedMotion()) {
            spotlightEl.style.setProperty('--enter-x', animateDir < 0 ? '-22px' : '22px');
            spotlightEl.classList.remove('is-entering');
            void spotlightEl.offsetWidth;
            spotlightEl.classList.add('is-entering');
            setTimeout(() => spotlightEl.classList.remove('is-entering'), 420);
          }
          const inspectBtn = $('[data-inspect-active]', spotlightEl);
          if (inspectBtn) {
            inspectBtn.addEventListener('click', () => {
              state.playing = false;
              feed.classList.remove('is-playing');
              if (togglePlayBtn) {
                togglePlayBtn.textContent = 'Play';
                togglePlayBtn.setAttribute('aria-pressed', 'true');
              }
              commitInspector.open(state.items, state.idx);
            });
          }
        };

        if (animateDir && !reducedMotion()) {
          spotlightEl.classList.remove('is-entering');
          spotlightEl.classList.add(animateDir > 0 ? 'is-switching-next' : 'is-switching-prev');
          setTimeout(applyContent, 130);
        } else {
          applyContent();
        }

        if (counterEl) counterEl.textContent = `0${state.idx + 1} / 0${state.items.length}`;
        if (listEl) {
          $$('.commit-row', listEl).forEach((row, rIdx) => {
            row.classList.toggle('active', rIdx === state.idx);
          });
        }
      }

      if (listEl) {
        listEl.innerHTML = combined
          .map(
            (item, i) => `
          <button type="button" class="commit-row ${i === state.idx ? 'active' : ''}" data-commit-idx="${i}" style="--row-accent:${item.accentVar};animation-delay:${i * 65}ms">
            <span class="commit-sha" style="color:${item.accentVar}"><span class="sq-mark" style="background:${item.accentVar};width:7px;height:7px"></span>${escapeHtml(item.sha)} · ${escapeHtml(item.repoLabel)}</span>
            <div>
              <div class="commit-msg">${escapeHtml(item.title)}</div>
              <div class="commit-sub">${escapeHtml(item.summary)}</div>
            </div>
            <span class="commit-meta-right">
              <span class="commit-time">${escapeHtml(item.relTime)}</span>
              <span class="commit-open-cue">Inspect</span>
            </span>
          </button>`
          )
          .join('');

        $$('.commit-row', listEl).forEach((row) => {
          row.addEventListener('mouseenter', () => {
            const targetIdx = Number(row.getAttribute('data-commit-idx') || 0);
            if (targetIdx !== state.idx) {
              const dir = targetIdx > state.idx ? 1 : -1;
              state.idx = targetIdx;
              state.progress = 0;
              renderSpotlight(state.items[state.idx], dir);
            }
          });
          row.addEventListener('click', () => {
            const targetIdx = Number(row.getAttribute('data-commit-idx') || 0);
            state.idx = targetIdx;
            state.progress = 0;
            state.playing = false;
            feed.classList.remove('is-playing');
            if (togglePlayBtn) {
              togglePlayBtn.textContent = 'Play';
              togglePlayBtn.setAttribute('aria-pressed', 'true');
            }
            renderSpotlight(state.items[state.idx], 0);
            commitInspector.open(state.items, targetIdx);
          });
        });
      }

      function step(dir) {
        state.idx = (state.idx + dir + state.items.length) % state.items.length;
        state.progress = 0;
        renderSpotlight(state.items[state.idx], dir);
      }

      function startTicker() {
        if (state.loopStarted) return;
        state.loopStarted = true;
        state.lastTick = performance.now();
        const CYCLE_MS = 5200;
        function loop(now) {
          if (!state.playing || reducedMotion()) {
            state.loopStarted = false;
            return;
          }
          const dt = Math.min(250, Math.max(0, now - state.lastTick));
          state.lastTick = now;
          if (!document.hidden) {
            state.progress += dt / CYCLE_MS;
            if (state.progress >= 1) {
              state.progress = 0;
              step(1);
            }
            if (timerBar) timerBar.style.setProperty('--commit-p', state.progress.toFixed(4));
          }
          requestAnimationFrame(loop);
        }
        requestAnimationFrame(loop);
      }

      if (!state.wired) {
        state.wired = true;
        if (prevBtn) prevBtn.addEventListener('click', () => step(-1));
        if (nextBtn) nextBtn.addEventListener('click', () => step(1));

        if (togglePlayBtn) {
          const syncBtn = () => {
            togglePlayBtn.textContent = state.playing ? 'Pause' : 'Play';
            togglePlayBtn.setAttribute('aria-pressed', String(!state.playing));
            feed.classList.toggle('is-playing', Boolean(state.playing && !reducedMotion()));
          };
          syncBtn();
          togglePlayBtn.addEventListener('click', () => {
            state.playing = !state.playing;
            syncBtn();
            if (state.playing) startTicker();
          });
        }
      }

      renderSpotlight(state.items[state.idx], 0);
      if (state.playing && !reducedMotion()) startTicker();
    });
  }

  async function githubRateBudget() {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 3000);
      const res = await fetch('https://api.github.com/rate_limit', {
        headers: { Accept: 'application/vnd.github+json' },
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (!res.ok) return Infinity;
      const json = await res.json();
      const core = json?.resources?.core;
      return core && typeof core.remaining === 'number' ? core.remaining : Infinity;
    } catch {
      return Infinity;
    }
  }

  async function initLiveRepoData() {
    const statusSlots = $$('[data-repo-status]');
    const commitFeeds = $$('[data-commit-feed]');
    if (!statusSlots.length && !commitFeeds.length) return;

    const neededKeys = new Set();
    statusSlots.forEach((el) => neededKeys.add(el.getAttribute('data-repo-status')));
    commitFeeds.forEach((el) => {
      const scope = el.getAttribute('data-commit-feed');
      if (scope === 'all') {
        neededKeys.add('Stream');
        neededKeys.add('grove');
        neededKeys.add('openember');
        neededKeys.add('muslin');
        neededKeys.add('gouge');
        neededKeys.add('terrane');
        neededKeys.add('glaze');
      } else if (scope) {
        neededKeys.add(scope);
      }
    });

    // Render verified snapshot immediately for zero-latency first paint
    const initialMap = {};
    neededKeys.forEach((k) => {
      const cfg = REPO_CONFIG[k];
      if (!cfg) return;
      initialMap[k] = {
        meta: cfg.fallbackMeta,
        commits: cfg.fallbackCommits.map((c) => ({ ...c, fullSha: c.sha, url: `https://github.com/${cfg.repo}/commit/${c.sha}` })),
        source: 'snapshot',
      };
    });
    applyRepoDataToDom(initialMap, statusSlots, commitFeeds);

    // Check the free rate_limit endpoint first; skip repo calls when the public budget is spent
    const needed = Array.from(neededKeys);
    const remaining = await githubRateBudget();
    const entries = remaining >= needed.length * 2 + 2
      ? await Promise.all(needed.map(async (k) => [k, await fetchRepoLive(k)]))
      : needed.map((k) => [k, initialMap[k]]);
    const liveMap = Object.fromEntries(entries);
    if (Object.values(liveMap).some((v) => v && v.source !== 'snapshot')) {
      applyRepoDataToDom(liveMap, statusSlots, commitFeeds);
    }
  }

  initLiveRepoData();

  /* ------------------------------------------------------------------------
     11. CUSTOM MERIDIAN DROPDOWNS ([data-m-select] & native <select> upgrade)
     ------------------------------------------------------------------------ */
  const mSelectInstances = [];

  function upgradeNativeSelect(nativeEl) {
    if (nativeEl.dataset.enhanced === 'true') return null;
    nativeEl.dataset.enhanced = 'true';
    nativeEl.hidden = true;
    const wrapper = document.createElement('div');
    wrapper.className = 'm-select';
    wrapper.setAttribute('data-m-select', '');
    const selectedOpt = nativeEl.options[nativeEl.selectedIndex] || nativeEl.options[0];
    const optsHtml = Array.from(nativeEl.options)
      .map(
        (opt) => `
      <button class="m-select-opt" type="button" role="option" aria-selected="${opt.selected}" data-value="${escapeHtml(opt.value)}" data-label="${escapeHtml(opt.textContent)}" data-accent="var(--accent-stream)" style="--opt-accent:var(--accent-stream)">
        <span class="m-select-opt-main"><span class="sq-mark sq-stream"></span><span>${escapeHtml(opt.textContent)}</span></span>
        <span class="m-select-opt-meta"><span class="m-select-check" aria-hidden="true"></span></span>
      </button>`
      )
      .join('');
    wrapper.innerHTML = `
      <button class="m-select-btn" type="button" aria-haspopup="listbox" aria-expanded="false">
        <span class="m-select-left">
          <span class="sq-mark sq-stream" data-m-select-swatch></span>
          <span class="m-select-val" data-m-select-val>${escapeHtml(selectedOpt ? selectedOpt.textContent : '')}</span>
        </span>
        <span class="m-select-right">
          <svg class="m-select-chev" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"/></svg>
        </span>
      </button>
      <div class="m-select-menu" role="listbox" tabindex="-1">${optsHtml}</div>
    `;
    nativeEl.insertAdjacentElement('afterend', wrapper);
    wrapper._nativeSelect = nativeEl;
    return wrapper;
  }

  $$('select').forEach((sel) => {
    if (!sel.closest('[data-m-select]')) upgradeNativeSelect(sel);
  });

  function closeAllSelects(except) {
    mSelectInstances.forEach((inst) => {
      if (inst.root !== except) inst.close();
    });
  }

  $$('[data-m-select]').forEach((wrap) => {
    const btn = $('.m-select-btn', wrap);
    const menu = $('.m-select-menu', wrap);
    const valEl = $('[data-m-select-val]', wrap);
    const tagEl = $('[data-m-select-tag]', wrap);
    const swatchEl = $('[data-m-select-swatch]', wrap);
    const targetSel = wrap.getAttribute('data-target');
    const targetInput = targetSel ? $(targetSel) : null;
    const opts = $$('.m-select-opt', wrap);
    if (!btn || !menu || !opts.length) return;

    let focIdx = Math.max(0, opts.findIndex((o) => o.getAttribute('aria-selected') === 'true'));

    function syncFocusHighlight() {
      opts.forEach((o, i) => o.classList.toggle('is-foc', i === focIdx));
      if (opts[focIdx]) opts[focIdx].scrollIntoView({ block: 'nearest' });
    }

    function open() {
      closeAllSelects(wrap);
      wrap.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
      focIdx = Math.max(0, opts.findIndex((o) => o.getAttribute('aria-selected') === 'true'));
      syncFocusHighlight();
    }

    function close() {
      wrap.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      opts.forEach((o) => o.classList.remove('is-foc'));
    }

    function selectByValue(value, optsCfg = {}) {
      let match = opts.find((o) => o.getAttribute('data-value') === value);
      if (!match && value && targetInput) {
        match = opts.find((o) => o.getAttribute('data-value') === '__custom__') || opts[0];
      }
      if (!match) return;

      opts.forEach((o) => o.setAttribute('aria-selected', String(o === match)));
      const optLabel = match.getAttribute('data-label') || match.textContent.trim();
      const optTag = match.getAttribute('data-tag') || '';
      const optAccent = match.getAttribute('data-accent') || 'var(--text)';
      const isCustom = match.getAttribute('data-value') === '__custom__';

      if (valEl) valEl.textContent = !isCustom || !value || value === '__custom__' ? optLabel : value;
      if (tagEl) tagEl.textContent = optTag;
      if (swatchEl) swatchEl.style.background = optAccent;

      if (wrap._nativeSelect) {
        wrap._nativeSelect.value = value;
        wrap._nativeSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }

      if (targetInput) {
        if (isCustom) {
          targetInput.hidden = false;
          if (value === '__custom__') targetInput.value = '';
          if (optsCfg.focusCustom !== false) setTimeout(() => targetInput.focus(), 30);
        } else {
          targetInput.hidden = true;
          targetInput.value = match.getAttribute('data-value') || '';
        }
      }

      if (!optsCfg.silent) {
        wrap.dispatchEvent(new CustomEvent('mselect:change', { bubbles: true, detail: { value: match.getAttribute('data-value'), isCustom } }));
      }
    }

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      wrap.classList.contains('is-open') ? close() : open();
    });

    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (!wrap.classList.contains('is-open')) {
          open();
          return;
        }
      }
      if (e.key === 'ArrowDown') {
        focIdx = (focIdx + 1) % opts.length;
        syncFocusHighlight();
      } else if (e.key === 'ArrowUp') {
        focIdx = (focIdx - 1 + opts.length) % opts.length;
        syncFocusHighlight();
      } else if (e.key === 'Home') {
        e.preventDefault();
        focIdx = 0;
        syncFocusHighlight();
      } else if (e.key === 'End') {
        e.preventDefault();
        focIdx = opts.length - 1;
        syncFocusHighlight();
      } else if (e.key === 'Enter' || e.key === ' ') {
        const chosen = opts[focIdx];
        if (chosen) selectByValue(chosen.getAttribute('data-value'));
        close();
      } else if (e.key === 'Escape') {
        close();
        btn.focus();
      }
    });

    opts.forEach((opt, i) => {
      opt.addEventListener('mouseenter', () => {
        focIdx = i;
        syncFocusHighlight();
      });
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        selectByValue(opt.getAttribute('data-value'));
        close();
        if (opt.getAttribute('data-value') !== '__custom__') btn.focus();
      });
    });

    if (targetInput) {
      targetInput.addEventListener('input', () => {
        if (!targetInput.hidden && valEl) {
          valEl.textContent = targetInput.value.trim() || 'Custom subject…';
        }
      });
    }

    const inst = { root: wrap, close, selectByValue };
    wrap._mSelect = inst;
    mSelectInstances.push(inst);
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-m-select]')) closeAllSelects(null);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllSelects(null);
  });

  /* ------------------------------------------------------------------------
     12. CONNECT PAGE — TOPIC RAIL + CUSTOM DROPDOWN + VALIDATED FORM
     ------------------------------------------------------------------------ */
  if (currentPage === 'connect') {
    const topicCards = $$('[data-topic]');
    const topicInput = $('#c-topic');
    const topicSelectWrap = $('[data-m-select][data-target="#c-topic"]');
    const topicSelect = topicSelectWrap && topicSelectWrap._mSelect;
    const form = $('#contact-form');
    const statusBox = $('#form-status');

    function syncTopicCards(val) {
      topicCards.forEach((c) => {
        c.classList.toggle('selected', c.getAttribute('data-topic') === val);
      });
    }

    topicCards.forEach((card) => {
      card.addEventListener('click', () => {
        const topic = card.getAttribute('data-topic');
        syncTopicCards(topic);
        if (topicSelect) {
          topicSelect.selectByValue(topic, { silent: true, focusCustom: false });
        } else if (topicInput) {
          topicInput.value = topic;
        }
        const nameInput = $('#c-name');
        if (nameInput) nameInput.focus({ preventScroll: false });
        toast(`Topic set: ${topic}`);
      });
    });

    if (topicSelectWrap) {
      topicSelectWrap.addEventListener('mselect:change', (e) => {
        const { value, isCustom } = e.detail || {};
        syncTopicCards(isCustom ? '' : value);
        if (!isCustom && value) toast(`Topic set: ${value}`);
      });
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = $('#c-name');
        const email = $('#c-email');
        const msg = $('#c-message');
        let ok = true;

        const setErr = (el, errId, text) => {
          const errEl = $(errId);
          if (text) {
            el.classList.add('err');
            el.setAttribute('aria-invalid', 'true');
            if (errEl) errEl.textContent = text;
            ok = false;
          } else {
            el.classList.remove('err');
            el.removeAttribute('aria-invalid');
            if (errEl) errEl.textContent = '';
          }
        };

        setErr(name, '#err-name', name.value.trim().length < 2 ? 'Enter your name (at least 2 characters).' : '');
        const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
        setErr(email, '#err-email', !emailValid ? 'Enter a valid email address.' : '');
        setErr(msg, '#err-message', msg.value.trim().length < 10 ? 'Add a short note (at least 10 characters).' : '');

        if (!ok) {
          toast('Check the highlighted fields');
          return;
        }

        if (statusBox) statusBox.hidden = false;
        toast('Message validated — reach out via GitHub or Discord');
        form.reset();
        syncTopicCards('');
        if (topicSelect) topicSelect.selectByValue('Project collaboration', { silent: true, focusCustom: false });
      });
    }
  }
})();
