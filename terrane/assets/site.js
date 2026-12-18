/* OpenEmber product pages - small, dependency-free interactions. */
(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     Theme (shares mer-theme with the portfolio pages)
     ------------------------------------------------------------------------ */
  var themeBtn = $('#theme');
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeBtn) themeBtn.setAttribute('aria-label', theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    try { localStorage.setItem('mer-theme', theme); } catch (e) {}
  }
  if (themeBtn && root.getAttribute('data-theme') === 'light') {
    themeBtn.setAttribute('aria-label', 'Switch to dark theme');
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      toast(next === 'light' ? 'Light theme' : 'Dark theme');
    });
  }

  /* ------------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------------ */
  function toast(msg) {
    var host = $('#toasts');
    if (!host) return;
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    host.appendChild(el);
    setTimeout(function () {
      el.classList.add('out');
      setTimeout(function () { el.remove(); }, 350);
    }, 2200);
  }

  /* ------------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------------ */
  var menuBtn = $('#menu-btn');
  var mnav = $('#mnav');
  if (menuBtn && mnav) {
    var closeMenu = function () {
      mnav.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.textContent = 'Menu';
    };
    menuBtn.addEventListener('click', function () {
      var open = !mnav.classList.contains('open');
      mnav.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? 'Close' : 'Menu';
    });
    $$('a', mnav).forEach(function (a) { a.addEventListener('click', closeMenu); });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mnav.classList.contains('open')) {
        closeMenu();
        menuBtn.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 880 && mnav.classList.contains('open')) closeMenu();
    });
  }

  /* ------------------------------------------------------------------------
     Scroll progress hairline
     ------------------------------------------------------------------------ */
  function updateProgress() {
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    var p = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
    root.style.setProperty('--scroll-p', p.toFixed(4));
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  /* ------------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------------ */
  var rv = $$('.rv');
  if (rv.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      rv.forEach(function (el) { el.classList.add('in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.06, rootMargin: '0px 0px -40px 0px' });
      rv.forEach(function (el) { io.observe(el); });
    }
  }

  /* ------------------------------------------------------------------------
     Copy buttons
     ------------------------------------------------------------------------ */
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy') || '';
      var done = function () {
        var old = btn.textContent;
        btn.textContent = 'Copied';
        toast('Copied to clipboard');
        setTimeout(function () { btn.textContent = old; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { toast('Copy failed'); });
      } else {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { toast('Copy failed'); }
        ta.remove();
      }
    });
  });

  /* ------------------------------------------------------------------------
     Image lightbox (real screenshots only)
     ------------------------------------------------------------------------ */
  var lightbox = $('#lightbox');
  var lbImg = $('#lb-img');
  var lbTitle = $('#lb-title');
  var lbClose = $('#lb-close');
  var lastFocus = null;

  function openLightbox(btn) {
    if (!lightbox || !lbImg) return;
    var src = btn.getAttribute('data-zoom');
    var title = btn.getAttribute('data-title') || '';
    var img = btn.querySelector('img');
    lastFocus = btn;
    lbImg.src = src;
    lbImg.alt = img ? img.alt : title;
    if (lbTitle) lbTitle.textContent = title;
    lightbox.hidden = false;
    lightbox.classList.add('open');
    root.style.overflow = 'hidden';
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lbImg) return;
    lightbox.classList.remove('open');
    lightbox.hidden = true;
    lbImg.removeAttribute('src');
    root.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  $$('[data-zoom]').forEach(function (btn) {
    btn.addEventListener('click', function () { openLightbox(btn); });
  });
  if (lightbox && lbImg) {
    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    window.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
      if (e.key === 'Tab') {
        // Only one focusable control in the dialog: keep focus on it.
        e.preventDefault();
        if (lbClose) lbClose.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Compare table filter ("All rows" / "Gaps only")
     ------------------------------------------------------------------------ */
  var compare = $('[data-compare]');
  if (compare) {
    var filterBtns = $$('[data-filter]', compare);
    var rows = $$('tr.oe-row', compare);
    var groups = $$('tbody.oe-group', compare);
    var countEl = $('[data-compare-count]', compare);

    function setFilter(mode) {
      filterBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === mode));
      });
      var visible = 0;
      rows.forEach(function (row) {
        var show = mode === 'all' || row.getAttribute('data-gap') === 'true';
        row.hidden = !show;
        if (show) visible += 1;
      });
      groups.forEach(function (group) {
        var any = $$('tr.oe-row', group).some(function (row) { return !row.hidden; });
        group.hidden = !any;
      });
      if (countEl) {
        countEl.textContent = mode === 'gaps'
          ? 'Showing ' + visible + ' open item' + (visible === 1 ? '' : 's')
          : 'Showing ' + visible + ' items';
      }
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () { setFilter(btn.getAttribute('data-filter')); });
    });
    setFilter('all');
  }
})();
