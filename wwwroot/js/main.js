/* main.js — parallax scroll, reveal-on-scroll, navbar, mobile menu */
(function () {
  'use strict';

  var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mobileQuery = window.matchMedia('(max-width: 768px)');
  var prefersReduced = motionQuery.matches;

  /* --- Navbar scrolled state --- */
  var nav = document.getElementById('navbar');
  function onNav() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 24);
  }
  onNav();

  /* --- Mobile menu --- */
  var toggle = document.getElementById('nav-toggle');
  var menu = document.getElementById('nav-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) menu.classList.remove('open');
    });
  }

  /* --- Reveal on scroll --- */
  var revealEls = document.querySelectorAll('.reveal');
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('revealed'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('revealed');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* --- Parallax (scroll-based transform, rAF-throttled, GPU-friendly) ---
     Arah gerak: tanda minus pada y membuat layer background bergerak LEBIH LAMBAT
     daripada konten saat scroll (efek kedalaman, sesuai [DESIGN-HERO]).
     Hanya transform (translate3d) + will-change di CSS -> tetap di GPU, mulus 60fps.
     Versi lebih ringan saat viewport <= 768px (factor 0.5, parallax tetap aktif).
     Dimatikan total saat prefers-reduced-motion (semua transform dibersihkan). */
  var layers = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  var parallaxOn = !motionQuery.matches;
  var ticking = false;

  var update = function () {
    ticking = false;
    if (!parallaxOn) return;
    var vh = window.innerHeight;
    var factor = mobileQuery.matches ? 0.5 : 1; // lebih ringan di mobile (<= 768px)
    for (var i = 0; i < layers.length; i++) {
      var el = layers[i];
      var speed = parseFloat(el.getAttribute('data-parallax')) || 0;
      if (!speed) continue;
      var host = el.closest('section, header') || el.parentElement;
      if (!host) continue;
      var r = host.getBoundingClientRect();
      if (r.bottom < -120 || r.top > vh + 120) continue; // di luar viewport, skip
      var delta = r.top + r.height / 2 - vh / 2; // jarak pusat host dari pusat viewport
      var y = -delta * speed * factor; // minus => background lebih lambat dari konten
      el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
    }
  };
  var request = function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  };

  if (layers.length) {
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    if (motionQuery.addEventListener) {
      motionQuery.addEventListener('change', function (e) {
        parallaxOn = !e.matches;
        if (!parallaxOn) {
          for (var i = 0; i < layers.length; i++) layers[i].style.transform = '';
        } else {
          request();
        }
      });
    }
    update();
  }

  window.addEventListener('scroll', onNav, { passive: true });
})();
