/* Gouge product pages - stone accent, gallery, tabs, hash check. No network calls except user links. */
(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  root.classList.add('oe2-intro');
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { root.classList.add('oe2-ready'); });
  });
  setTimeout(function () { root.classList.add('oe2-ready'); }, 1600);

  function fmtBytes(n) {
    if (!n && n !== 0) return '';
    if (n < 1000) return n + ' B';
    if (n < 1000000) return (n / 1000).toFixed(1) + ' KB';
    return (n / 1000000).toFixed(2) + ' MB';
  }
  function pad(n) { return String(n).padStart(2, '0'); }

  /* ------------------------------------------------------------------------
     Animated stone accent: a slowly turning wireframe "scoop" form.
     Decorative only. The real renders are the WebP images from the repo.
     ------------------------------------------------------------------------ */
  function initSculpt() {
    var canvas = $('[data-sculpt-canvas]');
    if (!canvas) return;
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx || reduceMotion) { canvas.style.display = 'none'; return; }
    var hero = canvas.closest('section') || canvas.parentNode;
    var pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    var running = true, raf = 0, start = performance.now();
    var LAT = 11, LON = 20;
    // Scoop axis (upper right of the form) and the chip beside it.
    var SD = (function () { var v = [0.62, -0.56, 0.55], l = Math.sqrt(0.62 * 0.62 + 0.56 * 0.56 + 0.55 * 0.55); return [v[0] / l, v[1] / l, v[2] / l]; })();

    function resize() {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(1, Math.round(r.width * dpr));
      var h = Math.max(1, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });
    hero.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = hero.getBoundingClientRect();
      pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    }, { passive: true });
    hero.addEventListener('pointerleave', function () { pointer.tx = 0; pointer.ty = 0; });

    function sculpt(u, v, t) {
      // u: longitude [0, 2pi), v: latitude [-pi/2, pi/2]
      var cv = Math.cos(v);
      var x = cv * Math.cos(u), y = Math.sin(v), z = cv * Math.sin(u);
      var d = x * SD[0] + y * SD[1] + z * SD[2];
      var scoop = d > 0.2 ? Math.min(1, (d - 0.2) / 0.8) : 0;
      var r = 1 + 0.035 * Math.sin(u * 3 + t * 0.5) + 0.03 * Math.sin(v * 4 - t * 0.4) - 0.34 * scoop * scoop * (3 - 2 * scoop);
      return [x * r, y * r, z * r];
    }
    function turn(p, a, b) {
      var x = p[0], y = p[1], z = p[2];
      var x1 = x * Math.cos(a) - z * Math.sin(a);
      var z1 = x * Math.sin(a) + z * Math.cos(a);
      var y1 = y * Math.cos(b) - z1 * Math.sin(b);
      var z2 = y * Math.sin(b) + z1 * Math.cos(b);
      return [x1, y1, z2];
    }

    function draw(t) {
      var W = canvas.clientWidth, H = canvas.clientHeight;
      if (!W || !H) return;
      ctx.clearRect(0, 0, W, H);
      var wide = W > 1000;
      var cx = wide ? W * 0.735 : W * 0.58;
      var cy = wide ? H * 0.47 : H * 0.34;
      var R = Math.min(wide ? W * 0.17 : W * 0.3, 230);
      var a = t * 0.11 + pointer.x * 0.45 + 0.6;
      var b = 0.26 + Math.sin(t * 0.13) * 0.05 + pointer.y * 0.2;
      var f = 1400;
      function proj(p) {
        var q = turn(p, a, b);
        var d = f / (f + q[2] * R + 260);
        return { x: cx + q[0] * R * d, y: cy + q[1] * R * d, z: q[2], d: d };
      }
      function line(p, q, alpha) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.strokeStyle = 'rgba(168,180,196,' + alpha.toFixed(3) + ')';
        ctx.lineWidth = alpha > 0.32 ? 1 : 0.8;
        ctx.stroke();
      }
      var grid = [];
      for (var j = 0; j <= LAT; j++) {
        var v = -Math.PI / 2 + (j / LAT) * Math.PI;
        grid.push([]);
        for (var i = 0; i <= LON; i++) {
          var u = (i / LON) * Math.PI * 2;
          grid[j].push(proj(sculpt(u, v, t)));
        }
      }
      // Longitude lines
      for (var i2 = 0; i2 < LON; i2++) {
        for (var j2 = 0; j2 < LAT; j2++) {
          var p0 = grid[j2][i2], p1 = grid[j2 + 1][i2];
          var z = (p0.z + p1.z) / 2;
          var al = 0.09 + Math.max(0, 0.42 - (z + 1) * 0.21);
          line(p0, p1, al);
        }
      }
      // Latitude lines
      for (var j3 = 0; j3 <= LAT; j3 += 1) {
        for (var i3 = 0; i3 < LON; i3++) {
          var q0 = grid[j3][i3], q1 = grid[j3][i3 + 1];
          var zz = (q0.z + q1.z) / 2;
          var al2 = 0.09 + Math.max(0, 0.42 - (zz + 1) * 0.21);
          line(q0, q1, al2 * 0.85);
        }
      }
      // The chip: a small orbit ring beside the scoop.
      var chipA = t * 0.22;
      var chip = proj(turn([1.24, 0.56 + Math.sin(chipA) * 0.08, 0.16], 0, 0));
      ctx.beginPath();
      ctx.arc(chip.x, chip.y, Math.max(2, 5.5 * chip.d), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(190,200,214,0.75)';
      ctx.fill();
    }

    function loop(now) {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      var t = (now - start) / 1000;
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      draw(t);
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        running = entries[0].isIntersecting && !document.hidden;
        if (running && !raf) raf = requestAnimationFrame(loop);
      }, { threshold: 0.01 });
      io.observe(canvas);
    }
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && running && !raf) raf = requestAnimationFrame(loop);
    });
    raf = requestAnimationFrame(loop);
  }

  /* ------------------------------------------------------------------------
     Gallery stage (real showcase images)
     ------------------------------------------------------------------------ */
  function initGallery() {
    var g = $('[data-gallery]');
    if (!g) return;
    var stage = $('[data-gallery-stage]', g);
    var img = stage ? $('img', stage) : null;
    var title = $('[data-gallery-title]', g);
    var meta = $('[data-gallery-meta]', g);
    var count = $('[data-gallery-count]', g);
    var thumbs = $$('[data-gallery-thumb]', g);
    function set(i) {
      var b = thumbs[i];
      if (!b || !img) return;
      img.src = b.getAttribute('data-src');
      img.alt = b.getAttribute('data-alt');
      if (stage) { stage.setAttribute('data-zoom', b.getAttribute('data-src')); stage.setAttribute('data-title', b.getAttribute('data-title')); }
      if (title) title.textContent = b.getAttribute('data-title');
      if (meta) meta.textContent = b.getAttribute('data-meta');
      if (count) count.textContent = pad(i + 1) + ' / ' + pad(thumbs.length);
      thumbs.forEach(function (x, j) { x.setAttribute('aria-current', String(j === i)); });
    }
    thumbs.forEach(function (b, i) {
      b.addEventListener('click', function () { set(i); });
      b.addEventListener('mouseenter', function () { set(i); });
      b.addEventListener('focus', function () { set(i); });
    });
    if (stage) stage.addEventListener('keydown', function (e) {
      var cur = thumbs.findIndex(function (b) { return b.getAttribute('aria-current') === 'true'; });
      if (e.key === 'ArrowRight') { e.preventDefault(); set((cur + 1) % thumbs.length); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); set((cur - 1 + thumbs.length) % thumbs.length); }
    });
    set(0);
  }

  /* ------------------------------------------------------------------------
     Tabs with real screenshots
     ------------------------------------------------------------------------ */
  function initTabs() {
    $$('[data-tabs]').forEach(function (wrap) {
      var buttons = $$('[data-tab]', wrap);
      var panels = $$('[data-panel]', wrap);
      function select(id) {
        buttons.forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-tab') === id)); });
        panels.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== id; });
      }
      buttons.forEach(function (b) { b.addEventListener('click', function () { select(b.getAttribute('data-tab')); }); });
      if (buttons[0]) select(buttons[0].getAttribute('data-tab'));
    });
  }

  function initInspect() {
    $$('[data-inspect]').forEach(function (wrap) {
      wrap.addEventListener('pointermove', function (e) {
        var r = wrap.getBoundingClientRect();
        wrap.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(2) + '%');
        wrap.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(2) + '%');
      });
    });
  }

  /* ------------------------------------------------------------------------
     Hash checker (Web Crypto API, no upload)
     ------------------------------------------------------------------------ */
  function initHash() {
    $$('[data-hash-app]').forEach(function (app) {
      var buttons = $$('[data-hash-platform]', app);
      var input = $('[data-hash-file]', app);
      var drop = $('[data-hash-drop]', app);
      var result = $('[data-hash-result]', app);
      var expectedEl = $('[data-hash-expected]', app);
      var nameEl = $('[data-hash-name]', app);
      var sizeEl = $('[data-hash-size]', app);
      var linkEl = $('[data-hash-link]', app);
      var current = null;
      function select(btn) {
        current = btn;
        buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        if (expectedEl) expectedEl.textContent = btn.getAttribute('data-hash');
        if (nameEl) nameEl.textContent = btn.getAttribute('data-name');
        if (sizeEl) sizeEl.textContent = fmtBytes(Number(btn.getAttribute('data-size')));
        if (linkEl) linkEl.href = btn.getAttribute('data-url');
        if (result) { result.className = 'oe2-hash-result'; result.textContent = 'Choose the archive, then drop it here.'; }
      }
      buttons.forEach(function (b) { b.addEventListener('click', function () { select(b); }); });
      if (buttons[0]) select(buttons[0]);
      function check(file) {
        if (!file || !current) return;
        if (!window.crypto || !window.crypto.subtle) {
          if (result) { result.className = 'oe2-hash-result bad'; result.textContent = 'This browser has no Web Crypto API. Use the command above.'; }
          return;
        }
        if (result) { result.className = 'oe2-hash-result'; result.textContent = 'Reading ' + file.name + ' ...'; }
        file.arrayBuffer().then(function (buf) {
          return crypto.subtle.digest('SHA-256', buf);
        }).then(function (digest) {
          var actual = Array.from(new Uint8Array(digest)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
          var expected = current.getAttribute('data-hash');
          if (result) {
            result.className = 'oe2-hash-result ' + (actual === expected ? 'ok' : 'bad');
            result.innerHTML = (actual === expected ? '<b>Match.</b> The file is the published archive. ' : '<b>No match.</b> This file is not the published archive. ') +
              '<span class="actual">expected ' + expected + '<br>actual&nbsp;&nbsp; ' + actual + '</span>';
          }
        }).catch(function () {
          if (result) { result.className = 'oe2-hash-result bad'; result.textContent = 'The file could not be read.'; }
        });
      }
      if (input) input.addEventListener('change', function () { if (input.files && input.files[0]) check(input.files[0]); });
      if (drop) {
        drop.addEventListener('click', function () { if (input) input.click(); });
        drop.addEventListener('dragover', function (e) { e.preventDefault(); drop.classList.add('is-over'); });
        drop.addEventListener('dragleave', function () { drop.classList.remove('is-over'); });
        drop.addEventListener('drop', function (e) {
          e.preventDefault(); drop.classList.remove('is-over');
          if (e.dataTransfer.files && e.dataTransfer.files[0]) check(e.dataTransfer.files[0]);
        });
      }
    });
    var apps = $$('[data-hash-app]');
    $$('[data-hash-platform]').forEach(function (b) {
      if (b.closest('[data-hash-app]')) return;
      b.addEventListener('click', function () {
        var app = apps[0];
        if (!app) return;
        var name = b.getAttribute('data-name');
        var match = $$('[data-hash-platform]', app).filter(function (x) { return x.getAttribute('data-name') === name; })[0];
        if (match) match.click();
        if (app.scrollIntoView) app.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      });
    });
  }

  function boot() {
    initSculpt();
    initGallery();
    initTabs();
    initInspect();
    initHash();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
