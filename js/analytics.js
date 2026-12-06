/* Optional, consent-based measurement for public, non-condition-specific pages.
 * Blank ID = disabled. See docs/SEO-IMPLEMENTATION.md before enabling.
 * Never read form inputs, calculator inputs/results, claim details, or URL query parameters.
 */
(function () {
  'use strict';
  var MEASUREMENT_ID = ''; // Add the VDA-owned GA4 G-... ID only after privacy setup.
  if (!/^G-[A-Z0-9]+$/.test(MEASUREMENT_ID)) return;
  if (!/^(www\.)?vdallc\.com$/.test(location.hostname) || location.protocol !== 'https:') return;
  var pages = {
    '/': 'home', '/index.html': 'home', '/about.html': 'about',
    '/blog.html': 'resources', '/calculators.html': 'calculators',
    '/va-disability-calculator.html': 'rating_calculator', '/va-back-pay-calculator.html': 'back_pay_calculator',
    '/services/va-disability-claims.html': 'appeals', '/process.html': 'process',
    '/contact.html': 'contact', '/thankyou.html': 'confirmation',
    '/blog/va-claim-denied.html': 'denial_guide',
    '/blog/hlr-vs-supplemental-claim.html': 'review_options_guide',
    '/blog/va-duty-to-assist-errors.html': 'development_guide',
    '/blog/cp-exam-vs-private-medical-evidence.html': 'evidence_guide',
    '/blog/va-denied-favorable-cp-exam.html': 'decision_guide'
  };
  var page = pages[location.pathname];
  // No tag or third-party data collection on individual medical-condition guides,
  // admin pages, draft previews, or other paths not explicitly approved above.
  if (!page) return;
  var pref = 'vda-analytics-consent', pending = 'vda-inquiry-pending', sourceKey = 'vda-analytics-source', entryKey = 'vda-analytics-entry';
  var enabled = false, tagLoaded = false;
  function get(storage, key) { try { return storage.getItem(key); } catch (_) { return null; } }
  function put(storage, key, value) { try { storage.setItem(key, value); return true; } catch (_) { return false; } }
  function drop(storage, key) { try { storage.removeItem(key); } catch (_) {} }
  function channel() {
    var host;
    try { host = new URL(document.referrer).hostname.toLowerCase(); } catch (_) { return 'direct_or_unknown'; }
    if (/^(www\.)?vdallc\.com$/.test(host)) return 'direct_or_unknown';
    if (/^(www\.)?google\.[a-z.]+$/.test(host)) return 'google';
    if (host === 'bing.com' || host.endsWith('.bing.com')) return 'bing';
    return 'other_referral';
  }
  function approved(value) { return Object.keys(pages).some(function (p) { return pages[p] === value; }); }
  function knownChannel(value) { return ['google', 'bing', 'other_referral', 'direct_or_unknown'].indexOf(value) >= 0 ? value : 'direct_or_unknown'; }
  function emit(name, fields) {
    if (!enabled || get(localStorage, pref) !== 'yes') return;
    // Synthetic URL, generic title, empty referrer: never forward actual URL, title or query.
    window.gtag('event', name, Object.assign({
      send_to: MEASUREMENT_ID, page_location: 'https://vdallc.com/measurement/' + page,
      page_title: 'VDA ' + page, page_referrer: '', site_section: page,
      acquisition_group: knownChannel(get(sessionStorage, sourceKey))
    }, fields || {}));
  }
  function start() {
    if (enabled || get(localStorage, pref) !== 'yes') return;
    enabled = true;
    window['ga-disable-' + MEASUREMENT_ID] = false;
    if (!get(sessionStorage, sourceKey)) put(sessionStorage, sourceKey, channel());
    if (!approved(get(sessionStorage, entryKey)) && page !== 'confirmation') put(sessionStorage, entryKey, page);
    if (tagLoaded) {
      window.gtag('consent', 'update', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
      return;
    }
    tagLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('js', new Date());
    window.gtag('config', MEASUREMENT_ID, {
      send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
      page_location: 'https://vdallc.com/measurement/' + page, page_title: 'VDA ' + page, page_referrer: ''
    });
    var tag = document.createElement('script'); tag.async = true; tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(MEASUREMENT_ID);
    document.head.appendChild(tag);
    emit('page_view');
    if (page === 'confirmation') {
      var marker = get(sessionStorage, pending); drop(sessionStorage, pending);
      if (marker) {
        try {
          var m = JSON.parse(marker), elapsed = Date.now() - m.time;
          if (elapsed >= 0 && elapsed < 30 * 60 * 1000 && approved(m.from) && approved(m.entry)) {
            // Return after form POST, not a verified email delivery or retained client.
            emit('inquiry_return', { source_section: m.from, entry_section: m.entry });
          }
        } catch (_) {}
      }
    }
  }
  document.addEventListener('click', function (e) {
    var target = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!target || !enabled) return;
    try {
      var u = new URL(target.getAttribute('href'), location.origin + location.pathname);
      if (u.origin === location.origin && u.pathname === '/contact.html' && page !== 'contact') {
        emit('contact_click', { source_section: page });
        if (page === 'rating_calculator' || page === 'back_pay_calculator') emit('calculator_contact_click', { source_section: page });
      }
    } catch (_) {}
  }, true);
  document.addEventListener('submit', function (e) {
    if (!enabled || get(localStorage, pref) !== 'yes') return;
    var form = e.target;
    if (!form || form.tagName !== 'FORM' || form.method.toLowerCase() !== 'post') return;
    try {
      if (new URL(form.action).hostname !== 'formsubmit.co') return;
      var entry = get(sessionStorage, entryKey);
      put(sessionStorage, pending, JSON.stringify({ time: Date.now(), from: page, entry: approved(entry) ? entry : page }));
    } catch (_) {}
  }, false);
  var panel = document.createElement('section'); panel.className = 'vda-analytics-panel'; panel.setAttribute('aria-label', 'Optional website analytics'); panel.hidden = true;
  panel.innerHTML = '<p><strong>Optional website analytics</strong><br>Help us understand which general pages lead to inquiries. Analytics is optional and does not include your claim information, form answers or calculator results. You can change your choice at any time.</p><div><button type="button" class="btn btn-primary" data-choice="yes">Allow analytics</button> <button type="button" class="btn btn-outline-dark" data-choice="no">Decline</button></div>';
  var settings = document.createElement('button'); settings.type = 'button'; settings.className = 'vda-analytics-settings'; settings.textContent = 'Analytics preferences';
  var footer = document.querySelector('footer'); (footer || document.body).appendChild(settings); document.body.appendChild(panel);
  settings.addEventListener('click', function () { panel.hidden = !panel.hidden; if (!panel.hidden) panel.querySelector('button').focus(); });
  panel.addEventListener('click', function (e) {
    var choice = e.target.getAttribute('data-choice');
    if (choice !== 'yes' && choice !== 'no') return;
    if (!put(localStorage, pref, choice)) { panel.hidden = true; return; }
    if (choice === 'yes') start();
    else {
      enabled = false; window['ga-disable-' + MEASUREMENT_ID] = true;
      if (window.gtag) window.gtag('consent', 'update', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
      drop(sessionStorage, pending); drop(sessionStorage, entryKey); drop(sessionStorage, sourceKey);
    }
    panel.hidden = true; settings.focus();
  });
  var choice = get(localStorage, pref);
  if (choice === 'yes') start(); else if (choice !== 'no') panel.hidden = false;
})();
