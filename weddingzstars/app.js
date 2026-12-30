(function () {
  // Mobile menu
  var menuBtn = document.getElementById('menu-toggle');
  var mobNav = document.getElementById('mobile-nav');
  if (menuBtn && mobNav) {
    menuBtn.addEventListener('click', function () {
      var open = !mobNav.hidden;
      mobNav.hidden = open;
      menuBtn.setAttribute('aria-expanded', String(!open));
    });
  }

  // Hero search -> venues.html?q=...
  var heroForm = document.getElementById('hero-search-form');
  if (heroForm) {
    heroForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var inp = document.getElementById('hero-search-input');
      var q = inp ? inp.value.trim() : '';
      window.location.href = q ? 'venues.html?q=' + encodeURIComponent(q) : 'venues.html';
    });
  }

  // Home featured tier filter (max 3 visible)
  var homeTierBtns = document.querySelectorAll('[data-home-tier]');
  var homeVenues = document.querySelectorAll('[data-home-venue]');
  if (homeTierBtns.length && homeVenues.length) {
    function applyHomeTier(tier) {
      var shown = 0;
      homeVenues.forEach(function (card) {
        var match = tier === 'All' || card.getAttribute('data-tier') === tier;
        if (match && shown < 3) {
          card.hidden = false;
          shown++;
        } else {
          card.hidden = true;
        }
      });
    }
    applyHomeTier('All');
    homeTierBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        homeTierBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        applyHomeTier(btn.getAttribute('data-home-tier') || 'All');
      });
    });
  }

  // FAQ accordion
  document.querySelectorAll('[data-faq-btn]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      var ans = btn.nextElementSibling;
      btn.setAttribute('aria-expanded', String(!expanded));
      if (ans) ans.hidden = expanded;
    });
  });

  // Venues page filters
  var vCards = document.querySelectorAll('[data-venue-card]');
  if (vCards.length) {
    var params = new URLSearchParams(window.location.search);
    var state = {
      region: params.get('region') || 'All',
      tier: 'All',
      q: params.get('q') || ''
    };
    var vSearch = document.getElementById('venues-search');
    var vCount = document.getElementById('venues-count');
    var vEmpty = document.getElementById('venues-empty');
    var vGrid = document.getElementById('venues-grid');
    if (vSearch && state.q) vSearch.value = state.q;

    function syncSeg(attr, val) {
      document.querySelectorAll('[' + attr + ']').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute(attr) === val);
      });
    }
    function renderVenues() {
      syncSeg('data-v-region', state.region);
      syncSeg('data-v-tier', state.tier);
      var q = state.q.trim().toLowerCase();
      var n = 0;
      vCards.forEach(function (card) {
        var okR = state.region === 'All' || card.getAttribute('data-region') === state.region;
        var okT = state.tier === 'All' || card.getAttribute('data-tier') === state.tier;
        var okQ = !q || (card.getAttribute('data-search') || '').indexOf(q) !== -1;
        var show = okR && okT && okQ;
        card.hidden = !show;
        if (show) n++;
      });
      if (vCount) {
        vCount.textContent = 'Showing ' + n + ' of ' + vCards.length + ' featured Goa properties' + (state.q.trim() ? ' matching "' + state.q.trim() + '"' : '') + '.';
      }
      if (vEmpty) vEmpty.hidden = n > 0;
      if (vGrid) vGrid.hidden = n === 0;
    }
    document.querySelectorAll('[data-v-region]').forEach(function (b) {
      b.addEventListener('click', function () { state.region = b.getAttribute('data-v-region') || 'All'; renderVenues(); });
    });
    document.querySelectorAll('[data-v-tier]').forEach(function (b) {
      b.addEventListener('click', function () { state.tier = b.getAttribute('data-v-tier') || 'All'; renderVenues(); });
    });
    if (vSearch) {
      vSearch.addEventListener('input', function () { state.q = vSearch.value; renderVenues(); });
    }
    document.querySelectorAll('[data-area-pick]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.region = b.getAttribute('data-area-region') || 'All';
        state.q = b.getAttribute('data-area-pick') || '';
        if (vSearch) vSearch.value = state.q;
        renderVenues();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
    var vReset = document.getElementById('venues-reset');
    if (vReset) {
      vReset.addEventListener('click', function () {
        state = { region: 'All', tier: 'All', q: '' };
        if (vSearch) vSearch.value = '';
        renderVenues();
      });
    }
    renderVenues();
  }

  // Services page category filter
  var sCards = document.querySelectorAll('[data-svc-card]');
  var sBtns = document.querySelectorAll('[data-svc-cat]');
  if (sCards.length && sBtns.length) {
    var sCount = document.getElementById('svc-count');
    sBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-svc-cat') || 'All';
        sBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var shown = 0;
        sCards.forEach(function (c) {
          var ok = cat === 'All' || c.getAttribute('data-cat') === cat;
          c.hidden = !ok;
          if (ok) shown++;
        });
        if (sCount) sCount.textContent = 'Showing ' + shown + ' service areas';
      });
    });
  }

  // Budget estimator
  var estSlider = document.getElementById('est-guests');
  if (estSlider) {
    var est = { guests: 150, nights: 2, region: 'North Goa', tier: 'Premium 4-Star' };
    var stayRates = {
      'Boutique Beachfront': [11500, 15500],
      'Premium 4-Star': [14000, 20500],
      'Luxury 5-Star': [23000, 34000]
    };
    var decorRates = {
      'Boutique Beachfront': [11, 16],
      'Premium 4-Star': [17, 25],
      'Luxury 5-Star': [26, 40]
    };
    function updateEst() {
      var rooms = Math.ceil(est.guests / 2);
      var r = stayRates[est.tier];
      var d = decorRates[est.tier];
      var nightMult = est.nights === 3 ? 1.2 : 1;
      var stayMin = Math.round((rooms * est.nights * r[0]) / 100000);
      var stayMax = Math.round((rooms * est.nights * r[1]) / 100000);
      var decMin = Math.round(d[0] * nightMult);
      var decMax = Math.round(d[1] * nightMult);
      var plan = est.tier === 'Luxury 5-Star' || est.guests >= 240 ? 'Platinum Plan' : (est.tier === 'Boutique Beachfront' && est.guests <= 115 ? 'Silver Plan' : 'Gold Plan');
      var airport = est.region === 'North Goa' ? 'Manohar Intl (GOX)' : 'Dabolim (GOI)';
      document.getElementById('est-guests-out').textContent = est.guests + ' Guests';
      document.getElementById('est-rooms').textContent = rooms + ' Rooms';
      document.getElementById('est-stay').textContent = '₹' + stayMin + 'L – ₹' + stayMax + 'L';
      document.getElementById('est-decor').textContent = '₹' + decMin + 'L – ₹' + decMax + 'L';
      document.getElementById('est-total').textContent = '₹' + (stayMin + decMin) + 'L – ₹' + (stayMax + decMax) + 'L';
      document.getElementById('est-plan').textContent = plan;
      document.getElementById('est-airport').textContent = airport;
      var cta = document.getElementById('est-cta');
      if (cta) {
        cta.textContent = 'Lock Proposal for ' + plan + ' →';
        cta.href = 'contact.html?plan=' + encodeURIComponent(plan);
      }
    }
    estSlider.addEventListener('input', function () { est.guests = Number(estSlider.value); updateEst(); });
    document.querySelectorAll('[data-est-nights]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('[data-est-nights]').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        est.nights = Number(b.getAttribute('data-est-nights'));
        updateEst();
      });
    });
    document.querySelectorAll('[data-est-region]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('[data-est-region]').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        est.region = b.getAttribute('data-est-region');
        updateEst();
      });
    });
    document.querySelectorAll('[data-est-tier]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('[data-est-tier]').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        est.tier = b.getAttribute('data-est-tier');
        updateEst();
      });
    });
    updateEst();
  }

  // Consultation forms + ?plan= prefill
  var planParam = new URLSearchParams(window.location.search).get('plan');
  document.querySelectorAll('[data-consult-wrapper]').forEach(function (wrap) {
    var form = wrap.querySelector('[data-consult-form]');
    var okBox = wrap.querySelector('[data-consult-success]');
    if (!form || !okBox) return;
    if (planParam) {
      var sel = form.querySelector('select[name="service"]');
      if (sel) {
        var needle = planParam.toLowerCase().replace(' plan', '');
        for (var i = 0; i < sel.options.length; i++) {
          if (sel.options[i].value.toLowerCase().indexOf(needle) !== -1) {
            sel.selectedIndex = i;
            break;
          }
        }
      }
    }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = form.fullName.value.trim();
      var phone = form.phone.value.trim();
      var email = form.email.value.trim();
      var valid = true;
      function setErr(field, msg) {
        var el = form.querySelector('[data-err="' + field + '"]');
        if (!el) return;
        el.textContent = msg || '';
        el.hidden = !msg;
      }
      setErr('fullName', ''); setErr('phone', ''); setErr('email', '');
      if (name.length < 2) { setErr('fullName', 'Please enter your full name.'); valid = false; }
      if (phone.replace(/\D/g, '').length < 10) { setErr('phone', 'Enter a valid 10-digit phone or WhatsApp number.'); valid = false; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setErr('email', 'Please enter a valid email address.'); valid = false; }
      if (!valid) return;
      var ref = 'GWZ-' + String(Date.now()).slice(-5);
      var region = form.region.value;
      var month = form.eventMonth.value;
      var service = form.service.value;
      var summary = okBox.querySelector('[data-success-summary]');
      if (summary) {
        summary.textContent = 'Thank you, ' + name + '. Your brief for ' + region + ' in ' + month + ' (' + service + ') is logged under reference ' + ref + '.';
      }
      var waBtn = okBox.querySelector('[data-wa-handoff]');
      if (waBtn) {
        var msg = 'Hello WeddingzStars (Ref ' + ref + '), I am ' + name + ' (' + phone + '). Exploring a ' + region + ' wedding in ' + month + ' — ' + service + '.';
        waBtn.href = 'https://wa.me/917666679004?text=' + encodeURIComponent(msg);
      }
      form.hidden = true;
      okBox.hidden = false;
    });
    var resetBtn = okBox.querySelector('[data-reset-form]');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        form.reset();
        okBox.hidden = true;
        form.hidden = false;
      });
    }
  });
})();
