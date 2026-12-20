/* Atelier concept: quiet reveal on scroll. Content is visible without JS and with reduced motion. */
(function () {
  var d = document, root = d.documentElement;
  if (!('IntersectionObserver' in window) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var items = d.querySelectorAll('.section__head, .cards > *, .concern__box, .lede, .stats li, .reach__item, .profile > div, .steps li, .chips li, .feature, .formnote, .corp > *');
  root.classList.add('fx');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  var groupIdx = new Map();
  items.forEach(function (el) {
    var p = el.parentElement, i = (groupIdx.get(p) || 0); groupIdx.set(p, i + 1);
    el.style.setProperty('--d', Math.min(i, 5) * 70 + 'ms');
    el.classList.add('rv'); io.observe(el);
  });
})();
