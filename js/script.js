(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;

  /* ===== PLACEHOLDER IMAGES (used until real files exist) ===== */
  function placeholder(label) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4b5fd"/><stop offset="1" stop-color="#fbcfe8"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><text x="400" y="310" font-family="sans-serif" font-size="34" fill="#fff" text-anchor="middle">' + label + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function guard(img) {
    img.addEventListener('error', function () { img.onerror = null; img.src = placeholder(img.dataset.ph || 'Image'); });
    if (img.complete && img.naturalWidth === 0) img.dispatchEvent(new Event('error'));
  }
  $$('img[data-ph]').forEach(guard);

  /* ===== THEME TOGGLE (manual only, saved in localStorage) ===== */
  var themeBtn = $('#themeBtn');
  function labelBtn() {
    var night = root.dataset.theme === 'night';
    themeBtn.setAttribute('aria-label', night ? 'Switch to day mode' : 'Switch to night mode');
  }
  labelBtn();
  themeBtn.addEventListener('click', function () {
    var next = root.dataset.theme === 'night' ? 'day' : 'night';
    document.body.classList.add('theming');
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    labelBtn();
    setTimeout(function () { document.body.classList.remove('theming'); }, 700);
  });

  /* ===== BACKGROUND STARS (lightweight, ~45 elements) ===== */
  var sky = $('#sky'), frag = document.createDocumentFragment();
  for (var i = 0; i < 45; i++) {
    var s = document.createElement('i'), sz = Math.random() * 2.5 + 1.5;
    s.style.cssText = 'left:' + Math.random() * 100 + '%;top:' + Math.random() * 100 + '%;width:' + sz + 'px;height:' + sz + 'px;--t:' + (3 + Math.random() * 4) + 's;--dl:' + (Math.random() * 4) + 's;--k:' + (sz * 0.012).toFixed(3);
    frag.appendChild(s);
  }
  sky.appendChild(frag);

  /* ===== MOBILE MENU + ACTIVE LINK ===== */
  var burger = $('#burger'), menu = $('#menu');
  function closeMenu() { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });

  var links = $$('#menu a');
  var spy = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section').forEach(function (sec) { spy.observe(sec); });

  /* ===== SCROLL REVEAL (plays once, staggered inside grids) ===== */
  ['.info-grid', '.skill-grid', '.proj-grid', '.sem-list', '.paper-grid', '.contact-grid'].forEach(function (sel) {
    $$(sel + ' > *').forEach(function (el, i) { el.style.setProperty('--sd', i * 0.12 + 's'); });
  });
  // staggered list items inside cards + footer entrance
  ['.skill ul', '.tl ul'].forEach(function (sel) {
    $$(sel).forEach(function (ul) { $$('li', ul).forEach(function (li, i) { li.style.setProperty('--i', i); }); });
  });
  $$('.footer').forEach(function (f) { f.classList.add('reveal'); });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(function (el) { io.observe(el); });

  /* ===== BACK TO TOP ===== */
  var toTop = $('#toTop');
  window.addEventListener('scroll', function () { toTop.classList.toggle('show', window.scrollY > 500); }, { passive: true });
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ===== OVERLAY HELPERS ===== */
  var lastFocus = null;
  function openOverlay(el) {
    lastFocus = document.activeElement;
    el.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('open'); }); });
    var c = $('[data-close]', el); if (c) c.focus();
  }
  function closeOverlay(el) {
    el.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(function () { el.hidden = true; }, 350);
    if (lastFocus) lastFocus.focus();
  }

  /* ===== PROJECT MODAL (edit text/screenshots here) ===== */
  var projects = {
    healthlens: {
      name: 'HealthLens',
      full: 'A Mobile Application for the Early Detection of Chronic and Serious Diseases.',
      desc: 'HealthLens is a Human-Computer Interaction (HCI) competition project focused on a mobile application for health-related assessment and early detection.',
      category: 'HCI Competition Project',
      contrib: ['Assisted in project planning.', 'Participated in project documentation.', 'Helped coordinate project tasks.', 'Collaborated with team members throughout the development process.'],
      shots: ['images/healthlens.webp'] // add more screenshot paths here
    },
    jeepes: {
      name: 'JeePeS',
      full: 'Cloud-Based Public Utility Jeepney Fleet Management and Real-Time Tracking System.',
      desc: 'JeePeS is a mobile and web-based system designed to support public utility jeepney fleet management, dispatch operations, and real-time vehicle tracking.',
      category: 'Capstone Project',
      contrib: ['Assisted in project planning and documentation.', 'Reviewed system pages, functions, and workflows.', 'Participated in task coordination.', 'Collaborated with team members throughout system development.'],
      shots: ['images/jeepes.webp'] // add more screenshot paths here
    }
  };
  var modal = $('#modal');
  $$('[data-open]').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = projects[b.dataset.open];
      $('#mTitle').textContent = p.name;
      $('#mFull').textContent = p.full;
      $('#mDesc').textContent = p.desc;
      $('#mCat').textContent = p.category;
      $('#mList').innerHTML = '';
      p.contrib.forEach(function (c) { var li = document.createElement('li'); li.textContent = c; $('#mList').appendChild(li); });
      $('#mShots').innerHTML = '';
      p.shots.forEach(function (src, i) {
        var im = new Image(); im.src = src; im.alt = p.name + ' screenshot ' + (i + 1); im.dataset.ph = p.name + ' screenshot';
        guard(im); $('#mShots').appendChild(im);
      });
      openOverlay(modal);
    });
  });

  /* ===== CLOSE: button, outside click, Escape ===== */
  modal.addEventListener('click', function (e) { if (e.target === modal || e.target.hasAttribute('data-close')) closeOverlay(modal); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) closeOverlay(modal);
  });

  /* ===== COVER PAGE VIEWER (lightbox with prev/next + arrow keys) ===== */
  var lb = $('#lightbox'), lbImg = $('#lbImg'), papers = $$('.paper img'), cur = 0;
  guard(lbImg);
  function showPaper(i, animate) {
    cur = (i + papers.length) % papers.length;
    function apply() { lbImg.dataset.ph = papers[cur].dataset.ph; lbImg.src = papers[cur].currentSrc || papers[cur].src; lbImg.alt = papers[cur].alt; lbImg.classList.remove('swap'); }
    if (animate) { lbImg.classList.add('swap'); setTimeout(apply, 220); } else apply();
  }
  $$('.paper-card').forEach(function (b, i) { b.addEventListener('click', function () { showPaper(i, false); openOverlay(lb); }); });
  $('#prev').addEventListener('click', function (e) { e.stopPropagation(); showPaper(cur - 1, true); });
  $('#next').addEventListener('click', function (e) { e.stopPropagation(); showPaper(cur + 1, true); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.hasAttribute('data-close')) closeOverlay(lb); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeOverlay(lb);
    if (e.key === 'ArrowLeft') showPaper(cur - 1, true);
    if (e.key === 'ArrowRight') showPaper(cur + 1, true);
  });

  /* ===== SCROLL EFFECTS: progress bar, nav shrink, parallax, timeline line ===== */
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bar = document.createElement('div');
  bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  var navEl = $('.nav'), hero = $('#home'), timeline = $('.timeline'), ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.pageYOffset || root.scrollTop || 0;
    var max = root.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    navEl.classList.toggle('scrolled', y > 24);
    if (reduceMotion) return;
    hero.style.setProperty('--hp', Math.min(y / (hero.offsetHeight * 0.8), 1).toFixed(3));
    sky.style.setProperty('--sy', -Math.min(y, 2000) + 'px');
    if (timeline) {
      var r = timeline.getBoundingClientRect();
      var p = (window.innerHeight * 0.65 - r.top) / r.height;
      timeline.style.setProperty('--tp', Math.max(0, Math.min(p, 1)).toFixed(3));
    }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();