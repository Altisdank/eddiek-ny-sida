/* Eddie K – startsida v2: rörelse. Fristående, inga beroenden. */
(function () {
  var root = document.querySelector('.ek');
  if (!root || root.dataset.ekInit) return;
  root.dataset.ekInit = '1';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;

  /* Intåg när saker syns */
  var seen = root.querySelectorAll('[data-io]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.18 });
    seen.forEach(function (el) { io.observe(el); });
  } else { seen.forEach(function (el) { el.classList.add('is-in'); }); }

  /* Siffror som rullar fram (t.ex. 25) */
  root.querySelectorAll('[data-roll]').forEach(function (el) {
    var to = String(el.dataset.roll); el.textContent = ''; el.setAttribute('aria-label', to);
    to.split('').forEach(function (d, i) {
      var col = document.createElement('span'); col.setAttribute('aria-hidden', 'true');
      for (var r = 0; r < 2 + i; r++) for (var n = 0; n < 10; n++) col.insertAdjacentHTML('beforeend', '<i>' + n + '</i>');
      col.insertAdjacentHTML('beforeend', '<i>' + d + '</i>');
      el.appendChild(col);
      var steps = col.children.length - 1;
      var go = function () { col.style.transform = 'translateY(' + (-steps) + 'em)'; };
      if (reduce) { col.style.transition = 'none'; go(); return; }
      col.style.transitionDelay = (i * 0.15) + 's';
      new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { go(); o.disconnect(); } }, { threshold: .5 }).observe(el);
    });
  });

  /* Videoklipp: ljud direkt (lågt), tonar ut när man scrollar förbi */
  root.querySelectorAll('.ek-clip').forEach(function (c) {
    var v = c.querySelector('video'), b = c.querySelector('.ek-clip__sound');
    if (!v || !b) return;
    var label = b.querySelector('span'), BASE = 0.3, userMuted = false, live = false, heard = 0, MAX = 2;
    var evs = ['pointerdown', 'keydown', 'touchstart'];
    v.loop = true; v.setAttribute('playsinline', ''); v.volume = BASE;
    function setBtn() { var on = !v.muted && !v.paused; b.setAttribute('aria-pressed', on ? 'true' : 'false'); label.textContent = on ? 'Stäng av ljud' : 'Slå på ljud'; }
    function fade() {
      if (!live || userMuted) return;
      var r = c.getBoundingClientRect(), f = Math.max(0, Math.min(1, r.bottom / (r.height * 0.6)));
      v.volume = BASE * f;
      v.muted = f < 0.03; /* iPhone kan inte sänka volymen, där tystas ljudet i stället */
      setBtn();
    }
    function start(e) { /* webbläsaren blockerade ljud: starta vid första klick/tryck */
      evs.forEach(function (t) { window.removeEventListener(t, start, true); });
      if (userMuted || (e && b.contains(e.target))) return; /* klick på knappen sköts av knappen */
      live = true; v.muted = false; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); fade();
    }
    if (reduce) { v.removeAttribute('autoplay'); v.pause(); }
    else {
      v.muted = false;
      var p = v.play();
      if (p && p.then) p.then(function () { live = true; fade(); }).catch(function () {
        v.muted = true; v.play().catch(function () {});
        evs.forEach(function (t) { window.addEventListener(t, start, true); });
        setBtn();
      });
    }
    window.addEventListener('scroll', fade, { passive: true });
    /* Ljudet spelas max 2 gånger, sen stängs det av automatiskt (klippet rullar vidare tyst) */
    var last = 0;
    v.addEventListener('timeupdate', function () {
      if (v.currentTime < last - 0.5 && !v.muted && ++heard >= MAX) { userMuted = true; v.muted = true; setBtn(); }
      last = v.currentTime;
    });
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!v.muted && !v.paused) { userMuted = true; v.muted = true; }
      else { userMuted = false; live = true; heard = 0; v.muted = false; fade(); if (v.muted) { v.muted = false; v.volume = BASE; } var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
      setBtn();
    });
    setBtn();
  });

  /* Sneak peek: designerna byts av bakom tejpen */
  root.querySelectorAll('.ek-peek').forEach(function (pk) {
    var im = pk.querySelectorAll('img'); if (im.length < 2 || reduce) return;
    var i = 0; setInterval(function () { im[i].classList.remove('on'); i = (i + 1) % im.length; im[i].classList.add('on'); }, 2600);
  });

  if (reduce) return;

  /* Löpremsa som reagerar på scroll */
  var tracks = root.querySelectorAll('.ek-ticker__track');
  var x = 0, vel = 0, lastY = window.scrollY, skew = 0;
  window.addEventListener('scroll', function () { vel += (window.scrollY - lastY) * 0.35; lastY = window.scrollY; }, { passive: true });

  /* Jätteordet längst ner sträcks ut när det kommer in i bild */
  var big = root.querySelector('.ek-big div');

  function frame() {
    vel *= 0.9;
    x -= 0.6 + Math.abs(vel) * 0.25;
    skew += ((Math.max(-12, Math.min(12, vel * 0.6))) - skew) * 0.12;
    tracks.forEach(function (t) {
      var half = t.scrollWidth / 2; if (half && -x > half) x += half;
      t.style.transform = 'translateX(' + x + 'px) skewX(' + (-skew) + 'deg)';
    });
    if (big) {
      var r = big.getBoundingClientRect(), vh = window.innerHeight;
      var p = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.8)));
      big.style.setProperty('--w', (62 + p * 63).toFixed(1));
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  if (!fine) return;

  /* 3D-lutning på hero-bild och canvas */
  function tilt(area, target, amt, parallax) {
    if (!area || !target) return;
    area.addEventListener('mousemove', function (e) {
      var b = area.getBoundingClientRect(), px = (e.clientX - b.left) / b.width - .5, py = (e.clientY - b.top) / b.height - .5;
      target.style.setProperty('--ry', (px * amt) + 'deg'); target.style.setProperty('--rx', (-py * amt) + 'deg');
      target.style.setProperty('--gx', (px + .5) * 100 + '%'); target.style.setProperty('--gy', (py + .5) * 100 + '%');
      if (parallax) { parallax.style.setProperty('--px', (-px * 18) + 'px'); parallax.style.setProperty('--py', (-py * 14) + 'px'); }
    });
    area.addEventListener('mouseleave', function () {
      ['--rx', '--ry'].forEach(function (p) { target.style.setProperty(p, '0deg'); });
      if (parallax) { parallax.style.setProperty('--px', '0px'); parallax.style.setProperty('--py', '0px'); }
    });
  }
  var photo = root.querySelector('.ek-photo');
  tilt(root.querySelector('.ek-stage'), photo, 10, photo && photo.querySelector('img'));
  tilt(root.querySelector('.ek-lim__art'), root.querySelector('.ek-lim__frame'), 14);

  /* Produkter: lutning + gul markör */
  var cur = document.createElement('div'); cur.className = 'ek-cursor'; cur.setAttribute('aria-hidden', 'true'); cur.textContent = 'Visa';
  root.appendChild(cur);
  root.querySelectorAll('.ek-card').forEach(function (c) {
    var m = c.querySelector('.ek-card__media');
    c.addEventListener('mousemove', function (e) {
      cur.style.setProperty('--cx', e.clientX + 'px'); cur.style.setProperty('--cy', e.clientY + 'px');
      var b = m.getBoundingClientRect(), px = (e.clientX - b.left) / b.width - .5, py = (e.clientY - b.top) / b.height - .5;
      m.querySelectorAll('img').forEach(function (i) { i.style.setProperty('--ry', (px * 16) + 'deg'); i.style.setProperty('--rx', (-py * 12) + 'deg'); });
    });
    c.addEventListener('mouseenter', function (e) { cur.style.setProperty('--cx', e.clientX + 'px'); cur.style.setProperty('--cy', e.clientY + 'px'); cur.classList.add('on'); });
    c.addEventListener('mouseleave', function () {
      cur.classList.remove('on');
      m.querySelectorAll('img').forEach(function (i) { i.style.setProperty('--ry', '0deg'); i.style.setProperty('--rx', '0deg'); });
    });
  });

  /* Magnetiska knappar */
  root.querySelectorAll('.ek-btn').forEach(function (b) {
    b.addEventListener('mousemove', function (e) {
      var r = b.getBoundingClientRect();
      b.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * .25) + 'px');
      b.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * .35) + 'px');
    });
    b.addEventListener('mouseleave', function () { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
  });
})();
