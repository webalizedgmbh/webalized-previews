/* Peratuso GmbH — form.js (Kontakt only, deferred, no dependencies)
   Progressive enhancement of the contact form: the form works without JS (POST → send.php → PRG).
   Here: client-side validation + error summary, sending state, fill-time field, success state (?gesendet=1),
   file:// note (PHP does not run locally). Topic preselect (?thema=) lives in main.js. */
(() => {
  const card = document.getElementById('formular');
  const form = card && card.querySelector('.form');
  if (!form) return;
  const t0 = Date.now();
  const params = new URLSearchParams(location.search);
  const note = document.getElementById('formnote');
  const local = true; // preview copy: the form never sends

  /* Success after redirect (send.php → ./?gesendet=1#danke) */
  if (params.get('gesendet') === '1') {
    card.classList.add('is-sent');
    const ok = document.getElementById('danke');
    addEventListener('load', () => { ok.scrollIntoView({ block: 'start' }); ok.focus({ preventScroll: true }); });
    return;
  }

  /* Local preview: say so instead of failing silently */
  if (local && note) note.hidden = false;

  const MSG = {
    vorname: 'Bitte geben Sie Ihren Vornamen ein.',
    nachname: 'Bitte geben Sie Ihren Nachnamen ein.',
    emailEmpty: 'Bitte geben Sie Ihre E-Mail-Adresse ein.',
    email: 'Bitte prüfen Sie Ihre E-Mail-Adresse, zum Beispiel name@beispiel.ch.',
    telefon: 'Bitte prüfen Sie die Telefonnummer.',
    nachricht: 'Bitte schreiben Sie uns kurz, worum es geht.',
    datenschutz: 'Bitte bestätigen Sie, dass Sie die Datenschutzerklärung gelesen haben.'
  };
  const LABEL = { vorname: 'Vorname', nachname: 'Nachname', email: 'E-Mail', telefon: 'Telefon', nachricht: 'Ihre Nachricht', datenschutz: 'Datenschutzerklärung' };
  /* Mirrors PHP FILTER_VALIDATE_EMAIL (no unicode flag): ASCII local part without leading/trailing/double dots,
     ASCII domain labels, TLD of 2+ letters. Umlauts (e.g. müller@…) are rejected here as on the server. */
  const reEmail = /^(?!\.)(?!.*\.\.)[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}(?<!\.)@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;
  const reTel = /^[+()\d\s/.-]{6,25}$/;
  const el = n => form.elements[n];

  const check = () => {
    const err = {};                               /* insertion order = form order (summary lists it like this) */
    ['vorname', 'nachname'].forEach(n => { if (!el(n).value.trim()) err[n] = MSG[n]; });
    const mail = el('email').value.trim();
    if (!mail) err.email = MSG.emailEmpty; else if (!reEmail.test(mail)) err.email = MSG.email;
    const tel = el('telefon').value.trim();
    if (tel && !reTel.test(tel)) err.telefon = MSG.telefon;
    if (!el('nachricht').value.trim()) err.nachricht = MSG.nachricht;
    if (!el('datenschutz').checked) err.datenschutz = MSG.datenschutz;
    return err;
  };
  const setErr = (n, msg) => {
    const f = el(n), p = document.getElementById('f-' + n + '-err');
    if (msg) { f.setAttribute('aria-invalid', 'true'); p.textContent = msg; p.hidden = false; }
    else { f.removeAttribute('aria-invalid'); p.textContent = ''; p.hidden = true; }
  };
  const summary = err => {
    let box = card.querySelector('.errsum');
    const names = Object.keys(err);
    if (!names.length) { if (box) box.remove(); return null; }
    if (!box) {
      box = document.createElement('div');
      box.className = 'errsum'; box.setAttribute('role', 'alert'); box.tabIndex = -1;
      form.parentNode.insertBefore(box, form);
    }
    box.innerHTML = '<p class="errsum__title">Bitte prüfen Sie die markierten Felder.</p><ul>' +
      names.map(n => `<li><a href="#f-${n}">${LABEL[n]}</a></li>`).join('') + '</ul>';
    box.querySelectorAll('a').forEach(a => a.addEventListener('click', e => {
      e.preventDefault(); const f = document.getElementById(a.hash.slice(1)); f.focus(); f.scrollIntoView({ block: 'center' });
    }));
    return box;
  };

  /* Fields re-rendered by send.php (no-JS fallback) already carry aria-invalid; clear on input */
  form.addEventListener('input', e => {
    const n = e.target.name;
    if (n in LABEL && e.target.getAttribute('aria-invalid') === 'true' && !check()[n]) setErr(n, '');
  });
  form.addEventListener('change', e => { if (e.target.name === 'datenschutz' && e.target.checked) setErr('datenschutz', ''); });

  let sending = false;
  form.addEventListener('submit', e => {
    if (sending) { e.preventDefault(); return; }
    const err = check();
    Object.keys(LABEL).forEach(n => setErr(n, err[n]));
    const box = summary(err);
    if (box) { e.preventDefault(); box.focus(); return; }
    if (local) { e.preventDefault(); if (note) { note.hidden = false; note.tabIndex = -1; note.focus(); } return; }
    el('dauer').value = String(Math.round((Date.now() - t0) / 1000));
    sending = true;
    const btn = form.querySelector('.form__submit');
    btn.style.minWidth = btn.offsetWidth + 'px';
    btn.textContent = 'Wird gesendet …';
    btn.setAttribute('aria-disabled', 'true');
  });
  /* back/forward cache: reset the sending state */
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    sending = false;
    const btn = form.querySelector('.form__submit');
    btn.textContent = 'Anfrage senden'; btn.removeAttribute('aria-disabled');
  });
})();
