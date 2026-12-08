/* Priyanka Kumari portfolio – analytics & click tracking.
 * Nothing is sent until you paste at least one ID below (or define window.PK_ANALYTICS before this script).
 *
 *  ga4Id            Google Analytics 4 Measurement ID, e.g. 'G-ABC123XYZ9'   -> visitor counts, sources, countries, events
 *  clarityId        Microsoft Clarity project ID, e.g. 'k3x9abcd12'           -> click heatmaps, scroll maps, recordings
 *  plausibleDomain  e.g. 'yourdomain.com'                                      -> optional cookieless alternative to GA4
 *  umamiSrc/umamiId optional cookieless alternative (Umami Cloud or self-hosted)
 *
 * GA4 and Clarity use cookies, so a consent banner is shown. Plausible/Umami are cookieless and need no banner.
 * Do Not Track / Global Privacy Control are respected. Add ?debug_analytics=1 to any URL to log events in the console.
 */
(function () {
  'use strict';

  var CONFIG = {
    ga4Id: '',
    clarityId: '',
    plausibleDomain: '',
    plausibleSrc: 'https://plausible.io/js/script.tagged-events.js',
    umamiSrc: '',
    umamiId: '',
    debug: false
  };
  if (window.PK_ANALYTICS) { for (var k in window.PK_ANALYTICS) { CONFIG[k] = window.PK_ANALYTICS[k]; } }

  var d = document, w = window, LS = 'pk_analytics_consent';
  var debug = CONFIG.debug || /[?&]debug_analytics(=1|=true|&|$)/.test(location.search);
  try {
    if (/[?&]debug_analytics=(0|false)/.test(location.search)) sessionStorage.removeItem('pk_dbg');
    else if (debug) sessionStorage.setItem('pk_dbg', '1');
    else if (sessionStorage.getItem('pk_dbg') === '1') debug = true;
  } catch (e) {}
  var optedOut = navigator.doNotTrack === '1' || w.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  var needsConsent = !!(CONFIG.ga4Id || CONFIG.clarityId);
  var clarityLoaded = false, umamiQueue = [];

  function getConsent() { try { return localStorage.getItem(LS); } catch (e) { return null; } }
  function setConsent(v) { try { localStorage.setItem(LS, v); } catch (e) {} }
  function clean(t) { return (t || '').replace(/\s+/g, ' ').trim().slice(0, 80); }

  /* ---------------------------------------------------------
     Unified event sender
     --------------------------------------------------------- */
  var dbgBox = null, dbgLines = [];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function showDebug(name, p) {
    try {
      if (!dbgBox) { dbgBox = d.createElement('div'); dbgBox.className = 'dbg'; dbgBox.setAttribute('aria-hidden', 'true'); d.body.appendChild(dbgBox); }
      var bits = [p.label || p.project || p.cta_text || p.link_text || p.percent || p.year || '', p.zone || p.section || ''].filter(Boolean).join(' · ');
      dbgLines.unshift('<div><b>' + esc(name) + '</b> ' + esc(bits) + '</div>'); dbgLines = dbgLines.slice(0, 9);
      dbgBox.innerHTML = '<i>Analytics debug · last events</i>' + dbgLines.join('');
    } catch (e) {}
  }
  function track(name, params) {
    params = params || {};
    params.page = location.pathname.replace(/index\.html$/, '') || '/';
    if (debug && w.console) console.log('[analytics]', name, params);
    if (debug) showDebug(name, params);
    if (optedOut) return;
    if (CONFIG.ga4Id && w.gtag) w.gtag('event', name, params);
    if (CONFIG.plausibleDomain && w.plausible) w.plausible(name, { props: params });
    if (CONFIG.umamiSrc) { if (w.umami && w.umami.track) w.umami.track(name, params); else umamiQueue.push([name, params]); }
    if (clarityLoaded && w.clarity) w.clarity('event', name);
  }
  w.pkTrack = track;

  /* ---------------------------------------------------------
     Providers
     --------------------------------------------------------- */
  function loadGA(granted) {
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () { w.dataLayer.push(arguments); };
    w.gtag('consent', 'default', {
      analytics_storage: granted ? 'granted' : 'denied',
      ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
    });
    w.gtag('js', new Date());
    w.gtag('config', CONFIG.ga4Id);
    var s = d.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.ga4Id);
    d.head.appendChild(s);
  }
  function loadClarity() {
    if (!CONFIG.clarityId || clarityLoaded || optedOut) return;
    clarityLoaded = true;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(w, d, 'clarity', 'script', CONFIG.clarityId);
  }
  function loadPlausible() {
    w.plausible = w.plausible || function () { (w.plausible.q = w.plausible.q || []).push(arguments); };
    var s = d.createElement('script'); s.defer = true; s.setAttribute('data-domain', CONFIG.plausibleDomain); s.src = CONFIG.plausibleSrc;
    d.head.appendChild(s);
  }
  function loadUmami() {
    var s = d.createElement('script'); s.defer = true; s.src = CONFIG.umamiSrc; s.setAttribute('data-website-id', CONFIG.umamiId);
    s.onload = function () { umamiQueue.forEach(function (q) { w.umami && w.umami.track(q[0], q[1]); }); umamiQueue = []; };
    d.head.appendChild(s);
  }

  /* ---------------------------------------------------------
     Consent
     --------------------------------------------------------- */
  function grant() {
    setConsent('granted');
    if (w.gtag) w.gtag('consent', 'update', { analytics_storage: 'granted' });
    loadClarity(); hideBanner(); updateStatus();
  }
  function deny() {
    setConsent('denied');
    if (w.gtag) w.gtag('consent', 'update', { analytics_storage: 'denied' });
    hideBanner(); updateStatus();
  }
  w.pkConsent = { grant: grant, deny: deny, reset: function () { try { localStorage.removeItem(LS); } catch (e) {} updateStatus(); showBanner(); } };

  var banner = null;
  function showBanner() {
    if (banner || !needsConsent || optedOut) return;
    banner = d.createElement('div');
    banner.className = 'consent'; banner.setAttribute('role', 'dialog'); banner.setAttribute('aria-label', 'Analytics choice');
    banner.innerHTML = '<p><strong>Analytics</strong><br>I use analytics to see how many people visit this site and which links they click, so I can improve it. No ads, nothing sold. <a href="privacy.html">Details</a></p>' +
      '<div class="consent-actions"><button type="button" class="btn btn-accent" data-consent-grant>Allow analytics</button><button type="button" class="btn btn-dark-outline" data-consent-deny>No thanks</button></div>';
    d.body.appendChild(banner);
    banner.querySelector('[data-consent-grant]').addEventListener('click', grant);
    banner.querySelector('[data-consent-deny]').addEventListener('click', deny);
    requestAnimationFrame(function () { banner && banner.classList.add('show'); });
  }
  function hideBanner() {
    if (!banner) return; var b = banner; banner = null; b.classList.remove('show'); setTimeout(function () { b.remove(); }, 400);
  }
  function updateStatus() {
    var c = getConsent(), txt;
    if (!needsConsent) txt = 'Analytics is not configured on this site.';
    else if (optedOut) txt = 'Your browser sends Do Not Track / Global Privacy Control, so analytics is off.';
    else txt = c === 'granted' ? 'Analytics is on for this browser.' : c === 'denied' ? 'Analytics is off for this browser.' : 'You haven’t chosen yet.';
    Array.prototype.slice.call(d.querySelectorAll('[data-consent-status]')).forEach(function (n) { n.textContent = txt; });
  }

  /* ---------------------------------------------------------
     Click tracking
       1) semantic events (project_click, cta_click, tool_click …) say WHAT was clicked
       2) area_click fires for EVERY click anywhere, with section, zone, element, label,
          approximate position and device, so you can see WHERE people click (and what they
          click that isn't a link).
     --------------------------------------------------------- */
  var ZONES = [
    ['.consent', 'consent-banner'], ['.menu', 'mobile-menu'], ['.nav', 'nav'],
    ['.hero-copy', 'hero-copy'], ['.hero-stage', 'hero-board'], ['.career', 'hero-career'], ['.hero .stats', 'hero-stats'],
    ['.ticker', 'ticker'], ['.work-grid', 'work-cards'], ['.work-more', 'work-more'], ['.rows', 'project-rows'],
    ['.meet', 'about-strip'], ['.exp-list', 'experience-list'], ['.filters', 'toolkit-filters'], ['.tools', 'toolkit-tiles'],
    ['.also-wrap', 'toolkit-also'], ['.gallery-cta', 'gallery-links'], ['.gallery', 'gallery'], ['.approach', 'approach'],
    ['.quote', 'quote'], ['.footer', 'footer'], ['.case-head', 'case-header'], ['.banner', 'case-banner'],
    ['.split', 'case-overview'], ['.steps', 'case-process'], ['.delivs', 'case-delivered'], ['.suite', 'case-suite'],
    ['.next', 'case-next'], ['.contact', 'contact'], ['.about-hero', 'about-intro'], ['.groups', 'about-capabilities'],
    ['.prose', 'privacy-text']
  ];
  function zoneOf(el) { for (var i = 0; i < ZONES.length; i++) { if (el.closest(ZONES[i][0])) return ZONES[i][1]; } return 'page'; }
  function sectionName(el) {
    if (el.closest('.consent')) return 'consent-banner';
    if (el.closest('.menu')) return 'mobile-menu';
    if (el.closest('.nav')) return 'nav';
    if (el.closest('footer')) return 'footer';
    var s = el.closest('section');
    if (s) {
      if (s.getAttribute('data-section')) return s.getAttribute('data-section');
      if (s.classList.contains('hero')) return 'hero';
      var lab = s.querySelector('.label');
      if (lab) return clean(lab.textContent).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (s.id) return s.id;
    }
    if (el.closest('.contact')) return 'contact';
    return 'page';
  }
  function elementName(el) {
    var s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    else if (typeof el.className === 'string' && el.className.trim()) s += '.' + el.className.trim().split(/\s+/)[0];
    return s.slice(0, 40);
  }
  function labelOf(el) {
    if (el.getAttribute('data-label')) return clean(el.getAttribute('data-label'));
    if (el.classList && el.classList.contains('bcard')) { var bl = el.querySelector('.bc-label'); if (bl) return clean(bl.textContent); }
    var l = el.getAttribute('aria-label') || el.getAttribute('alt') || el.getAttribute('placeholder') ||
      (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' ? (el.name || el.type) : '') || el.textContent;
    return clean(l);
  }
  function bucket(n) { return Math.min(100, Math.max(0, Math.round(n / 5) * 5)); }
  var INTERACTIVE = '[data-event],a,button,input,textarea,select,label,summary,[role=switch],[role=button],.tool,.bcard';

  function semantic(t) {
    var de = t.closest('[data-event]');
    if (de) track(de.getAttribute('data-event'), { label: labelOf(de), section: sectionName(de), zone: zoneOf(de) });
    var a = t.closest('a,button'); if (!a) return;
    var sec = sectionName(a);
    if (a.hasAttribute('data-top')) return track('back_to_top', { section: sec });
    if (a.tagName === 'BUTTON') { if (a.hasAttribute('data-menu-open')) track('menu_open', {}); return; }
    var href = a.getAttribute('href') || '', text = labelOf(a);
    if (/^mailto:/i.test(href)) return track('email_click', { section: sec, address: href.replace(/^mailto:/i, '').split('?')[0] });
    if (/^tel:/i.test(href)) return track('phone_click', { section: sec });
    if (/\.pdf($|\?)/i.test(href) || a.hasAttribute('download')) return track('file_download', { section: sec, file: href.split('/').pop(), cta_text: text });
    var external = /^https?:\/\//i.test(href) && a.hostname !== location.hostname;
    if (external) return track('outbound_click', { section: sec, destination: a.hostname, cta_text: text, url: href });
    if (a.classList.contains('card') || a.classList.contains('row') || a.classList.contains('tile')) {
      var h = a.querySelector('h3,.tile-name'); return track('project_click', { project: clean(h && h.textContent), section: sec, destination: href });
    }
    if (a.classList.contains('btn')) return track('cta_click', { cta_text: text, section: sec, destination: href });
    if (a.closest('.nav-links,.menu nav') || a.classList.contains('logo')) return track('nav_click', { link_text: text, section: sec, destination: href });
    track('link_click', { link_text: text, section: sec, destination: href });
  }

  function onClick(e) {
    var t = e.target; if (!t || !t.closest) return;
    var inter = t.closest(INTERACTIVE);
    var el = inter || t.closest('h1,h2,h3,h4,p,li,figure,img,blockquote,.stat,.label,svg,span') || t;
    var docH = Math.max(d.documentElement.scrollHeight, 1);
    try { semantic(t); } catch (err) {}
    track('area_click', {
      section: sectionName(el), zone: zoneOf(el), element: elementName(el), label: labelOf(el),
      interactive: inter ? 'yes' : 'no',
      x_pct: bucket((e.clientX / w.innerWidth) * 100), y_pct: bucket(((w.scrollY + e.clientY) / docH) * 100),
      device: w.innerWidth < 600 ? 'mobile' : w.innerWidth < 1000 ? 'tablet' : 'desktop'
    });
  }
  d.addEventListener('click', onClick, true);
  d.addEventListener('auxclick', function (e) { if (e.button === 1) onClick(e); }, true);

  /* ---------------------------------------------------------
     Scroll depth + section views
     --------------------------------------------------------- */
  var marks = [25, 50, 75, 90], fired = {};
  function onScroll() {
    var h = d.documentElement.scrollHeight - w.innerHeight; if (h <= 0) return;
    var p = Math.round((w.scrollY / h) * 100);
    marks.forEach(function (m) { if (p >= m && !fired[m]) { fired[m] = 1; track('scroll_depth', { percent: m }); } });
  }
  var ticking = false;
  w.addEventListener('scroll', function () { if (ticking) return; ticking = true; requestAnimationFrame(function () { onScroll(); ticking = false; }); }, { passive: true });

  function watchSections() {
    if (!('IntersectionObserver' in w)) return;
    var seen = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var n = sectionName(en.target.firstElementChild || en.target); if (seen[n]) return; seen[n] = 1;
        track('section_view', { section: n }); io.unobserve(en.target);
      });
    }, { threshold: 0.35 });
    Array.prototype.slice.call(d.querySelectorAll('main section, .ticker')).forEach(function (s) { io.observe(s); });
  }

  /* ---------------------------------------------------------
     Privacy page controls
     --------------------------------------------------------- */
  d.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-consent]'); if (!t) return;
    var v = t.getAttribute('data-consent'); if (v === 'grant') grant(); else if (v === 'deny') deny();
  });

  /* ---------------------------------------------------------
     Init
     --------------------------------------------------------- */
  function init() {
    updateStatus();
    watchSections();
    if (optedOut) return;
    var consent = getConsent();
    if (CONFIG.ga4Id) loadGA(consent === 'granted');
    if (CONFIG.plausibleDomain) loadPlausible();
    if (CONFIG.umamiSrc && CONFIG.umamiId) loadUmami();
    if (consent === 'granted') loadClarity();
    if (needsConsent && !consent) setTimeout(showBanner, 1200);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
