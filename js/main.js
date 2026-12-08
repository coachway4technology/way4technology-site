/* ==========================================================================
   Way4Technology — core interactions (no dependencies)
   Navigation, carousel, filters, lightbox, forms, image fallback, page transitions
   ========================================================================== */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Image fallback: if an original photo is not in /images yet, show a clearly labelled placeholder */
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && !t.dataset.fallback) {
      t.dataset.fallback = '1';
      t.alt = (t.alt || 'Image') + ' (placeholder – original image not added yet)';
      t.src = 'images/placeholder.svg';
    }
  }, true);

  function init() {
    var header = document.getElementById('siteHeader');
    var burger = document.getElementById('hamburger');
    var links = document.getElementById('navLinks');
    var backdrop = document.getElementById('navBackdrop');
    var toTop = document.getElementById('toTop');
    if (!header) return;

    /* Sticky header: transparent → glass on scroll */
    function onScroll() {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
      if (toTop) toTop.classList.toggle('show', window.scrollY > 700);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

    /* Mobile menu */
    function setMenu(open) {
      links.classList.toggle('open', open);
      backdrop.classList.toggle('open', open);
      document.body.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function () { setMenu(!links.classList.contains('open')); });
    backdrop.addEventListener('click', function () { setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); closeDrops(); } });
    links.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

    /* Dropdowns (click/keyboard/touch; hover handled by CSS on desktop) */
    function closeDrops(except) {
      links.querySelectorAll('.has-drop').forEach(function (li) {
        if (li !== except) { li.classList.remove('open'); li.querySelector('button').setAttribute('aria-expanded', 'false'); }
      });
    }
    links.querySelectorAll('.has-drop > button').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var li = btn.parentElement; var open = !li.classList.contains('open');
        closeDrops(li); li.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open));
      });
    });
    document.addEventListener('click', function () { closeDrops(); });

    /* Page transition: fade out before navigating to another internal page */
    var fade = document.getElementById('pageFade');
    if (fade && !reduce) {
      document.querySelectorAll('a[href]').forEach(function (a) {
        var href = a.getAttribute('href');
        if (!href || href.charAt(0) === '#' || a.target === '_blank' || /^(https?:|mailto:|tel:)/.test(href)) return;
        a.addEventListener('click', function (e) {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
          if (href.split('#')[0] === (location.pathname.split('/').pop() || 'index.html')) return;
          e.preventDefault(); fade.classList.add('active');
          setTimeout(function () { location.href = href; }, 320);
        });
      });
      window.addEventListener('pageshow', function () { fade.classList.remove('active'); });
    }

    /* Magnetic buttons (desktop pointer only) */
    if (!reduce && window.matchMedia('(hover: hover)').matches) {
      document.querySelectorAll('.magnetic').forEach(function (el) {
        el.addEventListener('mousemove', function (e) {
          var r = el.getBoundingClientRect();
          el.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .22) + 'px,' + ((e.clientY - r.top - r.height / 2) * .3) + 'px)';
        });
        el.addEventListener('mouseleave', function () { el.style.transform = ''; });
      });
    }

    /* Touch devices: tap a course card image to toggle its preview */
    document.querySelectorAll('.course-media').forEach(function (m) {
      m.addEventListener('click', function () {
        if (window.matchMedia('(hover: none)').matches) m.closest('.course-card').classList.toggle('is-previewing');
      });
    });

    initCarousel();
    initFilters();
    initLightbox();
    initForms();
  }

  /* Testimonials carousel */
  function initCarousel() {
    var root = document.querySelector('[data-carousel]');
    if (!root) return;
    var track = root.querySelector('.carousel-track');
    var slides = track.children; var n = slides.length; var i = 0; var timer;
    var dotsBox = root.querySelector('.dots');
    for (var d = 0; d < n; d++) { (function (k) { var b = document.createElement('button'); b.setAttribute('aria-label', 'Show testimonial ' + (k + 1)); b.addEventListener('click', function () { go(k, true); }); dotsBox.appendChild(b); })(d); }
    function go(k, user) {
      i = (k + n) % n; track.style.transform = 'translateX(' + (-100 * i) + '%)';
      Array.prototype.forEach.call(dotsBox.children, function (b, idx) { b.classList.toggle('active', idx === i); });
      if (user) restart();
    }
    function restart() { clearInterval(timer); if (!reduce) timer = setInterval(function () { go(i + 1); }, 7000); }
    root.querySelector('.c-prev').addEventListener('click', function () { go(i - 1, true); });
    root.querySelector('.c-next').addEventListener('click', function () { go(i + 1, true); });
    root.addEventListener('mouseenter', function () { clearInterval(timer); });
    root.addEventListener('mouseleave', restart);
    var x0 = null;
    root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1), true); x0 = null; });
    go(0); restart();
  }

  /* Filter buttons (courses + gallery). Items carry data-cat="a b c" */
  function initFilters() {
    document.querySelectorAll('[data-filters]').forEach(function (bar) {
      var scope = document.querySelector(bar.getAttribute('data-filters'));
      if (!scope) return;
      function apply(cat) {
        bar.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.toggle('active', b.dataset.filter === cat); });
        scope.querySelectorAll('[data-cat]').forEach(function (it) {
          var show = cat === 'all' || it.dataset.cat.split(' ').indexOf(cat) > -1;
          it.style.display = show ? '' : 'none';
        });
      }
      bar.querySelectorAll('.filter-btn').forEach(function (b) { b.addEventListener('click', function () { apply(b.dataset.filter); history.replaceState(null, '', b.dataset.filter === 'all' ? location.pathname : '#' + b.dataset.filter); }); });
      var hash = location.hash.replace('#', '');
      if (hash && bar.querySelector('[data-filter="' + hash + '"]')) apply(hash);
    });
  }

  /* Lightbox for [data-lightbox] items */
  function initLightbox() {
    var lb = document.getElementById('lightbox'); if (!lb) return;
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox]'));
    if (!items.length) return;
    var img = lb.querySelector('img'); var cap = lb.querySelector('figcaption'); var idx = 0; var lastFocus;
    function visible() { return items.filter(function (it) { return it.offsetParent !== null; }); }
    function show(k) {
      var list = visible(); if (!list.length) return; idx = (k + list.length) % list.length;
      var it = list[idx]; var im = it.querySelector('img');
      img.src = it.getAttribute('data-full') || im.currentSrc || im.src; img.alt = im.alt;
      cap.textContent = it.getAttribute('data-caption') || im.alt;
    }
    function open(it) { lastFocus = document.activeElement; var list = visible(); show(list.indexOf(it)); lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); }
    function close() { lb.classList.remove('open'); document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
    items.forEach(function (it) { it.addEventListener('click', function () { open(it); }); });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  /* Enquiry form: client-side validation → opens WhatsApp with a prefilled message (no server / API keys needed) */
  function initForms() {
    var form = document.getElementById('enquiryForm'); if (!form) return;
    var status = document.getElementById('formStatus');
    function check(field) {
      var el = field.querySelector('input,select,textarea'); if (!el) return true; var v = el.value.trim(); var ok = true;
      if (el.required && !v) ok = false;
      if (ok && el.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) ok = false;
      if (ok && el.name === 'phone' && v && !/^(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/.test(v.replace(/\s+/g, ' '))) ok = false;
      field.classList.toggle('invalid', !ok); el.setAttribute('aria-invalid', String(!ok)); return ok;
    }
    form.querySelectorAll('.field').forEach(function (f) { var el = f.querySelector('input,select,textarea'); if (el) el.addEventListener('blur', function () { check(f); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.querySelector('.honeypot input').value) return; // bot trap
      var ok = true; form.querySelectorAll('.field').forEach(function (f) { if (!check(f)) ok = false; });
      if (!ok) { var bad = form.querySelector('.invalid input,.invalid select,.invalid textarea'); if (bad) bad.focus(); return; }
      var d = new FormData(form);
      var msg = 'Hi Way4Technology, I would like to enquire.\n' +
        'Name: ' + d.get('name') + '\nPhone: ' + d.get('phone') + '\nEmail: ' + d.get('email') +
        '\nEnquiry type: ' + d.get('type') + '\nCourse: ' + d.get('course') + '\nMessage: ' + d.get('message');
      window.open(window.W4_waLink(msg), '_blank', 'noopener');
      status.textContent = 'Thank you! WhatsApp has opened with your enquiry — just press Send. You can also email us at ' + window.W4_SITE.email + '.';
      form.reset();
    });
    /* Pre-select a course from ?course=Name */
    var qs = new URLSearchParams(location.search); var c = qs.get('course'); var ty = qs.get('type');
    if (ty) { var st = form.querySelector('select[name="type"]'); if (st) Array.prototype.forEach.call(st.options, function (o) { if (o.value === ty) st.value = ty; }); }
    if (c) { var sel = form.querySelector('select[name="course"]'); if (sel) Array.prototype.forEach.call(sel.options, function (o) { if (o.value === c) sel.value = c; }); }
  }

  if (document.getElementById('siteHeader')) init(); else document.addEventListener('w4:components-ready', init);
})();
