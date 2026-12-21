/* ==========================================================================
   Selector «Estilo de pantalla» de la app del participante.
   - A Sereno (por defecto), B Escritorio de consultoría, C Grafito.
   - Se guarda por navegador en localStorage `atdc_estilo`.
   - El atributo data-estilo se aplica antes de pintar (script del <head>);
     este archivo agrega el botón en la cabecera, el menú y, en el estilo A,
     lleva la barra de etapas al panel lateral en pantallas anchas.
   ========================================================================== */
(function () {
  var CLAVE = 'atdc_estilo';
  var ESTILOS = [
    { id: 'a', nombre: 'Sereno', desc: 'Tu proceso paso a paso a la izquierda y la conversación al centro.',
      mu: ['#FFFFFF', '#F6F7F9', '#0F5C66'] },
    { id: 'b', nombre: 'Escritorio', desc: 'Etapas como pestañas y tu información a la derecha.',
      mu: ['#FFFFFF', '#F3F4F6', '#1F3A5F'] },
    { id: 'c', nombre: 'Grafito', desc: 'Oscuro y sobrio, con un resumen compacto a la derecha.',
      mu: ['#1D2126', '#16191D', '#9DB8D6'] }
  ];
  var ICONO = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"></rect>' +
    '<path d="M9 3v18M9 9h12"></path></svg>';
  var CHECK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>';

  function valido(e) { return e === 'a' || e === 'b' || e === 'c'; }
  function actual() {
    var e = document.documentElement.getAttribute('data-estilo');
    return valido(e) ? e : 'a';
  }

  /* Estilo A en pantallas anchas: la barra de etapas vive arriba del panel
     lateral (como ruta vertical). En las demás situaciones vuelve a su lugar
     original, entre la cabecera y el contenido. Se mueve el mismo elemento,
     así que sus onclick e id siguen funcionando. */
  var anchoEscritorio = window.matchMedia ? window.matchMedia('(min-width: 721px)') : { matches: true };
  function ubicarEtapas() {
    var bar = document.querySelector('.proceso-bar');
    var side = document.getElementById('sidePanel');
    var layout = document.querySelector('.layout');
    if (!bar || !side || !layout) return;
    var quiere = actual() === 'a' && anchoEscritorio.matches;
    var dentro = bar.parentNode === side;
    if (quiere && !dentro) side.insertBefore(bar, side.firstChild);
    else if (!quiere && dentro) layout.parentNode.insertBefore(bar, layout);
  }

  function aplicar(e) {
    if (!valido(e)) e = 'a';
    document.documentElement.setAttribute('data-estilo', e);
    try { localStorage.setItem(CLAVE, e); } catch (_) {}
    ubicarEtapas();
    marcar();
  }

  var menu, boton;
  function marcar() {
    if (!menu) return;
    var e = actual();
    Array.prototype.forEach.call(menu.querySelectorAll('.estilo-op'), function (b) {
      b.setAttribute('aria-checked', b.getAttribute('data-e') === e ? 'true' : 'false');
    });
  }
  function abrir() {
    var r = boton.getBoundingClientRect();
    menu.style.top = (r.bottom + 8) + 'px';
    menu.style.left = Math.max(8, Math.min(window.innerWidth - 308, r.right - 300)) + 'px';
    menu.classList.add('abierto');
    boton.setAttribute('aria-expanded', 'true');
    var sel = menu.querySelector('.estilo-op[aria-checked="true"]') || menu.querySelector('.estilo-op');
    if (sel) sel.focus();
  }
  function cerrar(devolverFoco) {
    if (!menu.classList.contains('abierto')) return;
    menu.classList.remove('abierto');
    boton.setAttribute('aria-expanded', 'false');
    if (devolverFoco) boton.focus();
  }

  function montar() {
    var ref = document.getElementById('btnTema');
    if (!ref || document.getElementById('btnEstilo')) { ubicarEtapas(); return; }
    boton = document.createElement('button');
    boton.id = 'btnEstilo';
    boton.type = 'button';
    boton.title = 'Estilo de pantalla';
    boton.setAttribute('aria-label', 'Elegir estilo de pantalla');
    boton.setAttribute('aria-haspopup', 'true');
    boton.setAttribute('aria-expanded', 'false');
    boton.setAttribute('style', ref.getAttribute('style') || '');
    boton.innerHTML = ICONO;
    ref.parentNode.insertBefore(boton, ref);

    menu = document.createElement('div');
    menu.className = 'estilo-menu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', 'Estilo de pantalla');
    var html = '<h3>Estilo de pantalla</h3>';
    ESTILOS.forEach(function (s) {
      html += '<button type="button" class="estilo-op" role="menuitemradio" data-e="' + s.id + '">' +
        '<span class="mu"><i style="width:30%;background:' + s.mu[0] + '"></i><i style="width:55%;background:' + s.mu[1] +
        '"></i><i style="width:15%;background:' + s.mu[2] + '"></i></span>' +
        '<span><b>' + s.nombre + '</b><span>' + s.desc + '</span></span><span class="ok">' + CHECK + '</span></button>';
    });
    html += '<p>Cada estilo tiene versión clara y oscura con el botón de tema. Tu elección queda guardada en este navegador.</p>';
    menu.innerHTML = html;
    document.body.appendChild(menu);

    boton.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (menu.classList.contains('abierto')) cerrar(true); else abrir();
    });
    menu.addEventListener('click', function (ev) {
      var b = ev.target.closest('.estilo-op');
      if (!b) return;
      aplicar(b.getAttribute('data-e'));
      cerrar(true);
    });
    menu.addEventListener('keydown', function (ev) {
      var ops = Array.prototype.slice.call(menu.querySelectorAll('.estilo-op'));
      var i = ops.indexOf(document.activeElement);
      if (ev.key === 'ArrowDown') { ev.preventDefault(); ops[(i + 1) % ops.length].focus(); }
      else if (ev.key === 'ArrowUp') { ev.preventDefault(); ops[(i - 1 + ops.length) % ops.length].focus(); }
      else if (ev.key === 'Escape') { cerrar(true); }
    });
    document.addEventListener('click', function (ev) {
      if (menu.classList.contains('abierto') && !menu.contains(ev.target)) cerrar(false);
    });
    window.addEventListener('resize', function () { cerrar(false); });
    if (anchoEscritorio.addEventListener) anchoEscritorio.addEventListener('change', ubicarEtapas);
    else if (anchoEscritorio.addListener) anchoEscritorio.addListener(ubicarEtapas);

    marcar();
    ubicarEtapas();
  }

  window.ATDC_ESTILO = { aplicar: aplicar, actual: actual };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
  else montar();
})();
