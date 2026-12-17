/* Muslin product pages - cloth accent, gallery, tabs, hash check. No network calls except user links. */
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
     Animated cloth accent: a woven sheet drawn with Canvas 2D.
     Decorative only. The real renders are the PNG-derived WebP images.
     ------------------------------------------------------------------------ */
  function initCloth() {
    var canvas = $('[data-cloth-canvas]');
    if (!canvas) return;
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx || reduceMotion) { if (canvas.parentNode) canvas.parentNode.classList.add('mu-no-canvas'); canvas.style.display = 'none'; return; }
    var hero = canvas.closest('section') || canvas.parentNode;
    var pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    var running = true, raf = 0, start = performance.now();
    var NX = 20, NY = 14;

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

    function mix(a, b, t) { return Math.round(a + (b - a) * t); }

    function draw(t) {
      var W = canvas.clientWidth, H = canvas.clientHeight;
      if (!W || !H) return;
      ctx.clearRect(0, 0, W, H);
      var cx = W > 1000 ? W * 0.735 : W * 0.58;
      var cy = W > 1000 ? H * 0.47 : H * 0.36;
      var cw = Math.min(W * 0.5, 640);
      var ch = Math.min(cw * 0.6, H * 0.52);

      var ry = -0.44 + Math.sin(t * 0.17) * 0.07 + pointer.x * 0.2;
      var rx = 0.14 + Math.sin(t * 0.13) * 0.03 + pointer.y * 0.1;
      var cyy = Math.cos(ry), syy = Math.sin(ry);
      var cxx = Math.cos(rx), sxx = Math.sin(rx);

      function height(u, v) {
        return Math.sin(u * 4.5 + t * 0.8) * 0.085 +
          Math.sin(v * 5.0 + t * 0.55) * 0.06 +
          Math.cos((u + v) * 3.4 + t * 0.4) * 0.035;
      }
      function pt(u, v) {
        var x = (u - 0.5) * cw;
        var sag = Math.sin(u * 3.0 + t * 0.35) * ch * 0.02;
        var y = (v - 0.5) * ch + sag;
        var z = height(u, v) * cw;
        var x1 = x * cyy - z * syy;
        var z1 = x * syy + z * cyy;
        var y1 = y * cxx - z1 * sxx;
        var z2 = y * sxx + z1 * cxx;
        var d = 1500 / (1500 + z2 + 260);
        return [cx + x1 * d, cy + y1 * d, z2, d, x1, y1, z1];
      }

      var quads = [];
      for (var i = 0; i < NX; i++) {
        for (var j = 0; j < NY; j++) {
          var u0 = i / NX, u1 = (i + 1) / NX, v0 = j / NY, v1 = (j + 1) / NY;
          var p00 = pt(u0, v0), p10 = pt(u1, v0), p11 = pt(u1, v1), p01 = pt(u0, v1);
          var uc = (u0 + u1) / 2, vc = (v0 + v1) / 2;
          var du = 0.012, dv = 0.012;
          var nxw = (height(uc + du, vc) - height(uc - du, vc)) * cw / (2 * du * cw);
          var nyw = (height(uc, vc + dv) - height(uc, vc - dv)) * cw / (2 * dv * ch);
          var nrm = [nxw, -nyw, 1];
          var nlen = Math.sqrt(nrm[0] * nrm[0] + nrm[1] * nrm[1] + 1) || 1;
          var lx = -0.42, ly = -0.62, lz = 0.66;
          var dot = (nrm[0] * lx + nrm[1] * ly + lz) / nlen;
          var shade = Math.max(0, Math.min(1, 0.28 + dot * 0.62));
          var hi = Math.pow(shade, 2.4);
          var r = mix(58, 236, hi);
          var g = mix(48, 196, hi);
          var b = mix(38, 140, hi);
          var alpha = 0.12 + hi * 0.42;
          quads.push({
            pts: [p00, p10, p11, p01],
            z: (p00[2] + p10[2] + p11[2] + p01[2]) / 4,
            col: 'rgba(' + r + ',' + g + ',' + b + ',' + alpha.toFixed(3) + ')',
            seam: (i % 5 === 0) || (j === 0) || (j === NY - 1)
          });
        }
      }
      quads.sort(function (a, b) { return b.z - a.z; });
      for (var q = 0; q < quads.length; q++) {
        var s = quads[q];
        ctx.beginPath();
        ctx.moveTo(s.pts[0][0], s.pts[0][1]);
        ctx.lineTo(s.pts[1][0], s.pts[1][1]);
        ctx.lineTo(s.pts[2][0], s.pts[2][1]);
        ctx.lineTo(s.pts[3][0], s.pts[3][1]);
        ctx.closePath();
        ctx.fillStyle = s.col;
        ctx.fill();
        if (s.seam) {
          ctx.strokeStyle = 'rgba(244,214,166,0.16)';
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
      // A single tan hem rule along the top edge.
      ctx.beginPath();
      for (var k = 0; k <= NX; k++) {
        var hp = pt(k / NX, 0);
        if (k === 0) ctx.moveTo(hp[0], hp[1]); else ctx.lineTo(hp[0], hp[1]);
      }
      ctx.strokeStyle = 'rgba(214,163,92,0.42)';
      ctx.lineWidth = 1;
      ctx.stroke();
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
    initCloth();
    initGallery();
    initTabs();
    initInspect();
    initHash();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
