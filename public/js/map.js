(function () {
  'use strict';

  /**
   * Люди на карті.
   * name     — ім'я;
   * age      — вік (у дужках після імені);
   * lat/lng  — координати місця;
   * photo    — шлях до фото (файли лежать у public/images/people);
   * intro    — короткий опис;
   * storyUrl — посилання на статтю.
   */
  var PEOPLE = [
    {
      name: 'Дарія',
      age: 21,
      lat: 50.4501,
      lng: 30.5234,
      photo: '/images/people/daria.jpg',
      intro: 'Моє серце називає домом лише Київ: історія вимушеного переїзду та життя в Німеччині',
      storyUrl: '/articles/article-1'
    },
    {
      name: 'Ілля',
      age: 26,
      lat: 46.847802,
      lng: 30.07425,
      photo: '/images/people/illia.jpg',
      intro: 'Навчитися жити заново: шлях Іллі до самостійності',
      storyUrl: '/articles/article-2'
    },
    {
      name: 'Лариса',
      age: 22,
      lat: 47.112519,
      lng: 37.532864,
      photo: '/images/people/larisa.jpg',
      intro: 'Дім, який завжди із собою: історія Лариси з Маріуполя',
      storyUrl: '/articles/article-3'
    },
    {
      name: 'Олена',
      age: 44,
      lat: 50.911813,
      lng: 34.796024,
      photo: '/images/people/olena.jpg',
      intro: 'Я навчилася жити в іншій країні, але душею завжди прагну додому',
      storyUrl: '/articles/article-4'
    },
    {
      name: 'Дмитро',
      age: 42,
      lat: 47.843765,
      lng: 35.144151,
      photo: '/images/people/dmytro.jpg',
      intro: 'Дім може бути всюди, де ми живемо',
      storyUrl: '/articles/article-5'
    }
  ];

  var svg = document.getElementById('ukraine-svg');
  if (!svg) return;

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var VIEWBOX_W = 613;

  /* Прив'язка координат до карти (проєкція Меркатора) */
  var GEO = { west: 22.137, east: 40.228, north: 52.379, south: 44.386, x0: 0.25, w: 611.96, y0: 0.48, h: 407.03 };
  var merc = function (lat) { return Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)); };

  function project(lat, lng) {
    return {
      x: GEO.x0 + (lng - GEO.west) / (GEO.east - GEO.west) * GEO.w,
      y: GEO.y0 + (merc(GEO.north) - merc(lat)) / (merc(GEO.north) - merc(GEO.south)) * GEO.h
    };
  }

  var clamp = function (v, min, max) { return Math.min(Math.max(v, min), max); };
  var formatAge = function (age) { return '(' + age + ')'; };

  var layer = document.getElementById('markers-layer');
  var wrap = document.getElementById('map-wrapper');
  var tip = document.getElementById('tooltip');
  var pop = document.getElementById('popup');
  if (!layer || !wrap || !pop) return;

  var ui = {
    avatar: pop.querySelector('.map-popup-avatar'),
    name: pop.querySelector('.map-popup-name'),
    age: pop.querySelector('.map-popup-age'),
    intro: pop.querySelector('.map-popup-intro'),
    link: pop.querySelector('.map-popup-link'),
    close: pop.querySelector('.map-popup-close')
  };

  var markers = [];
  var active = null;

  function circle(cls, r) {
    var c = document.createElementNS(SVG_NS, 'circle');
    c.setAttribute('class', cls);
    c.setAttribute('r', r);
    return c;
  }

  /* ---------- Створення точок ---------- */
  PEOPLE.forEach(function (person, i) {
    if (typeof person.lat !== 'number' || typeof person.lng !== 'number') return;

    var pos = project(person.lat, person.lng);

    var g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('class', 'marker');
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', person.name);
    g.style.setProperty('--d', ((i * 0.37) % 2.2) + 's');

    var pulse = circle('pin-pulse', 5);
    var dot = circle('pin-dot', 5);
    var hit = circle('pin-hit', 14);
    g.appendChild(pulse);
    g.appendChild(dot);
    g.appendChild(hit);
    layer.appendChild(g);

    var m = { person: person, g: g, dot: dot, x: pos.x, y: pos.y };
    markers.push(m);

    g.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'mouse') showTip(m);
    });
    g.addEventListener('pointerleave', hideTip);
    g.addEventListener('focus', function () { showTip(m); });
    g.addEventListener('blur', hideTip);
    g.addEventListener('click', function () {
      active === m ? closePopup() : openPopup(m);
    });
    g.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        g.dispatchEvent(new Event('click'));
      }
    });
  });

  /* Розмір точки на екрані лишається сталим */
  function layoutMarkers() {
    var scale = svg.getBoundingClientRect().width / VIEWBOX_W || 1;
    var k = clamp(6 / (5 * scale), 0.7, 2.4);
    markers.forEach(function (m) {
      m.g.setAttribute('transform', 'translate(' + m.x + ' ' + m.y + ') scale(' + k + ')');
    });
  }

  /* ---------- Підказка з ім'ям ---------- */
  function showTip(m) {
    if (active === m || !tip) return;
    tip.textContent = m.person.name;
    var r = m.dot.getBoundingClientRect();
    var w = wrap.getBoundingClientRect();
    tip.style.left = (r.left + r.width / 2 - w.left) + 'px';
    tip.style.top = (r.top - w.top) + 'px';
    tip.classList.add('show');
  }

  function hideTip() {
    if (tip) tip.classList.remove('show');
  }

  /* ---------- Pop-up ---------- */
  function fillAvatar(person) {
    if (!ui.avatar) return;
    ui.avatar.replaceChildren();
    ui.avatar.style.background = '#ece7db';

    function showInitials() {
      var hue = 0;
      for (var i = 0; i < person.name.length; i++) {
        hue = (hue * 31 + person.name.charCodeAt(i)) % 360;
      }
      ui.avatar.replaceChildren(document.createTextNode(person.name.trim().charAt(0).toUpperCase()));
      ui.avatar.style.background = 'hsl(' + hue + ' 55% 45%)';
    }

    if (!person.photo) {
      showInitials();
      return;
    }

    var img = new Image();
    img.alt = person.name;
    img.onerror = showInitials;
    img.src = person.photo;
    ui.avatar.appendChild(img);
  }

  function openPopup(m) {
    var p = m.person;
    if (active) active.g.classList.remove('active');
    active = m;
    m.g.classList.add('active');
    hideTip();

    if (ui.name) ui.name.textContent = p.name;
    if (ui.age) ui.age.textContent = (p.age != null && p.age !== '') ? formatAge(p.age) : '';
    if (ui.intro) {
      ui.intro.textContent = p.intro || '';
      ui.intro.hidden = !p.intro;
    }
    fillAvatar(p);

    if (ui.link) {
      ui.link.hidden = !p.storyUrl;
      if (p.storyUrl) ui.link.href = p.storyUrl;
    }

    pop.hidden = false;
    placePopup();
    pop.classList.remove('enter');
    void pop.offsetWidth;
    pop.classList.add('enter');
  }

  function closePopup() {
    if (!active) return;
    active.g.classList.remove('active');
    active = null;
    pop.hidden = true;
  }

  function placePopup() {
    if (!active || pop.hidden) return;
    var r = active.dot.getBoundingClientRect();
    var w = wrap.getBoundingClientRect();
    var pw = pop.offsetWidth;
    var ph = pop.offsetHeight;
    var gap = 14;
    var pad = 8;
    var viewW = document.documentElement.clientWidth;

    var cx = r.left + r.width / 2;
    var left = clamp(cx, pad + pw / 2, viewW - pad - pw / 2);
    var above = r.top - ph - gap > pad;

    pop.setAttribute('data-side', above ? 'top' : 'bottom');
    pop.style.left = (left - w.left) + 'px';
    pop.style.top = ((above ? r.top - ph - gap : r.bottom + gap) - w.top) + 'px';
    pop.style.setProperty('--arrow-x', clamp(cx - left + pw / 2, 18, pw - 18) + 'px');
  }

  if (ui.close) {
    ui.close.addEventListener('click', function () {
      var g = active && active.g;
      closePopup();
      if (g) g.focus();
    });
  }

  document.addEventListener('click', function (e) {
    if (active && !pop.contains(e.target) && !e.target.closest('.marker')) closePopup();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && active) {
      var g = active.g;
      closePopup();
      g.focus();
    }
  });

  var onResize = function () {
    layoutMarkers();
    placePopup();
    hideTip();
  };

  window.addEventListener('resize', onResize);
  if ('ResizeObserver' in window) {
    new ResizeObserver(onResize).observe(svg);
  }
  layoutMarkers();
})();
