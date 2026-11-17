(function () {
  'use strict';

  document.querySelectorAll('[data-carousel]').forEach(function (carousel) {
    var track = carousel.querySelector('[data-carousel-track]');
    var slides = track ? Array.prototype.slice.call(track.children) : [];
    var prev = carousel.querySelector('[data-carousel-prev]');
    var next = carousel.querySelector('[data-carousel-next]');
    var dotsBox = carousel.querySelector('[data-carousel-dots]');
    var currentEl = carousel.querySelector('[data-carousel-current]');
    if (!track || !slides.length) return;

    var index = 0;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var dots = slides.map(function (_, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'carousel-dot';
      dot.setAttribute('aria-label', 'Слайд ' + (i + 1));
      dot.addEventListener('click', function () { go(i); });
      if (dotsBox) dotsBox.appendChild(dot);
      return dot;
    });

    function update() {
      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === index);
        dot.setAttribute('aria-current', i === index ? 'true' : 'false');
      });
      if (currentEl) currentEl.textContent = String(index + 1);
      if (prev) prev.disabled = index === 0;
      if (next) next.disabled = index === slides.length - 1;
    }

    function go(i) {
      index = Math.max(0, Math.min(i, slides.length - 1));
      track.scrollTo({
        left: index * track.clientWidth,
        behavior: reduce ? 'auto' : 'smooth',
      });
      update();
    }

    if (prev) prev.addEventListener('click', function () { go(index - 1); });
    if (next) next.addEventListener('click', function () { go(index + 1); });

    var scrollTimer = null;
    track.addEventListener('scroll', function () {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function () {
        var i = Math.round(track.scrollLeft / (track.clientWidth || 1));
        i = Math.max(0, Math.min(i, slides.length - 1));
        if (i !== index) {
          index = i;
          update();
        }
      }, 90);
    }, { passive: true });

    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        go(index - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        go(index + 1);
      }
    });

    update();
  });
})();
