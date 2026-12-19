(function () {
  var root = document.documentElement;
  var TITLES = {
    en: { index: 'Jae Young Suh · AI Engineer', publications: 'Publications · Jae Young Suh' },
    ko: { index: '서재영 · AI 엔지니어', publications: '논문 · 서재영' }
  };
  var page = document.body.querySelector('.page-single') ? 'publications' : 'index';

  // Images only: no right-click save or drag. Text stays selectable and copyable.
  ['contextmenu', 'dragstart'].forEach(function (type) {
    document.addEventListener(type, function (e) {
      if (e.target instanceof HTMLImageElement) e.preventDefault();
    });
  });

  // Language: CSS shows [data-lang] blocks that match <html lang>; this only switches the attribute.
  function setLang(lang) {
    root.lang = lang;
    document.title = TITLES[lang][page];
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.setLang === lang));
    });
    document.querySelectorAll('a[data-keep-lang]').forEach(function (a) {
      var url = new URL(a.getAttribute('href'), window.location.href);
      url.searchParams.set('lang', lang);
      a.href = url.href;
    });
    var here = new URL(window.location.href);
    here.searchParams.set('lang', lang);
    history.replaceState(null, '', here);
  }

  // Theme: flip between light and dark and remember the choice.
  function currentTheme() {
    if (root.dataset.theme) return root.dataset.theme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function toggleTheme() {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    var apply = function () { root.dataset.theme = next; };
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !reduce) document.startViewTransition(apply); else apply();
    try { window.localStorage.setItem('theme', next); } catch (e) { /* storage blocked: choice lasts this visit */ }
  }

  // Highlight the section in view (index page only).
  function watchSections() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
    if (!links.length || !('IntersectionObserver' in window)) return;
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (l) { l.classList.remove('is-active'); l.removeAttribute('aria-current'); });
        var a = byId[entry.target.id];
        if (a) { a.classList.add('is-active'); a.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    Object.keys(byId).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }

  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.setLang); });
  });
  var themeButton = document.querySelector('.theme-toggle');
  if (themeButton) themeButton.addEventListener('click', toggleTheme);

  // The address is joined only when someone clicks, so it is not in the HTML for scrapers.
  var mail = document.getElementById('contact-email');
  if (mail) {
    mail.addEventListener('click', function (e) {
      e.preventDefault();
      window.location.href = 'mailto:' + mail.dataset.mailUser + '@' + mail.dataset.mailDomain;
    });
  }

  setLang(root.lang === 'ko' ? 'ko' : 'en');
  watchSections();
})();
