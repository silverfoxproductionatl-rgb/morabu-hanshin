/* MORABU HANSHIN sample. Common card component, nav, swipe. Design by Silver Fox Production ATL, Inc. */
(function () {
  'use strict';
  var doc = document, body = doc.body;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- nav ---------- */
  var burger = doc.querySelector('.nav__burger'), links = doc.getElementById('navlinks');
  function setMenu(open) {
    if (!burger) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    links.classList.toggle('is-open', open);
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    links.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth > 1060) setMenu(false); });
  }

  /* ---------- card modal (one component for every card) ---------- */
  var modal = doc.getElementById('modal');
  if (!modal) return;
  var panel = modal.querySelector('.modal__panel');
  var mediaEl = modal.querySelector('.modal__media');
  var tagEl = modal.querySelector('.modal__tag');
  var titleEl = modal.querySelector('.modal__title');
  var contentEl = modal.querySelector('.modal__content');
  var scrollEl = modal.querySelector('.modal__scroll');
  var countEl = modal.querySelector('.modal__count');
  var prevBtn = modal.querySelector('.modal__arrow--prev');
  var nextBtn = modal.querySelector('.modal__arrow--next');
  var closeBtn = modal.querySelector('.modal__close');
  var state = { cards: [], i: -1, opener: null, scrollY: 0, open: false };
  var cardOf = function (el) { return el.closest('[data-card]'); };

  function fill(card) {
    var img = card.querySelector('.card__media img');
    mediaEl.innerHTML = '';
    if (img) {
      var im = new Image(); im.src = img.currentSrc || img.src; im.alt = img.alt; im.draggable = false;
      mediaEl.appendChild(im);
    }
    tagEl.textContent = card.querySelector('.card__tag').textContent;
    titleEl.textContent = card.querySelector('.card__title').textContent;
    contentEl.innerHTML = card.querySelector('.card__full').innerHTML;
    scrollEl.scrollTop = 0;
    countEl.textContent = state.cards.length > 1 ? (state.i + 1) + ' / ' + state.cards.length : '';
    modal.classList.toggle('is-single', state.cards.length < 2);
    contentEl.querySelectorAll('a[href^="http"]').forEach(function (a) { a.target = '_blank'; a.rel = 'noopener'; });
  }

  function lock() {
    state.scrollY = window.pageYOffset;
    body.style.top = (-state.scrollY) + 'px';
    body.classList.add('is-locked');
  }
  function unlock() {
    body.classList.remove('is-locked');
    body.style.top = '';
    var html = doc.documentElement, prev = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    window.scrollTo(0, state.scrollY);
    html.style.scrollBehavior = prev;
  }

  function openAt(card) {
    var group = card.closest('[data-group]');
    state.cards = Array.prototype.slice.call(group.querySelectorAll('[data-card]'));
    state.i = state.cards.indexOf(card);
    state.opener = card;
    modal.setAttribute('data-variant', group.getAttribute('data-variant'));
    fill(card);
    lock();
    modal.hidden = false; modal.setAttribute('aria-hidden', 'false');
    state.open = true;
    requestAnimationFrame(function () { requestAnimationFrame(function () { modal.classList.add('is-open'); panel.focus({ preventScroll: true }); }); });
  }

  function closeModal() {
    if (!state.open) return;
    state.open = false;
    modal.classList.remove('is-open');
    panel.style.transform = ''; panel.style.opacity = '';
    var done = function () {
      modal.hidden = true; modal.setAttribute('aria-hidden', 'true');
      unlock();
      if (state.opener) state.opener.focus({ preventScroll: true });
    };
    if (reduce) done(); else setTimeout(done, 260);
  }

  function go(dir) {
    if (state.cards.length < 2) return;
    state.i = (state.i + dir + state.cards.length) % state.cards.length;
    fill(state.cards[state.i]);
    state.opener = state.cards[state.i];
    panel.classList.remove('slide-next', 'slide-prev', 'is-snap');
    panel.style.transform = ''; panel.style.opacity = '';
    void panel.offsetWidth;
    if (!reduce) panel.classList.add(dir > 0 ? 'slide-next' : 'slide-prev');
  }

  /* open: click / Enter / Space (ignore clicks that were drags) */
  doc.addEventListener('click', function (e) {
    var c = cardOf(e.target);
    if (!c || e.target.closest('.modal')) return;
    openAt(c);
  });
  doc.addEventListener('keydown', function (e) {
    if (state.open) return;
    var c = e.target.matches && e.target.matches('[data-card]') ? e.target : null;
    if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openAt(c); }
  });

  /* close / arrows */
  modal.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) { if (suppressClick) return; closeModal(); }
  });
  prevBtn.addEventListener('click', function () { go(-1); });
  nextBtn.addEventListener('click', function () { go(1); });
  doc.addEventListener('keydown', function (e) {
    if (!state.open) return;
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'Tab') { // focus trap
      var f = Array.prototype.slice.call(modal.querySelectorAll('button,a[href],[tabindex="0"]')).filter(function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (doc.activeElement === first || doc.activeElement === panel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- drag / swipe ---------- */
  var suppressClick = false;
  function snapBack() {
    panel.classList.add('is-snap');
    panel.style.transform = ''; panel.style.opacity = '';
    setTimeout(function () { panel.classList.remove('is-snap'); }, 260);
  }
  function follow(dx, dy) {
    panel.style.transform = 'translate(' + dx + 'px,' + dy + 'px)' + (dy ? ' scale(' + Math.max(.9, 1 - dy / 1400) + ')' : '');
    panel.style.opacity = dy ? Math.max(.4, 1 - dy / 420) : Math.max(.55, 1 - Math.abs(dx) / 700);
  }

  /* mouse and pen: horizontal drag on the panel (left button) */
  var m = null;
  panel.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    if (e.target.closest('a,button,input,select,textarea')) return;
    m = { x: e.clientX, y: e.clientY, dx: 0, moved: false, id: e.pointerId };
  });
  window.addEventListener('pointermove', function (e) {
    if (!m || e.pointerId !== m.id) return;
    var dx = e.clientX - m.x, dy = e.clientY - m.y;
    if (!m.moved) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) { if (Math.abs(dy) > 8) m = null; return; }
      m.moved = true; modal.classList.add('is-dragging-x'); panel.classList.add('is-dragging');
      var sel = window.getSelection && window.getSelection(); if (sel && sel.removeAllRanges) sel.removeAllRanges();
    }
    m.dx = dx; follow(dx, 0);
  });
  function endMouse(e) {
    if (!m || (e && e.pointerId !== m.id)) return;
    var s = m; m = null;
    modal.classList.remove('is-dragging-x'); panel.classList.remove('is-dragging');
    if (!s.moved) return;
    suppressClick = true; setTimeout(function () { suppressClick = false; }, 60);
    if (Math.abs(s.dx) > 90 && state.cards.length > 1) go(s.dx < 0 ? 1 : -1); else snapBack();
  }
  window.addEventListener('pointerup', endMouse);
  window.addEventListener('pointercancel', endMouse);
  panel.addEventListener('dragstart', function (e) { e.preventDefault(); });

  /* touch: horizontal swipe follows the finger, downward swipe closes (only when scrolled to top) */
  var t = null;
  panel.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { t = null; return; }
    var p = e.touches[0];
    t = { x: p.clientX, y: p.clientY, axis: null, dx: 0, dy: 0, top: scrollEl.scrollTop <= 0, onScroll: !!e.target.closest('.modal__scroll') };
  }, { passive: true });
  panel.addEventListener('touchmove', function (e) {
    if (!t || e.touches.length !== 1) return;
    var p = e.touches[0], dx = p.clientX - t.x, dy = p.clientY - t.y;
    if (!t.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.2) t.axis = 'x';
      else if (dy > 0 && scrollEl.scrollTop <= 0 && t.top) t.axis = 'y';
      else { t.axis = 'scroll'; }
      if (t.axis !== 'scroll') panel.classList.add('is-dragging');
    }
    if (t.axis === 'x') { e.preventDefault(); t.dx = dx; follow(dx, 0); }
    else if (t.axis === 'y') { e.preventDefault(); t.dy = Math.max(0, dy); follow(0, t.dy); }
  }, { passive: false });
  function endTouch() {
    if (!t) return;
    var s = t; t = null;
    panel.classList.remove('is-dragging');
    if (s.axis === 'x') {
      suppressClick = true; setTimeout(function () { suppressClick = false; }, 60);
      if (Math.abs(s.dx) > 60 && state.cards.length > 1) go(s.dx < 0 ? 1 : -1); else snapBack();
    } else if (s.axis === 'y') {
      if (s.dy > 110) closeModal(); else snapBack();
    }
  }
  panel.addEventListener('touchend', endTouch);
  panel.addEventListener('touchcancel', endTouch);

  /* trackpad: two finger horizontal scroll */
  var acc = 0, accT = 0;
  panel.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || state.cards.length < 2) return;
    e.preventDefault();
    var now = Date.now();
    if (now - accT > 220) acc = 0;
    accT = now; acc += e.deltaX;
    if (Math.abs(acc) > 110) { go(acc > 0 ? 1 : -1); acc = 0; accT = now + 400; }
  }, { passive: false });
})();

