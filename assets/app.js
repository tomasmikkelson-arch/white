(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── шапка: скло після прокрутки (як на «Мапі рекомендованих медіа»)
  var top = document.querySelector('.top');
  var sentinel = document.querySelector('.hdr-sentinel');
  if (top && sentinel && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { top.classList.toggle('is-stuck', !e[0].isIntersecting); }).observe(sentinel);
  }

  // ── точки логотипа ІМІ підстрибують один раз при завантаженні
  var brand = document.querySelector('.brand');
  if (brand && !reduce) { brand.classList.add('is-wave'); setTimeout(function () { brand.classList.remove('is-wave'); }, 1100); }

  // ── меню: темна «пігулка» стоїть під активним розділом, світла їде за курсором
  var pill = document.querySelector('.nav__pill');
  var links = pill ? Array.prototype.slice.call(pill.querySelectorAll('.nav__link')) : [];
  var mlinks = Array.prototype.slice.call(document.querySelectorAll('.mnav a'));
  function place(cls, a) {
    if (!pill) return;
    if (!a) { pill.classList.remove(cls === 'ind' ? 'has-ind' : 'has-hov'); return; }
    pill.style.setProperty('--' + cls + '-x', a.offsetLeft + 'px');
    pill.style.setProperty('--' + cls + '-w', a.offsetWidth + 'px');
    pill.classList.add(cls === 'ind' ? 'has-ind' : 'has-hov');
  }
  links.forEach(function (a) { a.addEventListener('pointerenter', function () { place('hov', a); }); });
  if (pill) pill.addEventListener('pointerleave', function () { place('hov', null); });

  var active = null;
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  function spy() {
    var idx = -1;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < window.innerHeight * 0.45) idx = i; });
    var pick = idx >= 0 ? links[idx] : null;
    if (pick === active) return;
    active = pick;
    links.forEach(function (a, i) { if (i === idx) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    mlinks.forEach(function (a, i) { if (i === idx) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    place('ind', active);
  }
  var ticking = false;
  if (links.length) {
    spy();
    requestAnimationFrame(function () { pill.classList.add('is-live'); });
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; spy(); }); } }, { passive: true });
    window.addEventListener('resize', function () { place('ind', active); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place('ind', active); });
  }

  // ── мобільне меню
  var btn = document.querySelector('.hdr__menu');
  var mnav = document.getElementById('mobile-nav');
  function setOpen(v) {
    if (!btn || !mnav) return;
    btn.setAttribute('aria-expanded', v ? 'true' : 'false');
    btn.querySelector('.sr-only').textContent = v ? 'Закрити меню' : 'Відкрити меню';
    mnav.hidden = !v;
  }
  if (btn) btn.addEventListener('click', function () { setOpen(btn.getAttribute('aria-expanded') !== 'true'); });
  mlinks.forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  document.addEventListener('click', function (e) { if (mnav && !mnav.hidden && !e.target.closest('.top')) setOpen(false); });

  if (!('IntersectionObserver' in window) || reduce) return;
  root.classList.add('js');

  // ── стовпчики графіка виростають по черзі
  document.querySelectorAll('.bar i').forEach(function (i, n) { i.style.setProperty('--d', n * 70); });

  // ── поява елементів
  var io = new IntersectionObserver(function (entries) {
    var n = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      el.style.transitionDelay = (n++ * 80) + 'ms';
      el.classList.add('is-in');
      setTimeout(function () { el.style.transitionDelay = ''; }, 900);
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  document.querySelectorAll('.reveal, .stats').forEach(function (el) { io.observe(el); });
})();
