/* Pitch preview: mobile menu toggle */
(function () {
  var btn = document.querySelector('[data-menu-btn]');
  var nav = document.querySelector('[data-menu]');
  if (!btn || !nav) return;
  btn.addEventListener('click', function () {
    var open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('is-open', !open);
  });
})();