/* ---------- client list cube ---------- */
(function () {
  var root = document.querySelector('[data-ccube]');
  if (!root) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cube = root.querySelector('.ccube__cube'), stage = root.querySelector('.ccube__stage');
  var faces = [].slice.call(root.querySelectorAll('.ccube__face')), tabs = [].slice.call(root.querySelectorAll('.ccube__tab'));
  var n = faces.length, cur = 0, turn = 0, timer = null, held = false, W = 0;
  function layout() {
    W = stage.clientWidth;
    var h = 0;
    faces.forEach(function (f) { f.style.height = 'auto'; h = Math.max(h, f.offsetHeight); });
    faces.forEach(function (f, i) { f.style.height = h + 'px'; f.style.transform = 'rotateY(' + (i * 360 / n) + 'deg) translateZ(' + (W / 2 / Math.tan(Math.PI / n)) + 'px)'; });
    stage.style.height = h + 'px';
    apply(true);
  }
  function apply(instant) {
    var r = W / 2 / Math.tan(Math.PI / n);
    cube.style.transition = (instant || reduce) ? 'none' : '';
    cube.style.transform = 'translateZ(' + (-r) + 'px) rotateY(' + (-turn * 360 / n) + 'deg)';
    cur = ((turn % n) + n) % n;
    faces.forEach(function (f, i) { f.setAttribute('aria-hidden', i === cur ? 'false' : 'true'); });
    tabs.forEach(function (t, i) { t.setAttribute('aria-pressed', i === cur ? 'true' : 'false'); });
  }
  function go(to) {
    var d = ((to - cur) % n + n) % n; if (d > n / 2) d -= n;
    turn += d; apply();
  }
  function start() { stop(); if (reduce || held) return; timer = setInterval(function () { turn += 1; apply(); }, 5500); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { go(i); start(); }); });
  ['mouseenter', 'focusin', 'touchstart'].forEach(function (ev) { root.addEventListener(ev, function () { held = true; stop(); }, { passive: true }); });
  ['mouseleave', 'focusout'].forEach(function (ev) { root.addEventListener(ev, function () { held = false; start(); }); });
  root.addEventListener('touchend', function () { setTimeout(function () { held = false; start(); }, 6000); }, { passive: true });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
  var sx = null, sy = null, moved = false;
  stage.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; held = true; stop(); });
  stage.addEventListener('pointerup', function (e) {
    if (sx === null) return;
    var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) { turn += dx < 0 ? 1 : -1; apply(); }
  });
  stage.addEventListener('pointercancel', function () { sx = null; });
  root.classList.add('is-3d');
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(layout, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  layout(); start();
})();
