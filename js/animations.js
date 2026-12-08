/* ==========================================================================
   Way4Technology — animations
   GSAP + ScrollTrigger (loaded from CDN with `defer`) enhance the base behaviour.
   If GSAP fails to load, Intersection Observer reveals + CSS animations still work.
   Everything respects prefers-reduced-motion.
   ========================================================================== */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Split headline text into words for the reveal effect */
  function splitWords(el) {
    var i = 0;
    (function walk(node, grad) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
            var outer = document.createElement('span'); outer.className = 'word';
            var inner = document.createElement('span'); inner.textContent = w; inner.style.setProperty('--i', i++);
            if (grad) inner.className = 'grad-text'; // gradient text is applied per word so background-clip keeps working
            outer.appendChild(inner); frag.appendChild(outer);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) {
          var g = grad || n.classList.contains('grad-text');
          if (n.classList.contains('grad-text')) n.classList.remove('grad-text');
          walk(n, g);
        }
      });
    })(el, false);
  }

  /* Animated particle network for the hero (lightweight canvas, pauses off-screen) */
  function initParticles() {
    var holder = document.querySelector('[data-particles]'); if (!holder || reduce) return;
    var canvas = document.createElement('canvas'); holder.appendChild(canvas);
    var ctx = canvas.getContext('2d'); var w, h, pts = [], raf, running = true, mouse = { x: -999, y: -999 };
    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2); w = holder.clientWidth; h = holder.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(70, Math.max(24, (w * h) / 22000)));
      pts = []; for (var i = 0; i < count; i++) pts.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.6 + .8 });
    }
    function frame() {
      if (!running) return; ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i]; p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1;
        var dx = p.x - mouse.x, dy = p.y - mouse.y, dm = dx * dx + dy * dy;
        if (dm < 14000) { p.x += dx * .004; p.y += dy * .004; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fillStyle = 'rgba(32,217,232,.85)'; ctx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], ax = p.x - q.x, ay = p.y - q.y, d = ax * ax + ay * ay;
          if (d < 13000) { ctx.strokeStyle = 'rgba(100,140,255,' + (0.28 * (1 - d / 13000)) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
      }
      raf = requestAnimationFrame(frame);
    }
    size(); frame();
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 200); });
    (holder.closest('.hero') || holder.parentElement).addEventListener('mousemove', function (e) { var r = holder.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    new IntersectionObserver(function (en) { var vis = en[0].isIntersecting; if (vis && !running) { running = true; frame(); } else if (!vis) { running = false; cancelAnimationFrame(raf); } }).observe(holder);
  }

  /* Count-up numbers: <b data-count="15" data-suffix="+"> */
  function countUp(el) {
    var end = parseFloat(el.dataset.count), suf = el.dataset.suffix || '', pre = el.dataset.prefix || '';
    if (reduce) { el.textContent = pre + end + suf; return; }
    var start = performance.now(), dur = 1600;
    (function tick(t) { var p = Math.min((t - start) / dur, 1); el.textContent = pre + Math.round(end * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(tick); })(start);
  }

  function initReveals() {
    var targets = document.querySelectorAll('[data-reveal], [data-count], .split-text');
    if (!('IntersectionObserver' in window)) { targets.forEach(function (t) { t.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return; var t = e.target; t.classList.add('in');
        if (t.hasAttribute('data-count')) countUp(t); io.unobserve(t);
      });
    }, { threshold: .15, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(function (t, i) { if (t.hasAttribute('data-reveal') && !t.style.getPropertyValue('--d')) { var sib = t.parentElement ? Array.prototype.indexOf.call(t.parentElement.children, t) : 0; t.style.setProperty('--d', (Math.min(sib, 6) * 0.08) + 's'); } io.observe(t); });
  }

  function initGsap() {
    if (!window.gsap || reduce) return;
    var gsap = window.gsap; if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);
    /* Hero entrance */
    var heroItems = document.querySelectorAll('.hero [data-hero]');
    if (heroItems.length) gsap.from(heroItems, { y: 36, opacity: 0, duration: 1, ease: 'power3.out', stagger: .12, delay: .15, clearProps: 'transform,opacity' });
    var visual = document.querySelector('.hero-visual');
    if (visual) gsap.from(visual, { x: 60, opacity: 0, scale: .94, duration: 1.2, ease: 'power3.out', delay: .3 });
    if (!window.ScrollTrigger) return;
    /* Parallax on marked images / orbs */
    document.querySelectorAll('[data-parallax]').forEach(function (el) {
      var amt = parseFloat(el.dataset.parallax) || 60;
      gsap.to(el, { y: -amt, ease: 'none', scrollTrigger: { trigger: el.parentElement || el, start: 'top bottom', end: 'bottom top', scrub: .6 } });
    });
    /* Image reveal: soft scale-in inside frames */
    document.querySelectorAll('.image-frame img').forEach(function (img) {
      gsap.fromTo(img, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'center center', scrub: .5 } });
    });
  }

  function start() {
    document.querySelectorAll('.split-text').forEach(splitWords);
    initParticles(); initReveals();
    var hero = document.querySelector('.hero h1.split-text'); if (hero) requestAnimationFrame(function () { hero.classList.add('words-in'); });
    if (window.gsap) initGsap(); else window.addEventListener('load', initGsap);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
