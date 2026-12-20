/* ATDC — íconos corporativos (REQ-ICONOS-02, 2026-12-19).
   Reemplaza en todo el sitio los emojis por íconos SVG de línea (estilo Lucide, licencia ISC),
   del mismo trazo y color del texto. Cubre el HTML de las páginas, lo que arma el JavaScript
   y lo que llega del servidor o de la IA (mensajes del agente, informes, avisos).
   · Texto visible: el emoji se cambia por <svg class="atdc-ico">.
   · Donde no cabe un ícono (title, placeholder, <option>, título de la pestaña, alert/confirm):
     el emoji se quita.
   · Emojis sin ícono asignado: se quitan, para que no quede ninguno a la vista.
   Uso: se carga en el <head>; trabaja solo. ATDC_ICONOS.procesar(nodo, doc) sirve para
   ventanas nuevas (p. ej. el PDF). ATDC_ICONOS.limpiar(texto) quita emojis de un texto. */
(function () {
  'use strict';
  if (window.ATDC_ICONOS) return;
  const P = {
    alerta: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    ok: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    error: '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    prohibido: '<circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>',
    candado: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    llave: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
    documento: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    portapapeles: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><line x1="8" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="14" y2="15"/>',
    pin: '<line x1="12" y1="17" x2="12" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/>',
    calendario: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    barras: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    tendencia: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    lupa: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    cerebro: '<path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M12 5v13"/>',
    microfono: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>',
    usuario: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    rayo: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    objetivo: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    brujula: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    correo: '<rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22 6 12 13 2 6"/>',
    bandeja: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    mensaje: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    regalo: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    tarjeta: '<rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>',
    dinero: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    maletin: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    mundo: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    institucion: '<line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
    computador: '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',
    libro: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    editar: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    descargar: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    llave_inglesa: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    insecto: '<rect x="8" y="6" width="8" height="14" rx="4"/><path d="m19 7-3 2"/><path d="m5 7 3 2"/><path d="m19 19-3-2"/><path d="m5 19 3-2"/><path d="M20 13h-4"/><path d="M4 13h4"/><path d="m10 4 1 2"/><path d="m14 4-1 2"/>',
    pulgar_arriba: '<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>',
    pulgar_abajo: '<path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/>',
    ojo: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    luna: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    ajustes: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    menu: '<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>',
    estrella: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    destello: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>',
    idea: '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/>',
    cohete: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
    reloj: '<circle cx="12" cy="13" r="8"/><polyline points="12 9 12 13 14.5 14.5"/><line x1="10" y1="2" x2="14" y2="2"/>',
    flecha_der: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    flecha_arriba: '<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>',
    recargar: '<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
    caja: '<rect x="3" y="3" width="18" height="18" rx="2"/>',
    caja_check: '<rect x="3" y="3" width="18" height="18" rx="2"/><polyline points="8 12 11 15 16 9"/>',
    apreton: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>',
    premio: '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>',
  };
  // color semántico (los demás heredan el color del texto)
  const COLOR = { alerta: '#D97706', ok: '#16A34A', error: '#DC2626', prohibido: '#DC2626' };
  const PUNTO = { '🔴': '#DC2626', '🟡': '#D97706', '🟢': '#16A34A', '⚪': '#94A3B8', '🔵': '#2563EB', '🟠': '#EA580C' };
  const MAPA = {
    '⚠': 'alerta', '⛔': 'prohibido', '🚫': 'prohibido', '✅': 'ok', '☑': 'caja_check', '✔': 'check', '✓': 'check',
    '❌': 'error', '✕': 'x', '✖': 'x', '✗': 'x', '🔒': 'candado', '🔐': 'candado', '🔑': 'llave', '📄': 'documento', '📃': 'documento',
    '📜': 'documento', '📋': 'portapapeles', '📝': 'editar', '✏': 'editar', '📌': 'pin', '📍': 'pin', '📅': 'calendario', '📆': 'calendario',
    '🗓': 'calendario', '📊': 'barras', '📈': 'tendencia', '💪': 'tendencia', '🔍': 'lupa', '🔎': 'lupa', '🧠': 'cerebro',
    '🎙': 'microfono', '🎤': 'microfono', '🗣': 'mensaje', '💬': 'mensaje', '👤': 'usuario', '👥': 'usuario', '⚡': 'rayo',
    '🎯': 'objetivo', '🧭': 'brujula', '✉': 'correo', '📧': 'correo', '📨': 'correo', '📬': 'bandeja', '📥': 'bandeja',
    '🎁': 'regalo', '💳': 'tarjeta', '💰': 'dinero', '💵': 'dinero', '💲': 'dinero', '💼': 'maletin', '🌐': 'mundo',
    '🏛': 'institucion', '🏢': 'institucion', '💻': 'computador', '📚': 'libro', '📖': 'libro', '⬇': 'descargar',
    '🔧': 'llave_inglesa', '🛠': 'llave_inglesa', '🐞': 'insecto', '🐛': 'insecto', '👍': 'pulgar_arriba', '👎': 'pulgar_abajo',
    '👁': 'ojo', '👀': 'ojo', '☀': 'sol', '🌙': 'luna', '⚙': 'ajustes', '☰': 'menu', '⭐': 'estrella', '🌟': 'estrella',
    '✦': 'destello', '✨': 'destello', '🎉': 'premio', '🏆': 'premio', '🥇': 'premio', '💡': 'idea', '🚀': 'cohete',
    '⏱': 'reloj', '⏰': 'reloj', '⌛': 'reloj', '⏳': 'reloj', '👉': 'flecha_der', '👈': 'flecha_der', '➡': 'flecha_der',
    '⇧': 'flecha_arriba', '↻': 'recargar', '🔄': 'recargar', '☐': 'caja', '🙏': 'apreton', '🤝': 'apreton', 'ℹ': 'ojo',
  };
  // emojis pictográficos (no incluye flechas tipográficas ← → ↔ ni © ® ™)
  const RE_EMOJI = /(?:[\u{1F000}-\u{1FAFF}]|[\u2600-\u27BF]|[\u2B00-\u2BFF]|[\u231A\u231B\u23E9-\u23FA\u21BB\u21E7\u2139])\uFE0F?(?:\u200D(?:[\u{1F000}-\u{1FAFF}]|[\u2600-\u27BF])\uFE0F?)*|\uFE0F/gu;
  const SALTAR = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, SELECT: 1, OPTION: 1, NOSCRIPT: 1, TITLE: 1, CODE: 1, PRE: 1 };

  function svg(nombre, doc, color) {
    const d = doc || document;
    const s = d.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', '1em'); s.setAttribute('height', '1em');
    s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false'); s.setAttribute('class', 'atdc-ico atdc-ico-' + nombre);
    s.setAttribute('style', 'display:inline-block;vertical-align:-0.14em;flex-shrink:0;');
    if (nombre === 'punto') {
      s.innerHTML = `<circle cx="12" cy="12" r="6" fill="${color}"/>`;
    } else {
      s.setAttribute('fill', 'none'); s.setAttribute('stroke', COLOR[nombre] || 'currentColor');
      s.setAttribute('stroke-width', '2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
      s.innerHTML = P[nombre];
    }
    return s;
  }
  const base = e => e.replace(/[\uFE0F\u200D]/g, '').replace(/[\u{1F3FB}-\u{1F3FF}]/gu, '');
  function iconoDe(e) {
    const b = base(e); if (!b) return null;
    if (PUNTO[b]) return ['punto', PUNTO[b]];
    const n = MAPA[b] || MAPA[[...b][0]];
    return n ? [n] : null;
  }
  /** Quita los emojis de un texto (para atributos, títulos y diálogos nativos). */
  function limpiar(t) {
    if (t == null || typeof t !== 'string' || !RE_EMOJI.test(t)) { RE_EMOJI.lastIndex = 0; return t; }
    RE_EMOJI.lastIndex = 0;
    return t.replace(RE_EMOJI_ESP, '');
  }
  const RE_EMOJI_ESP = new RegExp('(?:' + RE_EMOJI.source + ') ?', 'gu');
  function _saltar(el) {
    for (let e = el; e && e.nodeType === 1; e = e.parentNode) {
      if (SALTAR[e.nodeName.toUpperCase()] || e.namespaceURI === 'http://www.w3.org/2000/svg' || e.isContentEditable
        || (e.hasAttribute && e.hasAttribute('data-sin-iconos'))) return true;
    }
    return false;
  }
  function _texto(nodo, doc) {
    const t = nodo.nodeValue;
    RE_EMOJI.lastIndex = 0;
    if (!t || !RE_EMOJI.test(t)) return;
    const padre = nodo.parentNode; if (!padre) return;
    if (padre.nodeName === 'OPTION' || padre.nodeName === 'TITLE' || padre.nodeName === 'TEXTAREA') { nodo.nodeValue = limpiar(t); return; }
    if (_saltar(padre)) return;
    const frag = (doc || document).createDocumentFragment();
    let ult = 0; RE_EMOJI.lastIndex = 0; let m;
    while ((m = RE_EMOJI.exec(t))) {
      if (m.index > ult) frag.appendChild((doc || document).createTextNode(t.slice(ult, m.index)));
      const ic = iconoDe(m[0]);
      if (ic) frag.appendChild(svg(ic[0], doc, ic[1]));
      else if (frag.lastChild && frag.lastChild.nodeType === 3) {
        // emoji sin ícono: se quita sin dejar doble espacio
        frag.lastChild.nodeValue = frag.lastChild.nodeValue.replace(/[ \t]$/, '');
      }
      ult = m.index + m[0].length;
    }
    if (ult < t.length) frag.appendChild((doc || document).createTextNode(t.slice(ult)));
    padre.replaceChild(frag, nodo);
  }
  const ATR = ['title', 'placeholder', 'aria-label', 'alt', 'data-tooltip'];
  function _atributos(el) {
    for (const a of ATR) {
      const v = el.getAttribute && el.getAttribute(a);
      if (v) { const l = limpiar(v); if (l !== v) el.setAttribute(a, l); }
    }
    if ((el.nodeName === 'INPUT' && /^(button|submit|reset)$/i.test(el.type || '')) && el.value) {
      const l = limpiar(el.value); if (l !== el.value) el.value = l;
    }
  }
  /** Recorre un nodo y reemplaza los emojis. doc: el documento dueño (para ventanas nuevas). */
  function procesar(raiz, doc) {
    if (!raiz) return;
    doc = doc || raiz.ownerDocument || document;
    if (raiz.nodeType === 3) { _texto(raiz, doc); return; }
    if (raiz.nodeType !== 1 && raiz.nodeType !== 9 && raiz.nodeType !== 11) return;
    if (raiz.nodeType === 1) _atributos(raiz);
    if (raiz.querySelectorAll) raiz.querySelectorAll('[title],[placeholder],[aria-label],[alt],[data-tooltip],input').forEach(_atributos);
    const w = doc.createTreeWalker(raiz, 4 /* SHOW_TEXT */);
    const nodos = []; let n;
    while ((n = w.nextNode())) { RE_EMOJI.lastIndex = 0; if (RE_EMOJI.test(n.nodeValue)) nodos.push(n); }
    nodos.forEach(x => _texto(x, doc));
    if (doc.title) { const l = limpiar(doc.title); if (l !== doc.title) doc.title = l; }
  }
  /** Para HTML armado en texto (p. ej. una ventana de impresión): devuelve el HTML con íconos. */
  function html(str) {
    if (!str || typeof str !== 'string') return str;
    const t = document.createElement('template'); t.innerHTML = str;
    procesar(t.content, document);
    return t.innerHTML;
  }

  // Observa la página desde que se carga: los emojis se cambian antes de pintarse.
  let pendientes = new Set(), agendado = false;
  function _vaciar() {
    agendado = false;
    const lista = [...pendientes]; pendientes = new Set();
    lista.forEach(nd => { if (nd.isConnected) procesar(nd); });
  }
  const obs = new MutationObserver(muts => {
    for (const m of muts) {
      if (m.type === 'characterData') pendientes.add(m.target);
      else if (m.type === 'attributes') pendientes.add(m.target);
      else m.addedNodes.forEach(nd => pendientes.add(nd));
    }
    if (!agendado) { agendado = true; _vaciar(); }
  });
  obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATR });
  const arrancar = () => procesar(document.body || document.documentElement);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar); else arrancar();

  // Diálogos nativos: sin emojis
  ['alert', 'confirm', 'prompt'].forEach(f => {
    const orig = window[f]; if (typeof orig !== 'function') return;
    window[f] = function (msg, ...r) { return orig.call(window, limpiar(msg == null ? msg : String(msg)), ...r); };
  });

  window.ATDC_ICONOS = { procesar, limpiar, html, svg: (n, doc) => svg(n, doc), NOMBRES: Object.keys(P) };
})();
