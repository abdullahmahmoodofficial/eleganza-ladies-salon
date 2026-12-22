/*
 * Eleganza Ladies Salon — Website #34 of the 100 Websites Challenge
 * Built by Abdullah Mahmood.
 *
 * Shared behaviour for all 6 pages (index, treatments, packages,
 * booking, about, contact). Every feature is guarded: a page simply
 * skips the features it does not contain, so one file serves the
 * whole site. No backend: bookings show an on-page confirmation only,
 * built with textContent (no innerHTML for user input).
 */
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }
  function on(el, ev, fn) { if (el) el.addEventListener(ev, fn); }
  function rs(n) { return 'Rs. ' + Number(n).toLocaleString('en-PK'); }

  /* --- Mobile menu ----------------------------------------------------- */
  var menuBtn = $('menuBtn'), navLinks = $('navLinks');
  on(menuBtn, 'click', function () {
    var open = navLinks.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  on(navLinks, 'click', function (e) {
    if (e.target.tagName === 'A') {
      navLinks.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });

  /* --- Treatments filter by category (treatments page) ----------------- */
  var svcGrid = $('svcGrid'), filterNote = $('filterNote');
  var filterBtns = document.querySelectorAll('.filter-btn');
  if (svcGrid && filterBtns.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var f = btn.getAttribute('data-filter');
        var shown = 0;
        svcGrid.querySelectorAll('.svc').forEach(function (card) {
          var cats = (card.getAttribute('data-cat') || '').split(' ');
          var show = f === 'all' || cats.indexOf(f) > -1;
          card.style.display = show ? '' : 'none';
          if (show) shown++;
        });
        if (filterNote) {
          filterNote.textContent = f === 'all'
            ? 'Showing all 9 treatments — prices include products and a complimentary head massage on hair services.'
            : 'Showing ' + shown + ' treatment' + (shown === 1 ? '' : 's') +
              ' — prices include products and a complimentary head massage on hair services.';
        }
      });
    });
  }

  /* --- Booking form + live cost estimate + reference + WhatsApp -------- */
  var treatPick = $('treatPick'), pkgPick = $('pkgPick'), addonPick = $('addonPick');
  var branchPick = $('branchPick');
  var custName = $('custName'), phone = $('phone');
  var bookDate = $('bookDate'), bookTime = $('bookTime');
  var sumTreat = $('sumTreat'), sumBranch = $('sumBranch'), sumDate = $('sumDate');
  var sumAddons = $('sumAddons'), sumTotal = $('sumTotal');
  if (treatPick && pkgPick) {
    var sel = { kind: 'treatment', name: 'Signature Facial', fee: 5000 };
    var branch = 'Johar Town (Main)';
    var addons = { massage: false, blowdry: false, lashes: false };
    var ADDON_FEES = { massage: 1000, blowdry: 1500, lashes: 2000 };
    var ADDON_NAMES = { massage: 'Head Massage', blowdry: 'Blow-Dry Finish', lashes: 'Lash Extensions' };
    var today = new Date();
    if (bookDate) bookDate.min = today.toISOString().split('T')[0];
    function fmtDate(v) {
      if (!v) return 'Select a date';
      var d = new Date(v + 'T00:00:00');
      return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    }
    function calc() {
      var addonFee = 0, names = [];
      Object.keys(addons).forEach(function (k) {
        if (addons[k]) { addonFee += ADDON_FEES[k]; names.push(ADDON_NAMES[k]); }
      });
      return { addonFee: addonFee, names: names, total: sel.fee + addonFee };
    }
    function update() {
      var c = calc();
      if (sumTreat) sumTreat.textContent = sel.name + ' · ' + rs(sel.fee);
      if (sumBranch) sumBranch.textContent = branch;
      if (sumDate) sumDate.textContent = fmtDate(bookDate ? bookDate.value : '') +
        (bookTime && bookTime.value ? ' · ' + bookTime.value : '');
      if (sumAddons) sumAddons.textContent = c.names.length
        ? c.names.join(', ') + ' · ' + rs(c.addonFee)
        : 'None';
      if (sumTotal) sumTotal.textContent = rs(c.total);
    }
    function pickService(kind, btn) {
      treatPick.querySelectorAll('button').forEach(function (b) { b.classList.remove('active'); });
      pkgPick.querySelectorAll('button').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      sel = { kind: kind, name: btn.getAttribute('data-name'), fee: Number(btn.getAttribute('data-fee')) };
      update();
    }
    treatPick.addEventListener('click', function (e) {
      if (e.target.tagName !== 'BUTTON') return;
      pickService('treatment', e.target);
    });
    pkgPick.addEventListener('click', function (e) {
      if (e.target.tagName !== 'BUTTON') return;
      pickService('package', e.target);
    });
    if (branchPick) branchPick.addEventListener('click', function (e) {
      if (e.target.tagName !== 'BUTTON') return;
      branchPick.querySelectorAll('button').forEach(function (b) { b.classList.remove('active'); });
      e.target.classList.add('active');
      branch = e.target.getAttribute('data-branch');
      update();
    });
    if (addonPick) addonPick.addEventListener('click', function (e) {
      if (e.target.tagName !== 'BUTTON') return;
      var key = e.target.getAttribute('data-addon');
      addons[key] = !addons[key];
      e.target.classList.toggle('active', addons[key]);
      update();
    });
    [bookDate, bookTime].forEach(function (el) {
      if (el) el.addEventListener('change', update);
    });
    // Preselect from ?treatment= / ?package= links on other pages.
    var params = new URLSearchParams(window.location.search);
    var pre = params.get('treatment') || params.get('package');
    if (pre) {
      var btn = document.querySelector('button[data-name="' + pre.replace(/"/g, '') + '"]');
      if (btn) pickService(params.get('package') ? 'package' : 'treatment', btn);
    }
    update();

    // Confirmation messages are built with DOM nodes + textContent only,
    // so anything the visitor types is shown as plain text and can never
    // inject markup into the page.
    function msgEl(tag, text) { var n = document.createElement(tag); if (text != null) n.textContent = text; return n; }
    function msgText(text) { return document.createTextNode(text); }

    var bookForm = $('bookForm');
    if (bookForm) bookForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var box = $('successBox');
      box.textContent = '';
      var waWrap = $('waWrap'), waLink = $('waLink');
      if (waWrap) waWrap.hidden = true;
      if (!custName.value.trim() || !phone.value.trim() || !bookDate.value || !bookTime.value) {
        box.className = 'success show'; box.style.borderColor = '#d97706'; box.style.background = 'var(--gold-soft)';
        box.appendChild(msgEl('b', '⚠️ Almost there!'));
        box.appendChild(document.createElement('br'));
        box.appendChild(msgText('Please fill in your name, mobile number, a date and a time, then submit again.'));
        box.scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
      }
      // Booking reference, e.g. EL-7K2Q9A — generated in the browser only.
      var chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', ref = 'EL-';
      for (var i = 0; i < 6; i++) ref += chars[Math.floor(Math.random() * chars.length)];
      var c = calc();
      box.className = 'success show'; box.style.borderColor = '#22a06b'; box.style.background = '';
      box.appendChild(msgEl('b', '✅ Appointment booked!'));
      box.appendChild(document.createElement('br'));
      box.appendChild(msgText('Thank you, ' + custName.value.trim() + '! Your '));
      box.appendChild(msgEl('b', sel.name));
      box.appendChild(msgText(' is booked at our '));
      box.appendChild(msgEl('b', branch));
      box.appendChild(msgText(' branch on '));
      box.appendChild(msgEl('b', fmtDate(bookDate.value)));
      box.appendChild(msgText(' at '));
      box.appendChild(msgEl('b', bookTime.value));
      box.appendChild(msgText('. Estimated total: '));
      box.appendChild(msgEl('b', rs(c.total)));
      box.appendChild(msgText('. Your booking reference is '));
      box.appendChild(msgEl('b', ref));
      box.appendChild(msgText('.'));
      box.appendChild(document.createElement('br'));
      box.appendChild(msgText('We will call '));
      box.appendChild(msgEl('b', phone.value.trim()));
      box.appendChild(msgText(' shortly to confirm your appointment.'));
      // WhatsApp confirmation: opens a pre-filled message to the salon.
      if (waWrap && waLink) {
        var msg = 'Hello Eleganza! I would like to confirm booking ' + ref + ': ' +
          sel.name + ' at ' + branch + ' on ' + fmtDate(bookDate.value) + ' at ' + bookTime.value +
          '. Estimated total: ' + rs(c.total) + '. My name is ' + custName.value.trim() + '.';
        waLink.href = 'https://wa.me/923006543210?text=' + encodeURIComponent(msg);
        waWrap.hidden = false;
      }
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  /* --- Contact form (contact page): on-page confirmation only ---------- */
  var contactForm = $('contactForm'), contactResult = $('contactResult');
  if (contactForm && contactResult) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      contactResult.textContent = '';
      var name = $('cName').value.trim(), ph = $('cPhone').value.trim(), msg = $('cMsg').value.trim();
      if (!name || !ph || !msg) {
        contactResult.className = 'success show'; contactResult.style.borderColor = '#d97706';
        contactResult.textContent = 'Please fill in your name, mobile number and message.';
        return;
      }
      contactResult.className = 'success show'; contactResult.style.borderColor = '#22a06b';
      var b = document.createElement('b'); b.textContent = '✅ Inquiry received — thank you, ' + name + '! ';
      contactResult.appendChild(b);
      contactResult.appendChild(document.createTextNode('The Eleganza team will reply to ' + ph + ' during opening hours. To talk now, call 0300 654 3210.'));
    });
  }

  /* --- FAQ accordion (about page) -------------------------------------- */
  document.querySelectorAll('.faq-item button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.parentElement, wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(function (i) {
        i.classList.remove('open');
        i.querySelector('button').setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* --- Highlight today's hours (contact page) --------------------------- */
  var day = new Date().getDay();
  document.querySelectorAll('#hoursTable tr[data-day]').forEach(function (tr) {
    if (Number(tr.getAttribute('data-day')) === day) {
      tr.classList.add('today');
      tr.cells[0].innerHTML += ' · <small>Today</small>'; // static label only, no user input
    }
  });

  /* --- Hero status: "Open Now" only during the salon's own ------------ */
  /* opening hours (see the hours table); otherwise closed. Times are   */
  /* minutes after midnight: Mon–Thu & Sat 10:00=600 to 21:00=1260,     */
  /* Fri 10:00–13:00 (600–780) & 15:00–21:00 (900–1260), Sun 11:00=660   */
  /* to 19:00=1140.                                                     */
  function openAt(d) {
    var mins = d.getHours() * 60 + d.getMinutes(), dow = d.getDay();
    function within(a, b) { return mins >= a && mins < b; }
    if (dow === 0) return within(660, 1140);                  // Sunday 11:00 AM – 7:00 PM
    if (dow === 5) return within(600, 780) || within(900, 1260); // Friday, Jummah break 1–3 PM
    return within(600, 1260);                                 // Mon–Thu & Sat 10:00 AM – 9:00 PM
  }
  var statusTitle = $('statusTitle'), statusDot = $('statusDot');
  if (statusTitle && statusDot) {
    function updateStatus() {
      var open = openAt(new Date());
      statusTitle.textContent = open ? 'Open Now' : 'Closed — Opens 10:00 AM';
      statusDot.classList.toggle('closed', !open);
    }
    updateStatus();
    setInterval(updateStatus, 60000);
  }
})();
