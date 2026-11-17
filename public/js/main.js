(function () {
  'use strict';

  var body = document.body;
  var mq = window.matchMedia('(max-width: 899px)');
  var fab = document.getElementById('navFab');
  var closeBtn = document.getElementById('sidebarClose');
  var backdrop = document.getElementById('sidebarBackdrop');

  function isMobile() {
    return mq.matches;
  }

  function syncFab(open) {
    if (fab) fab.setAttribute('aria-expanded', String(open));
  }

  function openSidebar() {
    if (isMobile()) {
      body.classList.add('sidebar-mobile-open');
    } else {
      body.classList.remove('sidebar-collapsed');
    }
    syncFab(true);
  }

  function closeSidebar() {
    if (isMobile()) {
      body.classList.remove('sidebar-mobile-open');
    } else {
      body.classList.add('sidebar-collapsed');
    }
    syncFab(false);
  }

  if (fab) fab.addEventListener('click', openSidebar);
  if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
  if (backdrop) backdrop.addEventListener('click', closeSidebar);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isMobile() && body.classList.contains('sidebar-mobile-open')) {
      body.classList.remove('sidebar-mobile-open');
      syncFab(false);
      if (fab) fab.focus();
    }
  });

  mq.addEventListener('change', function () {
    if (!mq.matches) body.classList.remove('sidebar-mobile-open');
  });

  /* ---------- Поява секцій при скролі ---------- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  var counted = false;

  function startCounters() {
    if (counted) return;
    counted = true;

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.querySelectorAll('.chart-value[data-value]').forEach(function (el) {
      var target = Number(el.getAttribute('data-value'));
      if (!target) return;

      if (reduce) {
        el.textContent = target.toLocaleString('uk-UA');
        return;
      }

      var duration = 1300;
      var start = performance.now();
      el.textContent = '0';

      function tick(now) {
        var progress = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased).toLocaleString('uk-UA');
        if (progress < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
    });
  }

  function markVisible(el) {
    el.classList.add('is-visible');
    if (el.id === 'stats') startCounters();
  }

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          markVisible(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' });

    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(markVisible);
    startCounters();
  }

  /* ---------- Рік у підвалі ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
