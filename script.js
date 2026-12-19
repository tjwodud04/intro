(function () {
  var root = document.documentElement;
  var page = document.body.dataset.page || 'index';
  var TEXT = {
    en: {
      title: { index: 'Jae Young Suh · AI Engineer', publications: 'Publications · Jae Young Suh', notfound: 'Page not found · Jae Young Suh' },
      copied: 'Email address copied: '
    },
    ko: {
      title: { index: '서재영 · AI 엔지니어', publications: '논문 · 서재영', notfound: '페이지를 찾을 수 없음 · 서재영' },
      copied: '이메일 주소를 복사했습니다: '
    }
  };

  // Copy and drag guard. Text cannot be selected, dragged or copied, and the context menu is off
  // except on links, so "open in new tab" still works. It deters casual copying only: the page
  // source is public by nature. Keyboard focus and screen readers are not affected.
  function onLink(target) {
    return target instanceof Element && !(target instanceof HTMLImageElement) && target.closest('a[href]') !== null;
  }
  ['dragstart', 'selectstart', 'copy', 'cut'].forEach(function (type) {
    document.addEventListener(type, function (e) { e.preventDefault(); });
  });
  document.addEventListener('contextmenu', function (e) {
    if (!onLink(e.target)) e.preventDefault();
  });

  // Short status message. The live region exists from the start so screen readers announce it.
  var toastEl = document.createElement('div');
  toastEl.className = 'toast';
  toastEl.setAttribute('role', 'status');
  document.body.appendChild(toastEl);
  var toastTimer;
  function toast(text) {
    toastEl.textContent = text;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toastEl.classList.remove('is-visible'); }, 2600);
  }

  // Language: CSS shows [data-lang] blocks that match <html lang>; this only switches the attribute.
  function setLang(lang) {
    root.lang = lang;
    var title = TEXT[lang].title[page];
    if (title) document.title = title;
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.setLang === lang));
    });
    document.querySelectorAll('a[data-keep-lang]').forEach(function (a) {
      var url = new URL(a.getAttribute('href'), window.location.href);
      url.searchParams.set('lang', lang);
      a.href = url.href;
    });
    if (page === 'notfound') return; // keep the address the visitor typed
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
  // It is also copied, because text selection is off and not every device has a mail app.
  var mail = document.getElementById('contact-email');
  if (mail) {
    mail.addEventListener('click', function (e) {
      e.preventDefault();
      var address = mail.dataset.mailUser + '@' + mail.dataset.mailDomain;
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(address).then(function () {
          toast(TEXT[root.lang === 'ko' ? 'ko' : 'en'].copied + address);
        }, function () { /* clipboard refused: the mail app still opens */ });
      }
      window.location.href = 'mailto:' + address;
    });
  }

  setLang(root.lang === 'ko' ? 'ko' : 'en');
  watchSections();
})();
