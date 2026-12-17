/* Shared page shell (header, navigation, footer), light/dark theme, analytics and FAQ toggles. */
(function () {
  'use strict';

  var SITE_TITLE = 'HEvOD: Hurricane Evacuation Order Database';
  var GOATCOUNTER = 'https://hevod.goatcounter.com/count';   // visit analytics (cookie-free); not loaded on localhost
  var NAV = [
    { id: 'home', label: 'Home', href: 'index.html' },
    { id: 'dashboard', label: 'Dashboard', href: 'dashboard.html' },
    { id: 'downloads', label: 'Download', href: 'downloads.html' },
    { id: 'about', label: 'About', href: 'about.html' },
    { id: 'contribute', label: 'Contribute', href: 'contribute.html' },
    { id: 'faqs', label: 'FAQs', href: 'faqs.html' }
  ];

  function el(tag, props, kids) {
    var n = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) { n.setAttribute(k, props[k]); });
    (kids || []).forEach(function (c) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }

  // Page views come from the GoatCounter script; hevodTrack() logs custom events (downloads, hurricane picks).
  var isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:';
  window.hevodTrack = function (path, title) {
    if (isLocal || !window.goatcounter || !window.goatcounter.count) { return; }
    window.goatcounter.count({ path: path, title: title || path, event: true });
  };
  if (!isLocal) {
    var gc = document.createElement('script');
    gc.async = true;
    gc.setAttribute('data-goatcounter', GOATCOUNTER);
    gc.src = '//gc.zgo.at/count.js';
    document.head.appendChild(gc);
  }

  var page = document.body.getAttribute('data-page') || 'home';
  var shell = document.getElementById('app-shell');
  shell.className = 'app-shell page-' + page;

  var toggle = el('button', {
    id: 'theme-toggle', type: 'button', 'class': 'hv-theme-btn', title: 'Switch light / dark theme',
    'aria-label': 'Switch between light and dark theme'
  }, [el('span', { 'class': 'ic-sun' }, ['☀']), el('span', { 'class': 'ic-moon' }, ['☾'])]);

  // The dashboard has no nav bar, so it gets a visible Home button next to the title.
  var left = el('div', { 'class': 'hv-header-left' }, [el('a', { 'class': 'hv-title', href: 'index.html' }, [SITE_TITLE])]);
  if (page === 'dashboard') { left.insertBefore(el('a', { 'class': 'hv-home-btn', href: 'index.html' }, ['Home']), left.firstChild); }
  var header = el('header', { 'class': 'hv-header' }, [left, toggle]);

  var nav = el('nav', { id: 'hv-nav', 'class': 'hv-nav' }, NAV.map(function (n) {
    var a = el('a', { href: n.href, 'class': 'nav-link hv-navlink' + (n.id === page ? ' active' : '') }, [n.label]);
    return a;
  }));

  var footer = el('footer', { 'class': 'hv-footer' }, [
    el('p', { 'class': 'hv-footer-text' }, ['HEvOD is supported by the University of Virginia’s Environmental Institute.']),
    el('a', { href: 'https://environment.virginia.edu/', target: '_blank', rel: 'noopener' }, [
      el('img', { src: 'assets/EI_whiteorange.png', alt: 'UVA Environmental Institute', 'class': 'hv-footer-logo' })
    ])
  ]);

  shell.insertBefore(nav, shell.firstChild);
  shell.insertBefore(header, shell.firstChild);
  shell.appendChild(footer);

  toggle.addEventListener('click', function () {
    var t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('hevod-theme', t); } catch (e) { /* private mode */ }
    document.documentElement.setAttribute('data-theme', t);
    window.dispatchEvent(new CustomEvent('hevod-theme', { detail: t }));
  });

  // Home page headline numbers come from the stats written by the pipeline (the HTML holds the same numbers as a fallback).
  var statBox = document.getElementById('hv-stats');
  if (statBox) {
    fetch('data/events.json').then(function (r) { return r.json(); }).then(function (c) {
      statBox.querySelectorAll('[data-stat]').forEach(function (n) {
        var v = c.stats && c.stats[n.getAttribute('data-stat')];
        if (v != null) { n.textContent = Number(v).toLocaleString('en-US'); }
      });
    }).catch(function () { /* keep the fallback numbers */ });
  }

  document.querySelectorAll('.hv-faq-q').forEach(function (b) {
    b.addEventListener('click', function () {
      var a = b.nextElementSibling;
      a.hidden = !a.hidden;
      b.setAttribute('aria-expanded', a.hidden ? 'false' : 'true');
    });
  });
})();
