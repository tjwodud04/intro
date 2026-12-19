// Runs in <head>, before the page is drawn, so nothing flashes in the wrong language, theme or frame.
(function () {
  var root = document.documentElement;

  // Clickjacking guard. GitHub Pages cannot send X-Frame-Options or CSP frame-ancestors,
  // so the page hides itself inside another site's frame and tries to break out of it.
  if (window.top !== window.self) {
    root.hidden = true;
    try { window.top.location.replace(window.self.location.href); } catch (e) { /* cross-origin frame: stay hidden */ }
  }

  // Language comes from ?lang= only (whitelisted), so a shared link opens in the same language.
  var lang = new URLSearchParams(window.location.search).get('lang');
  if (lang === 'ko' || lang === 'en') root.lang = lang;

  // Theme: an explicit choice is remembered; otherwise the system setting applies.
  try {
    var theme = window.localStorage.getItem('theme');
    if (theme === 'light' || theme === 'dark') root.dataset.theme = theme;
  } catch (e) { /* storage blocked: follow the system setting */ }
})();
