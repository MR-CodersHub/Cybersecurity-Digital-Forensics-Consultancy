/**
 * CyberShield Early Theme & Direction Initializer
 * Runs synchronously in <head> to prevent FOUC across all 14 pages.
 */
(function () {
  var THEME_KEY = 'cybershield_theme';
  var DIR_KEY = 'cybershield_dir';
  var BS_LTR = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css';
  var BS_RTL = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.rtl.min.css';

  try {
    var savedTheme = localStorage.getItem(THEME_KEY);
    var theme = (savedTheme === 'light' || savedTheme === 'dark') ? savedTheme : 'dark';
    var savedDir = localStorage.getItem(DIR_KEY);
    var dir = (savedDir === 'rtl' || savedDir === 'ltr') ? savedDir : 'ltr';

    var root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-bs-theme', theme);
    root.setAttribute('dir', dir);

    var bsLink = document.getElementById('bs-stylesheet');
    if (bsLink) {
      bsLink.setAttribute('href', dir === 'rtl' ? BS_RTL : BS_LTR);
    }
  } catch (err) {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.setAttribute('data-bs-theme', 'dark');
    document.documentElement.setAttribute('dir', 'ltr');
  }
})();
