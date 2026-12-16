/* OpenEmber v2 — real-frame WebGL stack, flipbook, hash check, small widgets. */
(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var frames = {
    flame: Array.from({ length: 12 }, function (_, i) { return './assets/frames/flame-' + String(i).padStart(2, '0') + '.webp'; }),
    plume: Array.from({ length: 12 }, function (_, i) { return './assets/frames/plume-' + String(i).padStart(2, '0') + '.webp'; })
  };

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
     WebGL frame stack
     ------------------------------------------------------------------------ */
  function mat4Perspective(fovy, aspect, near, far) {
    var f = 1 / Math.tan(fovy / 2);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) / (near - far), -1,
      0, 0, (2 * far * near) / (near - far), 0
    ]);
  }
  function mat3RotY(a) {
    var c = Math.cos(a), s = Math.sin(a);
    return new Float32Array([c, 0, -s, 0, 1, 0, s, 0, c]);
  }
  function mat3RotX(a) {
    var c = Math.cos(a), s = Math.sin(a);
    return new Float32Array([1, 0, 0, 0, c, s, 0, -s, c]);
  }
  function mat3Mul(a, b) {
    var o = new Float32Array(9);
    for (var c = 0; c < 3; c++) for (var r = 0; r < 3; r++) {
      o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2];
    }
    return o;
  }

  function StackScene(canvas, opts) {
    this.canvas = canvas;
    this.opts = opts || {};
    this.paths = this.opts.frames || frames.flame;
    this.playing = !reduceMotion;
    this.speed = 0.5;
    this.frameFloat = 0;
    this.spread = 1;
    this.visible = true;
    this.dirty = true;
    this.raf = 0;
    this.last = 0;
    this.tex = [];
    this.ready = false;
    this.failed = false;
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    this.onFrame = this.opts.onFrame || function () {};
    this.onFail = this.opts.onFail || function () {};
    this._init();
  }
  StackScene.prototype._init = function () {
    var self = this;
    var gl = this.canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!gl) { this.failed = true; this.onFail(); return; }
    this.gl = gl;
    var vs = [
      '#version 300 es',
      'in vec2 aPos;',
      'uniform mat4 uProj;',
      'uniform mat3 uRot;',
      'uniform vec3 uOffset;',
      'uniform float uZ;',
      'uniform float uScale;',
      'out vec2 vUv;',
      'void main(){',
      '  vec3 p = vec3(aPos.x * uScale * 1.7778, aPos.y * uScale, uZ);',
      '  p = uRot * p;',
      '  p += uOffset;',
      '  gl_Position = uProj * vec4(p, 1.0);',
      '  vUv = aPos * 0.5 + 0.5;',
      '}'
    ].join('\n');
    var fs = [
      '#version 300 es',
      'precision highp float;',
      'in vec2 vUv;',
      'uniform sampler2D uTex;',
      'uniform float uOpacity;',
      'uniform vec2 uCrop;',
      'out vec4 outColor;',
      'void main(){',
      '  vec4 c = texture(uTex, vec2(mix(uCrop.x, uCrop.y, vUv.x), vUv.y));',
      '  float mn = min(c.r, min(c.g, c.b));',
      '  float mx = max(c.r, max(c.g, c.b));',
      '  float sat = (mx - mn) / max(mx, 0.001);',
      '  float key = smoothstep(0.52, 0.82, mn) * (1.0 - smoothstep(0.10, 0.30, sat));',
      '  float a = key * uOpacity;',
      '  vec3 col = mix(c.rgb, vec3(1.0, 0.62, 0.34), 0.28);',
      '  col += vec3(0.20, 0.05, 0.01) * key;',
      '  float edge = smoothstep(0.0, 0.10, vUv.x) * smoothstep(0.0, 0.10, 1.0 - vUv.x) * smoothstep(0.0, 0.10, vUv.y) * smoothstep(0.0, 0.10, 1.0 - vUv.y);',
      '  a *= edge;',
      '  outColor = vec4(col * a, a);',
      '}'
    ].join('\n');
    function sh(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(s) || 'shader compile failed');
      }
      return s;
    }
    try {
      var prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link failed');
      this.prog = prog;
      var lvs = [
        '#version 300 es',
        'in vec2 aPos;',
        'uniform mat4 uProj;',
        'uniform mat3 uRot;',
        'uniform vec3 uOffset;',
        'uniform float uZ;',
        'uniform float uScale;',
        'void main(){',
        '  vec3 p = vec3(aPos * uScale, uZ);',
        '  p = uRot * p;',
        '  p += uOffset;',
        '  gl_Position = uProj * vec4(p, 1.0);',
        '}'
      ].join('\n');
      var lfs = [
        '#version 300 es',
        'precision mediump float;',
        'uniform float uAlpha;',
        'out vec4 outColor;',
        'void main(){ outColor = vec4(1.0, 0.38, 0.12, uAlpha); }'
      ].join('\n');
      var lprog = gl.createProgram();
      gl.attachShader(lprog, sh(gl.VERTEX_SHADER, lvs));
      gl.attachShader(lprog, sh(gl.FRAGMENT_SHADER, lfs));
      gl.linkProgram(lprog);
      if (!gl.getProgramParameter(lprog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(lprog) || 'line link failed');
      this.lineProg = lprog;
    } catch (e) {
      this.failed = true; this.onFail(); return;
    }
    this.aPos = gl.getAttribLocation(this.prog, 'aPos');
    this.uProj = gl.getUniformLocation(this.prog, 'uProj');
    this.uRot = gl.getUniformLocation(this.prog, 'uRot');
    this.uOffset = gl.getUniformLocation(this.prog, 'uOffset');
    this.uZ = gl.getUniformLocation(this.prog, 'uZ');
    this.uScale = gl.getUniformLocation(this.prog, 'uScale');
    this.uOpacity = gl.getUniformLocation(this.prog, 'uOpacity');
    this.uTex = gl.getUniformLocation(this.prog, 'uTex');
    this.uCrop = gl.getUniformLocation(this.prog, 'uCrop');
    this.lProj = gl.getUniformLocation(this.lineProg, 'uProj');
    this.lRot = gl.getUniformLocation(this.lineProg, 'uRot');
    this.lOffset = gl.getUniformLocation(this.lineProg, 'uOffset');
    this.lZ = gl.getUniformLocation(this.lineProg, 'uZ');
    this.lScale = gl.getUniformLocation(this.lineProg, 'uScale');
    this.lAlpha = gl.getUniformLocation(this.lineProg, 'uAlpha');
    this.lPos = gl.getAttribLocation(this.lineProg, 'aPos');
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(this.aPos);
    gl.vertexAttribPointer(this.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(this.lPos);
    gl.vertexAttribPointer(this.lPos, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

    var loaded = 0;
    this.paths.forEach(function (path, i) {
      var img = new Image();
      img.decoding = 'async';
      img.onload = function () {
        var t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        self.tex[i] = t;
        loaded++;
        if (loaded === self.paths.length) {
          self.ready = true;
          self.resize();
          self.start();
        }
      };
      img.onerror = function () {
        self.failed = true; self.onFail();
      };
      img.src = path;
    });

    this._onResize = function () { self.resize(); };
    this._onPointer = function (e) {
      var r = self.canvas.getBoundingClientRect();
      self.pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      self.pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    this._onLeave = function () { self.pointer.tx = 0; self.pointer.ty = 0; };
    window.addEventListener('resize', this._onResize, { passive: true });
    this.canvas.addEventListener('pointermove', this._onPointer, { passive: true });
    this.canvas.addEventListener('pointerleave', this._onLeave, { passive: true });
    if ('IntersectionObserver' in window) {
      this.io = new IntersectionObserver(function (entries) {
        self.visible = entries[0].isIntersecting;
        if (self.visible) self.start(); else self.stop();
      }, { threshold: 0.02 });
      this.io.observe(this.canvas);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) self.stop(); else if (self.visible) self.start();
    });
  };
  StackScene.prototype.resize = function () {
    if (!this.gl) return;
    var r = this.canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = Math.max(1, Math.round(r.width * dpr));
    var h = Math.max(1, Math.round(r.height * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w; this.canvas.height = h;
    }
    this.gl.viewport(0, 0, w, h);
    this.aspect = w / h;
    this.dirty = true;
  };
  StackScene.prototype.start = function () {
    if (this.raf || this.failed || !this.ready) return;
    this.last = performance.now();
    var self = this;
    function loop(t) {
      self.raf = requestAnimationFrame(loop);
      var dt = Math.min(0.05, (t - self.last) / 1000 || 0);
      self.last = t;
      if (!self.visible) return;
      if (self.playing) {
        self.frameFloat = (self.frameFloat + dt * 24 * self.speed) % self.paths.length;
        self.dirty = true;
        self.onFrame(Math.floor(self.frameFloat));
      }
      self.pointer.x += (self.pointer.tx - self.pointer.x) * 0.06;
      self.pointer.y += (self.pointer.ty - self.pointer.y) * 0.06;
      self.draw(t / 1000);
    }
    this.raf = requestAnimationFrame(loop);
  };
  StackScene.prototype.stop = function () {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  };
  StackScene.prototype.draw = function (time) {
    var gl = this.gl;
    if (!gl || !this.ready) return;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this.prog);
    var wide = this.opts.layout === 'panel' ? false : window.innerWidth > 1000;
    var offsetX = this.opts.offsetX != null ? this.opts.offsetX : (wide ? 1.12 : 0);
    var offsetY = this.opts.offsetY != null ? this.opts.offsetY : (wide ? 0.02 : 0.34);
    var baseScale = this.opts.scale || 0.72;
    var opacityMul = this.opts.opacity != null ? this.opts.opacity : 1;
    var crop = this.opts.crop || [0, 1];
    var proj = mat4Perspective(35 * Math.PI / 180, this.aspect || 1, 0.1, 20);
    var ry = Math.sin(time * 0.16) * 0.12 + this.pointer.x * 0.32;
    var rx = -0.06 + this.pointer.y * 0.16;
    var rot = mat3Mul(mat3RotY(ry), mat3RotX(rx));
    gl.uniformMatrix4fv(this.uProj, false, proj);
    gl.uniformMatrix3fv(this.uRot, false, rot);
    gl.uniform3f(this.uOffset, offsetX, offsetY, -4.2);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(this.uTex, 0);
    gl.uniform2f(this.uCrop, crop[0], crop[1]);
    var n = this.paths.length;
    var base = Math.floor(this.frameFloat);
    for (var i = 0; i < n; i++) {
      var z = ((i - (n - 1) / 2) / ((n - 1) / 2)) * 0.55 * this.spread;
      var scale = baseScale + 0.018 * Math.sin(i * 1.7 + time * 0.6);
      var opacity = (0.07 + 0.10 * (i / (n - 1))) * opacityMul;
      var ti = base;
      if (!this.tex[ti]) continue;
      gl.bindTexture(gl.TEXTURE_2D, this.tex[ti]);
      gl.uniform1f(this.uZ, z);
      gl.uniform1f(this.uScale, scale);
      gl.uniform1f(this.uOpacity, opacity);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    // A clear front frame, so the stack reads as a flame and not only a glow.
    var frontTex = this.tex[base];
    if (frontTex) {
      gl.bindTexture(gl.TEXTURE_2D, frontTex);
      gl.uniform1f(this.uZ, 0.62 * this.spread);
      gl.uniform1f(this.uScale, baseScale + 0.02);
      gl.uniform1f(this.uOpacity, 0.78 * opacityMul);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  };
  StackScene.prototype.setPlaying = function (v) {
    this.playing = !!v;
    if (this.playing) this.start(); else this.dirty = true;
  };
  StackScene.prototype.setSpeed = function (v) { this.speed = Number(v) || 1; };
  StackScene.prototype.setFrame = function (v) {
    this.frameFloat = Math.max(0, Math.min(this.paths.length - 0.001, Number(v) || 0));
    this.onFrame(Math.floor(this.frameFloat));
    this.dirty = true;
  };
  StackScene.prototype.setSpread = function (v) { this.spread = Number(v) || 1; this.dirty = true; };
  StackScene.prototype.destroy = function () {
    this.stop();
    if (this.io) this.io.disconnect();
    window.removeEventListener('resize', this._onResize);
    this.canvas.removeEventListener('pointermove', this._onPointer);
    this.canvas.removeEventListener('pointerleave', this._onLeave);
  };

  function initHero() {
    var hero = $('[data-hero]');
    if (!hero) return;
    var viewport = $('[data-hero-viewport]', hero);
    var modalBtn = $('#open-flipbook');
    if (viewport) {
      viewport.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        var r = viewport.getBoundingClientRect();
        viewport.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        viewport.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
      viewport.addEventListener('pointerleave', function () {
        viewport.style.setProperty('--px', '0');
        viewport.style.setProperty('--py', '0');
      });
    }
    var play = $('#hero-play');
    if (!play) {
      if (modalBtn) modalBtn.addEventListener('click', function () { openFlipbook(); });
      return;
    }
    var img = $('[data-hero-img]', hero);
    var scrub = $('#hero-scrub');
    var speed = $('#hero-speed');
    var frameEl = $('#hero-frame');
    var countEl = $('#hero-frame-count');
    var list = frames.plume;
    var state = { i: 0, playing: !reduceMotion, speed: 0.5, raf: 0, last: 0, painted: -1 };
    // Preload the 12 real frames so scrubbing does not flash.
    list.forEach(function (src) { var im = new Image(); im.src = src; });

    function paint(i) {
      i = Math.max(0, Math.min(list.length - 1, i));
      if (img && state.painted !== i) {
        img.src = list[i];
        img.alt = 'OpenEmber plume frame ' + (56 + i) + ', exported from the engine.';
        state.painted = i;
      }
      if (frameEl) frameEl.textContent = 'F ' + String(56 + i).padStart(3, '0');
      if (countEl) countEl.textContent = pad(i + 1) + ' / 12';
      if (scrub && document.activeElement !== scrub) scrub.value = String(i);
    }
    function start() {
      if (state.raf) return;
      state.last = performance.now();
      function loop(t) {
        state.raf = requestAnimationFrame(loop);
        var dt = Math.min(0.05, (t - state.last) / 1000 || 0);
        state.last = t;
        if (!state.playing) return;
        state.i = (state.i + dt * 24 * state.speed) % list.length;
        paint(Math.floor(state.i));
      }
      state.raf = requestAnimationFrame(loop);
    }
    function stop() { if (state.raf) cancelAnimationFrame(state.raf); state.raf = 0; }
    function setPlaying(v) {
      state.playing = v;
      if (play) {
        play.textContent = v ? 'Pause' : 'Play';
        play.setAttribute('aria-pressed', String(v));
      }
      if (v) start(); else stop();
    }
    if (play) play.addEventListener('click', function () { setPlaying(!state.playing); });
    if (scrub) scrub.addEventListener('input', function () {
      setPlaying(false);
      state.i = Number(scrub.value);
      paint(state.i);
    });
    if (speed) speed.addEventListener('change', function () { state.speed = Number(speed.value) || 0.5; });
    paint(0);
    setPlaying(state.playing);
  }

  /* ------------------------------------------------------------------------
     Flipbook modal
     ------------------------------------------------------------------------ */
  var flipState = null;
  function buildFlipbook() {
    var modal = $('#flipbook-modal');
    if (!modal) return null;
    var stage = $('#flip-stage-img');
    var grid = $('#flip-grid');
    var play = $('#flip-play');
    var scrub = $('#flip-scrub');
    var speed = $('#flip-speed');
    var frameEl = $('#flip-frame');
    var layoutButtons = $$('[data-flip-layout]', modal);
    var state = { i: 0, playing: true, speed: 1, raf: 0, last: 0, layout: 4 };
    function paint(i) {
      if (stage) {
        stage.src = frames.plume[i];
        stage.alt = 'OpenEmber plume frame ' + (56 + i) + ' of 67, exported from the engine.';
      }
      if (frameEl) frameEl.textContent = 'F ' + String(56 + i).padStart(3, '0') + ' · ' + pad(i + 1) + ' / 12';
      if (scrub && document.activeElement !== scrub) scrub.value = String(i);
      $$('.oe2-flip-cell', grid).forEach(function (b, j) {
        b.setAttribute('aria-current', String(j === i));
      });
    }
    function setPlaying(v) {
      state.playing = v;
      if (play) { play.textContent = v ? 'Pause' : 'Play'; play.setAttribute('aria-pressed', String(v)); }
      if (v) start(); else stop();
    }
    function start() {
      if (state.raf) return;
      state.last = performance.now();
      function loop(t) {
        state.raf = requestAnimationFrame(loop);
        var dt = Math.min(0.05, (t - state.last) / 1000 || 0);
        state.last = t;
        if (!state.playing) return;
        state.i = (state.i + dt * 24 * state.speed) % 12;
        paint(Math.floor(state.i));
      }
      state.raf = requestAnimationFrame(loop);
    }
    function stop() { if (state.raf) cancelAnimationFrame(state.raf); state.raf = 0; }
    if (grid) {
      frames.plume.forEach(function (src, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'oe2-flip-cell';
        b.setAttribute('aria-label', 'Show frame ' + (56 + i));
        b.innerHTML = '<img src="' + src + '" width="480" height="270" alt="" loading="lazy" decoding="async">';
        b.addEventListener('mouseenter', function () { state.i = i; paint(i); });
        b.addEventListener('focus', function () { state.i = i; paint(i); });
        b.addEventListener('click', function () { state.i = i; paint(i); setPlaying(false); });
        grid.appendChild(b);
      });
    }
    if (play) play.addEventListener('click', function () { setPlaying(!state.playing); });
    if (scrub) scrub.addEventListener('input', function () { state.i = Number(scrub.value); paint(state.i); setPlaying(false); });
    if (speed) speed.addEventListener('change', function () { state.speed = Number(speed.value); });
    layoutButtons.forEach(function (b) {
      b.addEventListener('click', function () {
        state.layout = Number(b.getAttribute('data-flip-layout'));
        layoutButtons.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        if (grid) {
          grid.classList.remove('layout-3', 'layout-6');
          if (state.layout === 3) grid.classList.add('layout-3');
          if (state.layout === 6) grid.classList.add('layout-6');
        }
      });
    });
    paint(0);
    return { state: state, setPlaying: setPlaying, start: start, stop: stop, paint: paint };
  }
  function openFlipbook() {
    var modal = $('#flipbook-modal');
    if (!modal) return;
    if (!flipState) flipState = buildFlipbook();
    modal.hidden = false;
    root.style.overflow = 'hidden';
    if (flipState) { flipState.state.i = 0; flipState.paint(0); flipState.setPlaying(!reduceMotion); }
    var close = $('#flip-close');
    if (close) close.focus();
  }
  function closeFlipbook() {
    var modal = $('#flipbook-modal');
    if (!modal) return;
    modal.hidden = true;
    root.style.overflow = '';
    if (flipState) flipState.setPlaying(false);
    var opener = $('#open-flipbook');
    if (opener) opener.focus();
  }
  function initFlipbook() {
    var modal = $('#flipbook-modal');
    if (!modal) return;
    var close = $('#flip-close');
    if (close) close.addEventListener('click', closeFlipbook);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeFlipbook(); });
    window.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); closeFlipbook(); }
      if (e.key === 'Tab') {
        var focusables = $$('button, [href], input, select', modal).filter(function (el) { return !el.disabled && el.offsetParent !== null; });
        if (!focusables.length) return;
        var first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Hash checker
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
        if (result) { result.className = 'oe2-hash-result'; result.textContent = 'Reading ' + file.name + ' …'; }
        file.arrayBuffer().then(function (buf) {
          return crypto.subtle.digest('SHA-256', buf);
        }).then(function (digest) {
          var actual = Array.from(new Uint8Array(digest)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
          var expected = current.getAttribute('data-hash');
          if (result) {
            result.className = 'oe2-hash-result ' + (actual === expected ? 'ok' : 'bad');
            result.innerHTML = (actual === expected ? '<b>Match.</b> The file is the published archive.' : '<b>No match.</b> This file is not the published archive.') +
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
    // "Use this hash" buttons on the asset cards select the same platform in the checker.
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

  /* ------------------------------------------------------------------------
     Gallery stage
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
    });
    if (stage) stage.addEventListener('keydown', function (e) {
      var cur = thumbs.findIndex(function (b) { return b.getAttribute('aria-current') === 'true'; });
      if (e.key === 'ArrowRight') { e.preventDefault(); set((cur + 1) % thumbs.length); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); set((cur - 1 + thumbs.length) % thumbs.length); }
    });
    set(0);
  }

  /* ------------------------------------------------------------------------
     Feature tabs, before/after, sheet, export, inspect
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
  function initBeforeAfter() {
    $$('[data-ba]').forEach(function (wrap) {
      var input = $('input[type="range"]', wrap);
      if (!input) return;
      function set() { wrap.style.setProperty('--ba', input.value + '%'); }
      input.addEventListener('input', set);
      set();
    });
  }
  function initSheets() {
    $$('[data-sheet]').forEach(function (wrap) {
      var stage = $('[data-sheet-stage]', wrap);
      var grid = $('[data-sheet-grid]', wrap);
      var play = $('[data-sheet-play]', wrap);
      var scrub = $('[data-sheet-scrub]', wrap);
      var frameEl = $('[data-sheet-frame]', wrap);
      var layoutButtons = $$('[data-sheet-layout]', wrap);
      var prefix = wrap.getAttribute('data-prefix') || 'flame';
      var list = frames[prefix] || frames.flame;
      var firstFrame = prefix === 'flame' ? 20 : 56;
      var state = { i: 0, playing: false, raf: 0, last: 0 };
      function paint(i) {
        if (stage) { stage.src = list[i]; stage.alt = 'OpenEmber ' + prefix + ' frame ' + (firstFrame + i) + ' of 67.'; }
        if (frameEl) frameEl.textContent = 'F ' + String(firstFrame + i).padStart(3, '0') + ' · ' + pad(i + 1) + ' / 12';
        if (scrub && document.activeElement !== scrub) scrub.value = String(i);
        $$('.oe2-sheet-cell', grid).forEach(function (b, j) { b.setAttribute('aria-current', String(j === i)); });
      }
      function start() {
        if (state.raf) return;
        state.last = performance.now();
        function loop(t) {
          state.raf = requestAnimationFrame(loop);
          var dt = Math.min(0.05, (t - state.last) / 1000 || 0);
          state.last = t;
          if (!state.playing) return;
          state.i = (state.i + dt * 12) % 12;
          paint(Math.floor(state.i));
        }
        state.raf = requestAnimationFrame(loop);
      }
      function stop() { if (state.raf) cancelAnimationFrame(state.raf); state.raf = 0; }
      function setPlaying(v) {
        state.playing = v;
        if (play) { play.textContent = v ? 'Pause' : 'Play'; play.setAttribute('aria-pressed', String(v)); }
        if (v) start(); else stop();
      }
      if (grid) {
        list.forEach(function (src, i) {
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'oe2-sheet-cell';
          b.setAttribute('aria-label', 'Show frame ' + (firstFrame + i));
          b.innerHTML = '<img src="' + src + '" width="480" height="270" alt="" loading="lazy" decoding="async"><span>' + String(firstFrame + i) + '</span>';
          b.addEventListener('mouseenter', function () { state.i = i; paint(i); });
          b.addEventListener('focus', function () { state.i = i; paint(i); });
          b.addEventListener('click', function () { state.i = i; paint(i); setPlaying(false); });
          grid.appendChild(b);
        });
      }
      if (play) play.addEventListener('click', function () { setPlaying(!state.playing); });
      if (scrub) scrub.addEventListener('input', function () { state.i = Number(scrub.value); paint(state.i); setPlaying(false); });
      layoutButtons.forEach(function (b) {
        b.addEventListener('click', function () {
          layoutButtons.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          if (grid) {
            grid.classList.remove('layout-3', 'layout-6');
            var n = b.getAttribute('data-sheet-layout');
            if (n === '3') grid.classList.add('layout-3');
            if (n === '6') grid.classList.add('layout-6');
          }
        });
      });
      paint(0);
    });
  }
  function initStack() {
    var wrap = $('[data-stack]');
    if (!wrap) return;
    var canvas = $('[data-stack-canvas]', wrap);
    var fallback = $('[data-stack-fallback]', wrap);
    var play = $('[data-stack-play]', wrap);
    var spread = $('[data-stack-spread]', wrap);
    var spreadVal = $('[data-stack-spread-val]', wrap);
    var speed = $('[data-stack-speed]', wrap);
    var frameEl = $('[data-stack-frame]', wrap);
    var note = $('[data-stack-note]', wrap);
    var scene = null;
    function fail() {
      wrap.classList.add('is-fallback');
      if (fallback) fallback.hidden = false;
      if (note) note.hidden = false;
      if (play) { play.disabled = true; play.textContent = 'Play'; }
      if (spread) spread.disabled = true;
      if (speed) speed.disabled = true;
    }
    if (reduceMotion || !canvas) { fail(); return; }
    try {
      scene = new StackScene(canvas, {
        frames: frames.plume,
        layout: 'panel',
        offsetX: 0,
        offsetY: -0.03,
        scale: 0.88,
        crop: [0.28, 0.72],
        opacity: 1.0,
        onFrame: function (i) { if (frameEl) frameEl.textContent = 'F ' + String(56 + i).padStart(3, '0'); },
        onFail: fail
      });
    } catch (e) { fail(); return; }
    if (play) play.addEventListener('click', function () {
      var next = play.getAttribute('aria-pressed') !== 'true';
      play.setAttribute('aria-pressed', String(next));
      play.textContent = next ? 'Pause' : 'Play';
      if (scene) scene.setPlaying(next);
    });
    if (spread) spread.addEventListener('input', function () {
      var v = Number(spread.value) || 1;
      if (scene) scene.setSpread(v);
      if (spreadVal) spreadVal.textContent = v.toFixed(2) + '×';
    });
    if (speed) speed.addEventListener('change', function () { if (scene) scene.setSpeed(Number(speed.value) || 0.5); });
  }

  function initExport() {
    $$('[data-export]').forEach(function (wrap) {
      var rows = $$('[data-export-row]', wrap);
      var preview = $('[data-export-preview]', wrap);
      var img = preview ? $('img', preview) : null;
      var cap = preview ? $('[data-export-cap]', preview) : null;
      var file = preview ? $('[data-export-file]', preview) : null;
      function set(row) {
        rows.forEach(function (r) { r.setAttribute('aria-current', String(r === row)); });
        var src = row.getAttribute('data-src');
        var kind = row.getAttribute('data-kind') || 'image';
        if (img) { img.hidden = kind !== 'image'; if (src) img.src = src; }
        if (file) { file.hidden = kind === 'image'; file.textContent = row.getAttribute('data-file') || ''; }
        if (cap) cap.innerHTML = '<b>' + row.getAttribute('data-title') + '</b><br>' + row.getAttribute('data-meta');
      }
      rows.forEach(function (r) {
        r.addEventListener('mouseenter', function () { set(r); });
        r.addEventListener('focus', function () { set(r); });
        r.addEventListener('click', function (e) { if (r.tagName === 'A') return; e.preventDefault(); set(r); });
      });
      if (rows[0]) set(rows[0]);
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
     Boot
     ------------------------------------------------------------------------ */
  function boot() {
    initHero();
    initFlipbook();
    initHash();
    initGallery();
    initTabs();
    initBeforeAfter();
    initSheets();
    initStack();
    initExport();
    initInspect();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
