/* Terrane product pages - teal accent, contour canvas, gallery, tabs, hash check. No network calls except user links. */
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

  function initContours() {
    var canvas = $('[data-contour-canvas]');
    if (!canvas) return;
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx || reduceMotion) { canvas.style.display = 'none'; return; }
    var hero = canvas.closest('section') || canvas.parentNode;
    var pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    var running = true, raf = 0, start = performance.now();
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
    function height(x, y, t) {
      var a = Math.sin(x * 2.1 + t * 0.11) * Math.cos(y * 1.7 - t * 0.08);
      var b = Math.sin((x + y) * 3.4 - t * 0.07) * 0.45;
      var c = Math.cos(x * 5.2 - y * 4.1 + t * 0.05) * 0.22;
      var d = Math.exp(-((x - 0.15) * (x - 0.15) + (y + 0.1) * (y + 0.1)) * 2.2);
      return a * 0.55 + b + c + d * 1.25;
    }
    function draw(t) {
      var W = canvas.clientWidth, H = canvas.clientHeight;
      if (!W || !H) return;
      ctx.clearRect(0, 0, W, H);
      var wide = W > 1000;
      var cx = wide ? W * 0.72 : W * 0.5;
      var cy = wide ? H * 0.48 : H * 0.42;
      var R = Math.min(wide ? W * 0.27 : W * 0.42, 360);
      var ox = pointer.x * 16, oy = pointer.y * 12;
      var levels = 15;
      for (var k = 0; k < levels; k++) {
        var target = -0.95 + (k / (levels - 1)) * 2.05;
        ctx.beginPath();
        var pen = false;
        for (var i = 0; i <= 90; i++) {
          var ang = (i / 90) * Math.PI * 2;
          var r = 1.0;
          var x = Math.cos(ang) * r, y = Math.sin(ang) * r;
          var h = height(x * 1.35, y * 1.35, t);
          var rr = R * (0.52 + 0.42 * (h - target + 1.0) / 2.0);
          var px = cx + ox + Math.cos(ang) * rr;
          var py = cy + oy + Math.sin(ang) * rr * 0.72;
          if (i === 0) { ctx.moveTo(px, py); pen = true; } else { ctx.lineTo(px, py); }
        }
        ctx.closePath();
        var al = 0.07 + 0.16 * (1 - Math.abs(k - 7) / 8);
        ctx.strokeStyle = 'rgba(92,200,181,' + al.toFixed(3) + ')';
        ctx.lineWidth = k === 7 ? 1.2 : 0.8;
        ctx.stroke();
      }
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
    initContours();
    initGallery();
    initTabs();
    initInspect();
    initHash();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
