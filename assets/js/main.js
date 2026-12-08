/* Priyanka Kumari portfolio – vanilla JS, no dependencies. */
(function () {
  'use strict';

  /* EmailJS public configuration; messages are sent to the configured portfolio inbox. */
  var CONFIG = {
    email: 'priyanka11.work@gmail.com',
    emailJsServiceId: 'service_itccwtk',
    emailJsTemplateId: 'template_i7ag31p',
    emailJsPublicKey: 'G51PYCn0qrorlvwVj'
  };

  var d = document, root = d.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }

  /* ---------- Splash intro (home page, once per browser session) ---------- */
  var splash = $('.splash');
  if (splash) {
    var hideSplash = function () {
      if (splash.classList.contains('hide')) return;
      splash.classList.add('hide');
      root.classList.remove('has-splash');
      setTimeout(function () { splash.remove(); }, 800);
    };
    if (root.classList.contains('has-splash') && !reduceMotion) {
      try { sessionStorage.setItem('splashSeen', '1'); } catch (e) {}
      setTimeout(hideSplash, 2400);
      splash.addEventListener('click', hideSplash);
    } else {
      splash.remove(); root.classList.remove('has-splash');
    }
  }

  /* ---------- Mobile menu ---------- */
  var menu = $('#menu'), openers = $$('[data-menu-open]'), closer = $('[data-menu-close]');
  var lastFocus = null;
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    openers.forEach(function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
    d.body.classList.toggle('no-scroll', open);
    if (open) { lastFocus = d.activeElement; setTimeout(function () { closer && closer.focus(); }, 60); }
    else if (lastFocus) { lastFocus.focus(); }
  }
  openers.forEach(function (b) { b.addEventListener('click', function () { setMenu(true); }); });
  if (closer) closer.addEventListener('click', function () { setMenu(false); });
  if (menu) {
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { d.body.classList.remove('no-scroll'); menu.classList.remove('open'); }); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) setMenu(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 860 && menu.classList.contains('open')) setMenu(false); });
  }

  /* ---------- Nav shadow on scroll ---------- */
  var nav = $('.nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 8); };
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Back to top ---------- */
  $$('[data-top]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });
  });

  /* ---------- Footer year ---------- */
  $$('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });

  /* ---------- Count-up numbers ---------- */
  function countUp(el) {
    var end = parseFloat(el.getAttribute('data-count')), pre = el.getAttribute('data-prefix') || '', suf = el.getAttribute('data-suffix') || '';
    if (isNaN(end) || reduceMotion) { el.textContent = pre + el.getAttribute('data-count') + suf; return; }
    var t0 = null, dur = 1100;
    function frame(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + Math.round(end * e) + suf;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Reveal on scroll (section heads) + count-up ---------- */
  var reveals = $$('.reveal'), counters = $$('[data-count]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        if (en.target.hasAttribute('data-count')) countUp(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: .15, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (n) { io.observe(n); });
    counters.forEach(function (n) { io.observe(n); });
  } else {
    reveals.forEach(function (n) { n.classList.add('in'); });
    counters.forEach(function (n) { n.textContent = (n.getAttribute('data-prefix') || '') + n.getAttribute('data-count') + (n.getAttribute('data-suffix') || ''); });
  }

  /* ---------- Contact form ---------- */
  function track(n, p) { if (window.pkTrack) window.pkTrack(n, p || {}); }
  var form = $('#contact-form');
  if (form) {
    var started = false;
    form.addEventListener('focusin', function () { if (!started) { started = true; track('form_start', {}); } });
    var params = new URLSearchParams(window.location.search);
    var topic = params.get('topic');
    var msg = $('#message');
    if (topic && msg && !msg.value) msg.value = 'Hi Priyanka, I’d like to hear more about your work on “' + topic + '”.\n\n';

    var rules = {
      name: function (v) { return v.trim().length >= 2 ? '' : 'Enter your name.'; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter a valid email address, like name@company.com.'; },
      message: function (v) { return v.trim().length >= 10 ? '' : 'Tell me a little more (at least 10 characters).'; }
    };
    function check(input) {
      var field = input.closest('.field'), err = $('.err', field), res = rules[input.name](input.value);
      field.classList.toggle('invalid', !!res); input.setAttribute('aria-invalid', res ? 'true' : 'false');
      if (err) err.textContent = res; return !res;
    }
    $$('input[name],textarea[name]', form).forEach(function (i) {
      if (!rules[i.name]) return;
      i.addEventListener('blur', function () { check(i); });
      i.addEventListener('input', function () { if (i.closest('.field').classList.contains('invalid')) check(i); });
    });

    function showSent() {
      var panel = $('#sent'), head = $('#contact-title'), note = $('#sent-note');
      root.classList.add('is-sent'); form.closest('.panel').classList.add('is-sent');
      panel.classList.add('show');
      if (head) head.innerHTML = 'Thank <em>you</em>.';
      if (note) note.textContent = 'Thanks for reaching out. I’ll read it carefully and reply within two working days.';
      track('form_submit', { method: 'emailjs' });
      panel.setAttribute('tabindex', '-1'); panel.focus({ preventScroll: true });
      panel.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if ($('#website', form).value) return; // honeypot
      var ok = true, first = null;
      $$('input[name],textarea[name]', form).forEach(function (i) {
        if (rules[i.name] && !check(i)) { ok = false; first = first || i; }
      });
      if (!ok) { track('form_error', { field: first.name }); first.focus(); return; }

      var data = new FormData(form);
      var budget = data.get('budget') || 'Not specified';
      var btn = $('button[type=submit]', form), label = $('span', btn);
      btn.disabled = true; if (label) label.textContent = 'Sending…';
      fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: CONFIG.emailJsServiceId,
          template_id: CONFIG.emailJsTemplateId,
          user_id: CONFIG.emailJsPublicKey,
          template_params: {
            to_email: CONFIG.email,
            from_name: data.get('name'),
            name: data.get('name'),
            reply_to: data.get('email'),
            email: data.get('email'),
            subject: 'Project enquiry from ' + data.get('name'),
            message: [
              'Name: ' + data.get('name'),
              'Email: ' + data.get('email'),
              'Budget: ' + budget,
              '',
              'Message:',
              data.get('message')
            ].join('\n'),
            budget: budget
          }
        })
      })
        .then(function (response) {
        if (!response.ok) {
          return response.text().then(function (detail) {
            detail = detail.trim().slice(0, 240);
            throw new Error('EmailJS returned status ' + response.status + (detail ? ': ' + detail : ''));
          });
        }
          showSent();
        })
        .catch(function (error) {
          console.error('Contact form submission failed:', error);
          track('form_error', { field: 'send' });
          btn.disabled = false; if (label) label.textContent = 'Send message';
          var s = $('#form-error');
        if (s) s.textContent = 'The message could not be sent (' + error.message + '). Try again, or email ' + CONFIG.email + ' directly.';
        });
    });
  }

  /* ---------- Hero: pointer parallax on the product tiles ---------- */
  var stage = $('[data-stage]');
  if (stage && !reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var hero = stage.closest('.hero'), tiles = $$('.bcard', stage), mark = $('.hero-badge', stage);
    tiles.forEach(function (t) { t._d = parseFloat(t.style.getPropertyValue('--d')) || 1; });
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
    var apply = function () {
      cx += (tx - cx) * 0.09; cy += (ty - cy) * 0.09;
      tiles.forEach(function (t) {
        var inner = t.firstElementChild;
        inner.style.setProperty('--tx', (cx * 28 * t._d).toFixed(2) + 'px');
        inner.style.setProperty('--ty', (cy * 22 * t._d).toFixed(2) + 'px');
      });
      if (mark) { mark.style.setProperty('--mx', (cx * 34).toFixed(2) + 'px'); mark.style.setProperty('--my', (cy * 26).toFixed(2) + 'px'); }
      raf = (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) ? requestAnimationFrame(apply) : null;
    };
    var kick = function () { if (!raf) raf = requestAnimationFrame(apply); };
    hero.addEventListener('pointermove', function (e) {
      if (root.classList.contains('calm')) return;
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ty = ((e.clientY - r.top) / r.height - 0.5) * 2; kick();
    });
    hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; kick(); });
  }

  /* ---------- Hero: career timeline scrubber (2015 – 2026) ---------- */
  var career = $('[data-career]');
  if (career) {
    var range = $('[data-career-range]', career), yEl = $('[data-career-year]', career), phEl = $('[data-career-phase]', career);
    var tEl = $('[data-career-title]', career), xEl = $('[data-career-text]', career), card = $('.career-card', career);
    var ticks = $$('.ticks button', career), box = $('.career-range', career);
    var P1 = { phase: 'UI/UX Designer', title: 'UI/UX Designer · Web, Android & Windows', text: 'End-to-end UI/UX for web, Android and Windows applications: user flows, wireframes, prototypes and high-fidelity designs, backed by UX research and usability testing.' };
    var P3 = { phase: 'Lead UI/UX Designer', title: 'Leading the Freshtime suite', text: 'Leads design for Planner, Go, Portal, Mobile, Reports, Store and Area51, and a team of 10+ designers and developers, with a shared Figma design system underneath.' };
    var DATA = {
      2015: { phase: 'UI Intern → UI/UX Designer', title: 'Where it started', text: 'Starts as a UI intern in February: UI screens, wireframes and responsive layouts, with developers on HTML/CSS. By April, a full UI/UX Designer.' },
      2016: P1, 2017: P1, 2018: P1,
      2019: { phase: 'UI/UX Designer', title: 'UI/UX Designer, then a break', text: 'The last year as a UI/UX Designer on web, Android and Windows products. A personal sabbatical begins in December.' },
      2020: { phase: 'Sabbatical', title: 'Personal sabbatical', text: 'A career break (Dec 2019 – Feb 2021). Completes the Product Management certification from upGrad in 2020.' },
      2021: { phase: 'Lead UI/UX Designer', title: 'Joins Infratab as Lead UI/UX Designer', text: 'Starts in February 2021, defining product vision, priorities and roadmap with the CEO and product leaders for B2B SaaS and IoT products.' },
      2022: P3, 2023: P3, 2024: P3, 2025: P3,
      2026: { phase: 'Lead UI/UX Designer', title: '10+ years in', text: 'Wraps up more than five years at Infratab in July 2026, and earns the AI-Powered UX/UI Design certification from DesignBoat.' }
    };
    var timer = null, interacted = false, last = 0;
    var stopAuto = function () { interacted = true; if (timer) { clearInterval(timer); timer = null; } };
    var setYear = function (y) {
      var d0 = DATA[y]; if (!d0 || y === last) return; last = y;
      range.value = y; box.style.setProperty('--k', ((y - 2015) / 11).toFixed(4));
      yEl.textContent = y; phEl.textContent = d0.phase; tEl.textContent = d0.title; xEl.textContent = d0.text;
      ticks.forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-yr') === y); });
      card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap');
    };
    range.addEventListener('input', function () { stopAuto(); setYear(+range.value); });
    range.addEventListener('change', function () { track('career_scrub', { year: +range.value }); });
    ticks.forEach(function (b) { b.addEventListener('click', function () { stopAuto(); var y = +b.getAttribute('data-yr'); setYear(y); track('career_scrub', { year: y }); }); });
    setYear(2026);
    if (!reduceMotion && 'IntersectionObserver' in window) {
      var played = false;
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting || played) return;
          played = true; cio.disconnect();
          setTimeout(function () {
            if (interacted) return;
            var y = 2015; last = 0; setYear(y);
            timer = setInterval(function () { y += 1; setYear(y); if (y >= 2026) { clearInterval(timer); timer = null; } }, 400);
          }, root.classList.contains('has-splash') ? 2800 : 500);
        });
      }, { threshold: 0.6 });
      cio.observe(career);
    }
  }

  /* ---------- Design board: accent colour picker, Calm mode, live cursor ---------- */
  var swatches = $$('.sw');
  var setAccent = function (hex) {
    root.style.setProperty('--accent', hex);
    swatches.forEach(function (b) {
      var on = b.getAttribute('data-accent').toLowerCase() === hex.toLowerCase();
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  };
  if (swatches.length) {
    var savedAccent = null; try { savedAccent = localStorage.getItem('pk_accent'); } catch (e) {}
    if (savedAccent && /^#[0-9a-f]{6}$/i.test(savedAccent)) setAccent(savedAccent);
    swatches.forEach(function (b) {
      b.addEventListener('click', function () {
        var hex = b.getAttribute('data-accent'); setAccent(hex);
        try { localStorage.setItem('pk_accent', hex); } catch (e) {}
        track('accent_change', { color: b.getAttribute('aria-label') });
      });
    });
  }
  var calmBtn = $('[data-calm]');
  if (calmBtn) {
    var syncCalm = function () { calmBtn.setAttribute('aria-checked', root.classList.contains('calm') ? 'true' : 'false'); };
    syncCalm();
    calmBtn.addEventListener('click', function () {
      var on = !root.classList.contains('calm'); root.classList.toggle('calm', on); syncCalm();
      try { localStorage.setItem('pk_calm', on ? '1' : '0'); } catch (e) {}
      track('calm_mode', { on: on });
    });
  }
  var cursor = $('[data-cursor]');
  if (cursor && stage && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    stage.addEventListener('pointermove', function (e) {
      if (root.classList.contains('calm')) return;
      var r = stage.getBoundingClientRect();
      cursor.classList.add('live');
      cursor.style.left = (e.clientX - r.left) + 'px'; cursor.style.top = (e.clientY - r.top) + 'px';
    });
    stage.addEventListener('pointerleave', function () { cursor.classList.remove('live'); cursor.style.left = ''; cursor.style.top = ''; });
  }

  /* ---------- Toolkit: spotlight, filters, tap/click to reveal ---------- */
  var toolEls = $$('.tool');
  if (toolEls.length) {
    toolEls.forEach(function (t) {
      t.addEventListener('pointermove', function (e) {
        var r = t.getBoundingClientRect();
        t.style.setProperty('--mx', (e.clientX - r.left) + 'px'); t.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
      t.addEventListener('click', function () {
        var open = t.getAttribute('aria-expanded') === 'true';
        toolEls.forEach(function (x) { x.setAttribute('aria-expanded', 'false'); });
        t.setAttribute('aria-expanded', open ? 'false' : 'true');
      });
    });
    var chipEls = $$('.chip[data-filter]');
    chipEls.forEach(function (c) {
      c.addEventListener('click', function () {
        var f = c.getAttribute('data-filter');
        chipEls.forEach(function (x) { var on = x === c; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        toolEls.forEach(function (t) {
          var cats = (t.getAttribute('data-cat') || '').split(' ');
          t.classList.toggle('dim', f !== 'all' && cats.indexOf(f) < 0);
          t.setAttribute('aria-expanded', 'false');
        });
      });
    });
  }
})();
