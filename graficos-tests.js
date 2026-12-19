/* ATDC — gráficos técnicos de los tests (REQ-GRAFICOS-TESTS, 2026-12-19).
   Los mismos gráficos del corrector DISC-Kostick:
   · DISC: Gráfico I (MÁS: cómo te muestras), Gráfico II (MENOS: lo que rechazas,
     invertido como en el corrector: más arriba = te describe más) y Gráfico III
     (integrado = MÁS − MENOS).
   · Kostick (PAPI-I): rueda de los 20 factores (0 a 9) en sus 7 grupos.
   Devuelven SVG en texto; los usan el participante, el panel del consultor y el PDF.
   opts.impreso = true → colores fijos para papel (sin variables CSS). */
window.ATDC_GRAF = (function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DIM = [['D', 'Dominancia', '#DC2626'], ['I', 'Influencia', '#CA8A04'], ['S', 'Estabilidad', '#16A34A'], ['C', 'Conciencia', '#2563EB']];
  const GRUPOS = [['Capacidad de trabajo', ['N', 'G', 'A']], ['Dotes de mando', ['L', 'P', 'I']], ['Dinamismo', ['T', 'V']],
    ['Sociabilidad', ['X', 'S', 'B', 'O']], ['Actitud ante el trabajo', ['R', 'D', 'C']], ['Naturaleza emocional', ['Z', 'E']],
    ['Subordinación', ['K', 'F', 'W']]];
  // Paleta Okabe-Ito (apta para daltonismo); cada grupo además lleva su nombre en la leyenda
  const COL_GRUPO = ['#0072B2', '#D55E00', '#009E73', '#CC79A7', '#56B4E9', '#E69F00', '#7A7A2E'];

  function colores(impreso) {
    return impreso
      ? { txt: '#0F172A', sub: '#475569', eje: '#94A3B8', grid: '#E2E8F0', fondo: '#FFFFFF', linea: '#1E3A8A', alerta: '#DC2626' }
      : { txt: 'var(--text,#E5E7EB)', sub: 'var(--muted,#94A3B8)', eje: 'var(--muted,#94A3B8)', grid: 'var(--border,#334155)',
          fondo: 'transparent', linea: 'var(--blue2,#3B82F6)', alerta: 'var(--red,#EF4444)' };
  }

  /* ---------- DISC ---------- */
  function _discDatos(disc) {
    if (!disc) return null;
    const nat = disc.natural || {}, ad = disc.adaptado || {};
    const ok = ['D', 'I', 'S', 'C'].some(k => Number(nat[k]) > 0);
    if (!ok) return null;
    const mas = {}, menos = {}, comp = {};
    ['D', 'I', 'S', 'C'].forEach(k => {
      mas[k] = Number(nat[k]) || 0; menos[k] = Number(ad[k]) || 0;
      comp[k] = disc.nuclear && typeof disc.nuclear[k] === 'number' ? disc.nuclear[k] : mas[k] - menos[k];
    });
    return { mas, menos, comp };
  }
  function _grafLinea(titulo, sub, vals, min, max, invertido, ref, C, id) {
    const W = 200, H = 230, x0 = 34, x1 = W - 12, y0 = 52, y1 = H - 34;
    const xs = i => x0 + (x1 - x0) * (i + 0.5) / 4;
    const ys = v => { let t = (v - min) / (max - min); if (invertido) t = 1 - t; return y1 - t * (y1 - y0); };
    const marcas = [];
    const paso = (max - min) > 20 ? 7 : (max - min) > 10 ? 4 : 2;
    for (let v = Math.ceil(min / paso) * paso; v <= max; v += paso) marcas.push(v);
    const grid = marcas.map(v => `<line x1="${x0}" x2="${x1}" y1="${ys(v)}" y2="${ys(v)}" stroke="${C.grid}" stroke-width="1"/>
      <text x="${x0 - 6}" y="${ys(v) + 3.5}" text-anchor="end" font-size="9" fill="${C.sub}">${v}</text>`).join('');
    const refl = ref != null ? `<line x1="${x0}" x2="${x1}" y1="${ys(ref)}" y2="${ys(ref)}" stroke="${C.eje}" stroke-width="1.2" stroke-dasharray="4 3"/>` : '';
    const pts = DIM.map(([k], i) => `${xs(i)},${ys(vals[k])}`).join(' ');
    const puntos = DIM.map(([k, , col], i) => `<circle cx="${xs(i)}" cy="${ys(vals[k])}" r="5" fill="${col}" stroke="${C.fondo === 'transparent' ? 'var(--bg2,#111827)' : '#fff'}" stroke-width="2"><title>${k}: ${vals[k]}</title></circle>
      <text x="${ys(vals[k]) > y1 - 16 ? xs(i) + 9 : xs(i)}" y="${ys(vals[k]) > y1 - 16 ? ys(vals[k]) + 3.5 : ys(vals[k]) - 9}" text-anchor="${ys(vals[k]) > y1 - 16 ? 'start' : 'middle'}" font-size="10" font-weight="700" fill="${C.txt}">${vals[k]}</text>`).join('');
    const ejeX = DIM.map(([k, , col], i) => `<text x="${xs(i)}" y="${y1 + 18}" text-anchor="middle" font-size="12" font-weight="800" fill="${col}">${k}</text>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:220px;display:block;" role="img" aria-labelledby="${id}t ${id}d">
      <title id="${id}t">${esc(titulo)}</title><desc id="${id}d">${esc(sub)}: ${DIM.map(([k]) => k + ' ' + vals[k]).join(', ')}</desc>
      <text x="${W / 2}" y="16" text-anchor="middle" font-size="12" font-weight="800" fill="${C.txt}">${esc(titulo)}</text>
      <text x="${W / 2}" y="31" text-anchor="middle" font-size="9.5" fill="${C.sub}">${esc(sub)}</text>
      ${grid}${refl}<polyline points="${pts}" fill="none" stroke="${C.linea}" stroke-width="2"/>${puntos}${ejeX}</svg>`;
  }
  function discSvg(disc, opts) {
    const d = _discDatos(disc); if (!d) return '';
    const C = colores(opts && opts.impreso), id = 'gd' + Math.random().toString(36).slice(2, 7);
    const maxMas = Math.max(14, ...Object.values(d.mas), ...Object.values(d.menos));
    const lim = Math.max(8, ...Object.values(d.comp).map(Math.abs));
    return `<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;">
      ${_grafLinea('Gráfico I · MÁS', 'Cómo te muestras', d.mas, 0, maxMas, false, 7, C, id + 'a')}
      ${_grafLinea('Gráfico II · MENOS', 'Lo que rechazas (invertido)', d.menos, 0, maxMas, true, 7, C, id + 'b')}
      ${_grafLinea('Gráfico III · Integrado', 'MÁS − MENOS', d.comp, -lim, lim, false, 0, C, id + 'c')}</div>
      <div style="font-size:11px;color:${C.sub};text-align:center;margin-top:4px;">Línea punteada: valor esperado (7 de 28 en I y II; 0 en III). ${DIM.map(([k, n]) => `<b style="color:${DIM.find(x => x[0] === k)[2]}">${k}</b> ${n}`).join(' · ')}</div>`;
  }

  /* ---------- KOSTICK (PAPI-I) ---------- */
  function _kVal(k, l) {
    if (!k) return null;
    if (k.escalas && k.escalas[l] && typeof k.escalas[l].score === 'number') return k.escalas[l].score;
    for (const m of [k, k.factores, k.puntajes]) if (m && typeof m[l] === 'number') return m[l];
    return null;
  }
  function kostickDatos(k) {
    const orden = GRUPOS.flatMap(g => g[1]);
    const v = {}; let n = 0;
    orden.forEach(l => { const x = _kVal(k, l); if (x != null) { v[l] = Math.max(0, Math.min(9, Number(x))); n++; } });
    return n === 20 ? v : null;
  }
  function kostickSvg(k, opts) {
    opts = opts || {};
    const v = kostickDatos(k); if (!v) return '';
    const C = colores(opts.impreso), id = 'gk' + Math.random().toString(36).slice(2, 7);
    const S = 360, cx = S / 2, cy = S / 2, R = 132, r0 = 18;
    const orden = GRUPOS.flatMap(g => g[1]);
    const grupoDe = l => GRUPOS.findIndex(g => g[1].includes(l));
    const ang = i => -Math.PI / 2 + i * 2 * Math.PI / 20;
    const pt = (a, r) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    const rad = x => r0 + (R - r0) * x / 9;
    const nombres = opts.nombres || {}, rango = opts.rango || {};
    const critico = l => {
      if (k && k.escalas && k.escalas[l] && k.escalas[l].critico) return true;
      const rg = rango[l]; return rg ? (v[l] < rg[0] || v[l] > rg[1]) : false;
    };
    const anillos = [3, 6, 9].map(x => `<circle cx="${cx}" cy="${cy}" r="${rad(x)}" fill="none" stroke="${C.grid}" stroke-width="1"/>`).join('');
    const sectores = orden.map((l, i) => {
      const a0 = ang(i) - Math.PI / 20 + 0.012, a1 = ang(i) + Math.PI / 20 - 0.012, r = rad(v[l]);
      const [x0, y0] = pt(a0, r0), [x1, y1] = pt(a0, r), [x2, y2] = pt(a1, r), [x3, y3] = pt(a1, r0);
      const col = COL_GRUPO[grupoDe(l)], cr = critico(l);
      return `<path d="M${x0},${y0} L${x1},${y1} A${r},${r} 0 0 1 ${x2},${y2} L${x3},${y3} A${r0},${r0} 0 0 0 ${x0},${y0}Z"
        fill="${col}" fill-opacity="0.85" stroke="${cr ? C.alerta : (C.fondo === 'transparent' ? 'var(--bg2,#111827)' : '#fff')}" stroke-width="${cr ? 2.5 : 1}">
        <title>${l} ${esc(nombres[l] || '')}: ${v[l]} de 9${cr ? ' — fuera del rango esperado' : ''}</title></path>`;
    }).join('');
    const letras = orden.map((l, i) => {
      const [x, y] = pt(ang(i), R + 16), cr = critico(l);
      return `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="${cr ? C.alerta : C.txt}">${cr ? '⚠' : ''}${l}</text>
        <text x="${pt(ang(i), R + 30)[0]}" y="${pt(ang(i), R + 30)[1] + 3.5}" text-anchor="middle" font-size="9.5" fill="${C.sub}">${v[l]}</text>`;
    }).join('');
    const leyenda = GRUPOS.map(([g, ls], i) => `<span style="display:inline-flex;align-items:center;gap:5px;margin:2px 8px 2px 0;white-space:nowrap;">
      <i style="width:10px;height:10px;border-radius:2px;background:${COL_GRUPO[i]};display:inline-block;"></i>${esc(g)} <span style="color:${C.sub}">(${ls.join(', ')})</span></span>`).join('');
    return `<svg viewBox="0 0 ${S} ${S}" width="100%" style="max-width:380px;display:block;margin:0 auto;" role="img" aria-labelledby="${id}t ${id}d">
      <title id="${id}t">Kostick (PAPI-I): rueda de los 20 factores</title>
      <desc id="${id}d">${orden.map(l => l + ' ' + v[l]).join(', ')}</desc>${anillos}${sectores}${letras}</svg>
      <div style="font-size:11px;color:${C.txt};margin-top:6px;line-height:1.6;">${leyenda}</div>
      <div style="font-size:11px;color:${C.sub};margin-top:2px;">Cada sector llega hasta su puntaje: 0 en el centro y 9 en el borde (los anillos marcan 3, 6 y 9).${Object.keys(v).some(critico) ? ` <b style="color:${C.alerta}">⚠ en rojo</b>: fuera del rango esperado.` : ''}</div>`;
  }

  /* Bloque completo con títulos, para fichas, informes y el chat */
  function bloque(disc, kostick, opts) {
    opts = opts || {};
    const C = colores(opts.impreso);
    const d = discSvg(disc, opts), k = kostickSvg(kostick, opts);
    if (!d && !k) return '';
    const h = t => `<div style="font-weight:800;font-size:${opts.impreso ? '11pt' : '.9rem'};color:${C.txt};margin:${opts.impreso ? '10px' : '6px'} 0 6px;">${t}</div>`;
    return `<div class="atdc-graficos">${d ? h('📊 DISC — Gráficos I, II y III' + (disc && disc.codigo ? ` · perfil ${esc(disc.codigo)}` : '')) + d : ''}
      ${k ? h('🧭 Kostick (PAPI-I) — 20 factores') + k : ''}</div>`;
  }
  return { discSvg, kostickSvg, bloque, kostickDatos, GRUPOS };
})();
/* Índice de la sección del informe donde van los gráficos: la psicométrica (DISC/Kostick);
   si no hay, la de perfil; si tampoco, la primera. */
window.ATDC_GRAF_SECCION = function (secciones) {
  const ss = secciones || [];
  let i = ss.findIndex(s => /disc|kostick|psicom/i.test(String(s.titulo || '') + ' ' + String(s.id || '')));
  if (i < 0) i = ss.findIndex(s => /perfil/i.test(String(s.id || '') + ' ' + String(s.titulo || '')));
  return i < 0 ? (ss.length ? 0 : -1) : i;
};
