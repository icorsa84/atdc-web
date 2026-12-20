/* ATDC — tema claro/oscuro para las páginas que no son la app del participante
   (panel del administrador y su ingreso, landing, Privacidad y Términos). REQ-TEMA-02, 2026-12-20.
   · Por defecto el sitio se mantiene como estaba (oscuro); el botón permite pasar a claro y volver.
   · La elección se guarda en el navegador con la misma clave que usa la app del participante
     (atdc_tema), así que vale para todo el sitio en ese navegador.
   · Se carga en el <head>: aplica el tema antes de pintar (sin parpadeo).
   · El botón aparece en cada elemento con el atributo data-atdc-tema. */
(function () {
  'use strict';
  var CLAVE = 'atdc_tema';
  function leer() { try { return localStorage.getItem(CLAVE) === 'light' ? 'light' : 'dark'; } catch (e) { return 'dark'; } }
  function aplicar(t) { document.documentElement.setAttribute('data-theme', t); }
  aplicar(leer());

  var LUNA = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
  var SOL = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>';
  function pintar(btn) {
    var t = document.documentElement.getAttribute('data-theme') || 'dark';
    var aClaro = t !== 'light';
    btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + (aClaro ? SOL : LUNA) + '</svg><span class="atdc-tema-txt">' + (aClaro ? 'Tema claro' : 'Tema oscuro') + '</span>';
    btn.title = aClaro ? 'Cambiar a tema claro' : 'Volver al tema oscuro';
    btn.setAttribute('aria-label', btn.title);
    btn.setAttribute('aria-pressed', String(!aClaro));
  }
  function establecer(t) {
    aplicar(t);
    try { localStorage.setItem(CLAVE, t); } catch (e) {}
    document.querySelectorAll('.atdc-tema-btn').forEach(pintar);
  }
  function alternar() { establecer((document.documentElement.getAttribute('data-theme') || 'dark') === 'light' ? 'dark' : 'light'); }
  function montar() {
    document.querySelectorAll('[data-atdc-tema]').forEach(function (lugar) {
      if (lugar.querySelector('.atdc-tema-btn')) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'atdc-tema-btn';
      b.addEventListener('click', alternar);
      lugar.appendChild(b); pintar(b);
    });
  }
  var css = document.createElement('style');
  css.textContent = '.atdc-tema-btn{display:inline-flex;align-items:center;gap:6px;background:transparent;border:1px solid currentColor;'
    + 'border-color:color-mix(in srgb,currentColor 35%,transparent);color:inherit;border-radius:999px;padding:6px 12px;font:inherit;'
    + 'font-size:13px;line-height:1;cursor:pointer;white-space:nowrap}'
    + '.atdc-tema-btn:hover{border-color:currentColor}.atdc-tema-btn:focus-visible{outline:2px solid #3B82F6;outline-offset:2px}'
    + '@media (max-width:520px){.atdc-tema-btn .atdc-tema-txt{display:none}.atdc-tema-btn{padding:7px}}';
  (document.head || document.documentElement).appendChild(css);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
  window.ATDC_TEMA = { alternar: alternar, establecer: establecer, actual: function () { return document.documentElement.getAttribute('data-theme') || 'dark'; } };
})();
