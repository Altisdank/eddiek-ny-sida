/* Eddie K-temat: produktval, varukorg, sortering, galleri. Fristående, inga beroenden. */
(function () {
  var EK = window.EK || {};
  var root = (window.Shopify && Shopify.routes && Shopify.routes.root) || '/';
  var ajax = document.body && !document.body.classList.contains('no-ajax');

  function money(cents) {
    var fmt = EK.moneyFormat || '{{amount}} kr';
    var n = (cents / 100);
    var whole = n % 1 === 0;
    function grp(x, dec, ts, ds) { var p = x.toFixed(dec).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ts); return p.join(ds); }
    return fmt.replace(/\{\{\s*(\w+)\s*\}\}/, function (_, k) {
      if (k === 'amount_no_decimals' || k === 'amount_no_decimals_with_comma_separator') return grp(Math.round(n), 0, k.indexOf('comma') > -1 ? '.' : ' ', ',');
      if (k === 'amount_with_comma_separator') return whole ? grp(n, 0, '.', ',') : grp(n, 2, '.', ',');
      return whole ? grp(n, 0, ',', '.') : grp(n, 2, ',', '.');
    }).replace(/<[^>]*>/g, '');
  }

  /* Header-höjd för mobilmenyn */
  var hd = document.querySelector('.ek-hd-wrap');
  function setHd() { if (hd) document.documentElement.style.setProperty('--hd-bottom', hd.getBoundingClientRect().bottom + 'px'); }
  setHd(); window.addEventListener('resize', setHd); window.addEventListener('scroll', setHd, { passive: true });
  document.querySelectorAll('.ek-hd__menu').forEach(function (d) {
    d.addEventListener('toggle', setHd);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') d.open = false; });
  });

  /* Antal-knappar */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-qty]'); if (!b) return;
    var input = b.parentElement.querySelector('input'); if (!input) return;
    var min = parseInt(input.min || '0', 10);
    input.value = Math.max(min, (parseInt(input.value, 10) || 0) + parseInt(b.dataset.qty, 10));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });

  /* Toast */
  var toast = document.querySelector('.ek-toast'), tt;
  function say(html) {
    if (!toast) return;
    toast.innerHTML = html; toast.classList.add('on');
    clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('on'); }, 4200);
  }
  function setCount(n) {
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = n; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
    });
  }

  /* Produktformulär */
  document.querySelectorAll('.ek-pform').forEach(function (form) {
    var data = form.querySelector('.ek-variants');
    var variants = data ? JSON.parse(data.textContent) : [];
    var idInput = form.querySelector('input[name="id"]');
    var add = form.querySelector('[data-add]'), addLabel = form.querySelector('[data-add-label]');
    var msg = form.querySelector('.ek-pform__msg');
    var priceEl = document.querySelector('[data-price]');
    var sets = form.querySelectorAll('.ek-opt');

    function selected() { return Array.prototype.map.call(sets, function (fs) { var c = fs.querySelector('input:checked'); return c ? c.value : null; }); }
    function find(opts) { return variants.find(function (v) { return v.options.every(function (o, i) { return o === opts[i]; }); }); }

    function markAvailability() {
      var cur = selected();
      sets.forEach(function (fs, i) {
        fs.querySelectorAll('.ek-pill').forEach(function (p) {
          var val = p.querySelector('input').value, test = cur.slice(); test[i] = val;
          var v = find(test); p.classList.toggle('is-out', !v || !v.available);
        });
      });
    }

    function update() {
      var opts = selected(), v = find(opts);
      sets.forEach(function (fs, i) { var l = fs.querySelector('[data-opt-label]'); if (l) l.textContent = opts[i] || ''; });
      markAvailability();
      if (!v) { add.disabled = true; addLabel.textContent = 'Finns inte'; return; }
      idInput.value = v.id;
      add.disabled = !v.available;
      addLabel.textContent = v.available ? 'Lägg i varukorgen' : 'Slutsåld';
      if (priceEl) priceEl.innerHTML = (v.compare_at_price > v.price ? '<s>' + money(v.compare_at_price) + '</s>' : '') + '<span>' + money(v.price) + '</span>';
      if (window.history.replaceState) { var u = new URL(location.href); u.searchParams.set('variant', v.id); history.replaceState(null, '', u); }
      if (v.featured_media) {
        var item = document.querySelector('.ek-gallery__item[data-media-id="' + v.featured_media.id + '"]');
        if (item) {
          var track = item.parentElement;
          if (track.scrollWidth > track.clientWidth) track.scrollTo({ left: item.offsetLeft - track.offsetLeft - 16, behavior: 'smooth' });
          else if (item.getBoundingClientRect().top < 0 || item.getBoundingClientRect().top > innerHeight) item.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }
    sets.forEach(function (fs) { fs.addEventListener('change', update); });
    if (sets.length) markAvailability();

    if (!ajax || !window.fetch) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (add.disabled) return;
      msg.hidden = true; add.classList.add('is-loading');
      fetch(root + 'cart/add.js', { method: 'POST', headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, body: new FormData(form) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); })
        .then(function (item) {
          add.classList.remove('is-loading'); add.classList.add('is-done');
          var old = addLabel.textContent; addLabel.textContent = 'Tillagd!';
          setTimeout(function () { add.classList.remove('is-done'); addLabel.textContent = old; }, 1800);
          return fetch(root + 'cart.js').then(function (r) { return r.json(); }).then(function (cart) {
            setCount(cart.item_count);
            say('<span>' + (item.product_title || 'Varan') + ' ligger i varukorgen.</span><a href="' + (EK.cartUrl || '/cart') + '">Till varukorgen</a>');
          });
        })
        .catch(function (err) {
          add.classList.remove('is-loading');
          msg.textContent = (err && (err.description || err.message)) || 'Det gick inte att lägga till varan. Försök igen.';
          msg.hidden = false;
        });
    });
  });

  /* Varukorg: uppdatera automatiskt när antal ändras */
  var cartForm = document.querySelector('.ek-cart__form');
  if (cartForm) {
    var ct;
    cartForm.addEventListener('change', function (e) {
      if (e.target.name !== 'updates[]') return;
      clearTimeout(ct); ct = setTimeout(function () {
        var h = document.createElement('input'); h.type = 'hidden'; h.name = 'update'; h.value = '1';
        cartForm.appendChild(h); cartForm.submit();
      }, 450);
    });
  }

  /* Sortering i kollektion */
  document.querySelectorAll('[data-sort]').forEach(function (s) {
    s.addEventListener('change', function () { var u = new URL(location.href); u.searchParams.set('sort_by', s.value); u.searchParams.delete('page'); location.href = u; });
  });

  /* Galleri-prickar på mobil */
  document.querySelectorAll('.ek-gallery').forEach(function (g) {
    var track = g.querySelector('.ek-gallery__track'), dots = g.querySelectorAll('.ek-gallery__dots i');
    if (!dots.length) return;
    track.addEventListener('scroll', function () {
      var i = Math.round(track.scrollLeft / (track.scrollWidth / dots.length));
      dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
    }, { passive: true });
  });
})();
