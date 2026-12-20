/* ATDC — gráficos técnicos de los tests (REQ-GRAFICOS-TESTS v3 + REQ-DISC-CORRECTOR, 2026-12-19).
   Una sola versión, con el máximo detalle, igual para el participante, el administrador,
   el Informe Final y el PDF. Sin emojis: íconos de línea. Sin textos propios de interpretación:
   las conductas vienen del corrector del consultor.
   · DISC (método del corrector): ficha (patrón clásico, número de segmento, adaptación), Gráficos I
     (MÁS) y II (MENOS) con media 7 de 28, Gráfico III en la escala del corrector con los segmentos
     1–7, tabla de resultados, conductas del patrón (TablasDISC) y nota metodológica.
   · Kostick (PAPI-I): rueda de los 20 factores con rango esperado y las 7 áreas, resumen,
     tabla factor por factor (tipo, puntaje, rango, estado, análisis y riesgo del corrector),
     relaciones entre factores, síntesis y nota metodológica.
   Devuelven HTML/SVG en texto. opts.impreso = true → colores fijos para papel. */
window.ATDC_GRAF = (function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (x, d) => Number(x).toLocaleString('es-CL', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  const DIM = [['D', 'Dominancia', '#DC2626'], ['I', 'Influencia', '#CA8A04'], ['S', 'Estabilidad', '#16A34A'], ['C', 'Conciencia', '#2563EB']];

  const GRUPOS = [['Capacidad de trabajo', ['N', 'G', 'A']], ['Dotes de mando', ['L', 'P', 'I']], ['Dinamismo', ['T', 'V']],
    ['Sociabilidad', ['X', 'S', 'B', 'O']], ['Actitud ante el trabajo', ['R', 'D', 'C']], ['Naturaleza emocional', ['Z', 'E']],
    ['Subordinación', ['K', 'F', 'W']]];
  // Paleta Okabe-Ito (apta para daltonismo); el área además va escrita
  const COL_GRUPO = ['#0072B2', '#D55E00', '#009E73', '#CC79A7', '#56B4E9', '#E69F00', '#7A7A2E'];
  // Rango esperado de cada factor según el corrector (el mismo del servidor)
  const RANGO = { G: [1, 8], O: [1, 7], A: [1, 8], R: [1, 8], L: [1, 8], D: [3, 7], P: [1, 7], C: [3, 8], I: [1, 8], Z: [3, 8],
    T: [1, 8], E: [3, 8], V: [1, 8], K: [2, 7], X: [1, 8], F: [2, 7], S: [1, 8], W: [3, 8], B: [1, 8], N: [2, 8] };
  const NOMBRE = { N: 'Necesidad de acabar una labor', G: 'Trabajo duro e intenso', A: 'Necesidad de realización', L: 'Rol de liderazgo',
    P: 'Necesidad de controlar a otros', I: 'Toma de decisiones', T: 'Ritmo de trabajo (movimiento)', V: 'Vigor físico', X: 'Necesidad de ser notado',
    S: 'Expansión social', B: 'Pertenencia a grupos', O: 'Necesidad de afecto', R: 'Tipo teórico', D: 'Interés por el detalle',
    C: 'Organización', Z: 'Necesidad de cambio', E: 'Control emocional', K: 'Agresividad defensiva', F: 'Apoyo a superiores',
    W: 'Normas y supervisión' };
  const TIPO = { N: 'Necesidad', G: 'Rol', A: 'Necesidad', L: 'Rol', P: 'Necesidad', I: 'Rol', T: 'Rol', V: 'Rol', X: 'Necesidad', S: 'Rol',
    B: 'Necesidad', O: 'Necesidad', R: 'Rol', D: 'Rol', C: 'Rol', Z: 'Necesidad', E: 'Rol', K: 'Necesidad', F: 'Necesidad', W: 'Necesidad' };


  // Íconos de línea (estilo Lucide, licencia ISC)
  const ICO = {
    disc: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    kostick: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    tabla: '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="12" y1="3" x2="12" y2="21"/>',
    alerta: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    sube: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    lupa: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    libro: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    ficha: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><line x1="8" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="14" y2="15"/>',
    enlace: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    ok: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    arriba: '<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>',
    abajo: '<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>',
  };
  const ico = (n, col, tam) => `<svg viewBox="0 0 24 24" width="${tam || 15}" height="${tam || 15}" fill="none" stroke="${col || 'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.18em;flex-shrink:0;">${ICO[n]}</svg>`;

  function colores(impreso) {
    return impreso
      ? { txt: '#0F172A', sub: '#475569', eje: '#94A3B8', grid: '#CBD5E1', fondo: '#FFFFFF', linea: '#1E3A8A', alerta: '#DC2626',
          b1: '#F8FAFC', b2: '#EEF2FF', b3: '#E0E7FF', b4: '#C7D2FE', bPos: '#DCFCE7', bNeg: '#FEE2E2', rango: '#94A3B8', rangoOp: 0.28,
          tarjeta: '#FFFFFF', borde: '#E2E8F0', pista: '#F1F5F9', ok: '#15803D', mal: '#B91C1C', ambar: '#B45309', cab: '#F1F5F9',
          aviso: '#FEF3C7', avisoBorde: '#F59E0B', acento: '#1E3A8A' }
      : { txt: 'var(--text,#E5E7EB)', sub: 'var(--muted,#94A3B8)', eje: 'var(--muted,#94A3B8)', grid: 'var(--border,#334155)',
          fondo: 'transparent', linea: 'var(--blue2,#3B82F6)', alerta: 'var(--red,#EF4444)',
          b1: 'rgba(148,163,184,.05)', b2: 'rgba(99,102,241,.09)', b3: 'rgba(99,102,241,.17)', b4: 'rgba(99,102,241,.27)',
          bPos: 'rgba(34,197,94,.16)', bNeg: 'rgba(239,68,68,.14)', rango: '#94A3B8', rangoOp: 0.24,
          tarjeta: 'var(--bg2,#111827)', borde: 'var(--border,#334155)', pista: 'rgba(148,163,184,.15)',
          ok: 'var(--green,#22C55E)', mal: 'var(--red,#EF4444)', ambar: 'var(--amber,#F59E0B)', cab: 'rgba(148,163,184,.10)',
          aviso: 'rgba(245,158,11,.12)', avisoBorde: 'var(--amber,#F59E0B)', acento: 'var(--blue2,#3B82F6)' };
  }
  const uid = p => p + Math.random().toString(36).slice(2, 7);
  const tabla = C => `width:100%;border-collapse:collapse;font-size:12px;color:${C.txt};`;
  const th = (C, al) => `text-align:${al || 'left'};padding:6px 7px;background:${C.cab};border-bottom:1px solid ${C.borde};font-weight:700;font-size:11.5px;white-space:nowrap;`;
  const td = (C, al) => `text-align:${al || 'left'};padding:6px 7px;border-bottom:1px solid ${C.borde};vertical-align:top;`;
  const nota = (C, html) => `<div style="font-size:11.5px;color:${C.sub};line-height:1.5;border-left:3px solid ${C.borde};padding:6px 10px;margin-top:10px;break-inside:avoid;">${html}</div>`;

  /* ---------- DISC (método del corrector del consultor) ---------- */
  // Escala del Gráfico III del corrector (hoja CORRECCIÓN_disc, columnas Q:V): [intensidad, valor MÁS − MENOS].
  // Las intensidades 25–28 son el segmento 7, 21–24 el 6, … 1–4 el 1 (cuatro intensidades por segmento).
  const ESCALA_III = {
    D: [[28, 28], [27, 12], [25, 9], [24, 8], [23, 7], [22, 6], [21, 5], [20, 4], [19, 3], [17, 2], [16, 1], [14, 0], [12, -1], [11, -2], [9, -3], [8, -4], [7, -5], [6, -6], [5, -7], [4, -8], [2, -11], [1, -28]],
    I: [[28, 28], [27, 10], [25, 7], [24, 6], [23, 5], [22, 4], [20, 3], [18, 2], [16, 1], [15, 0], [13, -1], [12, -2], [10, -3], [8, -4], [7, -5], [6, -6], [5, -7], [4, -8], [2, -11], [1, -28]],
    S: [[28, 28], [27, 10], [25, 8], [24, 7], [23, 6], [22, 4], [21, 3], [20, 2], [19, 1], [17, 0], [16, -1], [15, -2], [13, -3], [12, -4], [11, -5], [9, -6], [8, -7], [7, -8], [6, -9], [5, -10], [4, -11], [2, -13], [1, -28]],
    C: [[28, 28], [27, 11], [25, 9], [24, 8], [23, 7], [22, 6], [21, 5], [20, 4], [18, 3], [16, 2], [15, 1], [13, 0], [12, -1], [10, -2], [8, -3], [7, -4], [5, -5], [4, -6], [2, -11], [1, -28]],
  };
  // Cortes de segmento del corrector (Resultado_DISC!G125:M131): segmento = cortes superados
  const CORTES = { D: [8, 4, 1, -1, -4, -8, -29], I: [6, 3, 1, -2, -4, -8, -29], S: [7, 2, 1, -4, -7, -11, -29], C: [8, 4, 2, -1, -3, -6, -29] };
  const segmentoDe = (k, v) => CORTES[k].filter(c => v > c).length;
  function intensidad(k, v) {
    const pts = ESCALA_III[k];
    if (v >= pts[0][1]) return pts[0][0];
    for (let n = 1; n < pts.length; n++) {
      const [i1, v1] = pts[n - 1], [i2, v2] = pts[n];
      if (v <= v1 && v >= v2) return v1 === v2 ? i1 : i2 + (i1 - i2) * (v - v2) / (v1 - v2);
    }
    return 1;
  }
  const ETIQ = [['emociones', 'Emociones'], ['meta', 'Meta'], ['juzga', 'Juzga a los demás por'], ['influye', 'Influye en los demás mediante'],
    ['valor', 'Su valor para la organización'], ['abusa', 'Abusa de'], ['bajo_presion', 'Bajo presión'], ['teme', 'Teme'], ['mas_eficaz', 'Sería más eficaz si']];

  function _discDatos(disc) {
    if (!disc) return null;
    const nat = disc.natural || {}, ad = disc.adaptado || {};
    if (!['D', 'I', 'S', 'C'].some(k => Number(nat[k]) > 0)) return null;
    const mas = {}, menos = {}, comp = {}, seg = {};
    ['D', 'I', 'S', 'C'].forEach(k => {
      mas[k] = Number(nat[k]) || 0; menos[k] = Number(ad[k]) || 0; comp[k] = mas[k] - menos[k];
      seg[k] = (disc.segmentos && Number(disc.segmentos[k])) || segmentoDe(k, comp[k]);
    });
    return { mas, menos, comp, seg };
  }
  const _plano = d => (Math.max(...Object.values(d.mas)) - Math.min(...Object.values(d.mas))) <= 2;
  const _dominante = vals => Object.keys(vals).reduce((a, b) => (vals[b] > vals[a] ? b : a));
  const _posiciones = vals => { const o = Object.keys(vals).sort((a, b) => vals[b] - vals[a]); const r = {};
    Object.keys(vals).forEach(k => { const iguales = o.map((x, i) => [x, i + 1]).filter(([x]) => vals[x] === vals[k]).map(([, i]) => i);
      r[k] = iguales.length > 1 ? `${Math.min(...iguales)}°=` : `${iguales[0]}°`; }); return r; };

  /* Gráfico de línea. cfg: {min, max, invertido} o {pos: valor→0..1}; bandas [[a, b, color, etiqueta]] en la misma
     unidad que pos; refs [[v, etiqueta]]; marcas (valores del eje); punto (k, v) → valor a ubicar; etiquetaPunto; extraX */
  function _grafLinea(titulo, sub, vals, cfg, lectura, C, id) {
    const W = 276, H = 268, x0 = 34, x1 = W - 60, y0 = 50, y1 = H - 48;
    const xs = i => x0 + (x1 - x0) * (i + 0.5) / 4;
    const frac = cfg.pos || (v => { let t = (v - cfg.min) / (cfg.max - cfg.min); if (cfg.invertido) t = 1 - t; return t; });
    const ys = v => y1 - frac(v) * (y1 - y0);
    const fondos = (cfg.bandas || []).map(([a, b, col, et]) => {
      const ya = ys(a), yb = ys(b), top = Math.min(ya, yb), alto = Math.abs(yb - ya);
      return `<rect x="${x0}" y="${top}" width="${x1 - x0}" height="${alto}" fill="${col}"/>
        <line x1="${x0}" x2="${x1 + 3}" y1="${top}" y2="${top}" stroke="${C.grid}" stroke-width="0.6"/>
        ${et ? `<text x="${x1 + 5}" y="${top + alto / 2 + 3}" text-anchor="start" font-size="8.5" fill="${C.sub}">${esc(et)}</text>` : ''}`;
    }).join('');
    const ejeY = (cfg.marcas || []).map(v => `<line x1="${x0}" x2="${x1}" y1="${ys(v)}" y2="${ys(v)}" stroke="${C.grid}" stroke-width="0.5"/>
      <text x="${x0 - 5}" y="${ys(v) + 3.5}" text-anchor="end" font-size="9" fill="${C.sub}">${v}</text>`).join('');
    const lineasRef = (cfg.refs || []).map(([v, et]) => `<line x1="${x0}" x2="${x1}" y1="${ys(v)}" y2="${ys(v)}" stroke="${C.eje}" stroke-dasharray="4 3" stroke-width="1"/>
      <text x="${x0 + 3}" y="${ys(v) - 3}" font-size="8" fill="${C.sub}">${esc(et)}</text>`).join('');
    const posY = k => ys(cfg.punto ? cfg.punto(k, vals[k]) : vals[k]);
    const dom = cfg.dominante;
    const pts = DIM.map(([k], i) => `${xs(i)},${posY(k)}`).join(' ');
    const borde = C.fondo === 'transparent' ? 'var(--bg2,#111827)' : '#fff';
    const puntos = DIM.map(([k, n, col], i) => {
      const y = posY(k), abajo = y > y1 - 16, arriba = y < y0 + 14;
      const et = cfg.etiquetaPunto ? cfg.etiquetaPunto(k, vals[k]) : String(vals[k]);
      const tx = abajo || arriba ? xs(i) + 14 : xs(i), ty = abajo || arriba ? y + 3.5 : y - (k === dom ? 15 : 10);
      return `${k === dom ? `<circle cx="${xs(i)}" cy="${y}" r="10" fill="none" stroke="${col}" stroke-width="2"/>` : ''}
        <circle cx="${xs(i)}" cy="${y}" r="5" fill="${col}" stroke="${borde}" stroke-width="2"><title>${n}: ${esc(et)}</title></circle>
        <text x="${tx}" y="${ty}" text-anchor="${abajo || arriba ? 'start' : 'middle'}" font-size="10.5" font-weight="700" fill="${C.txt}">${esc(et)}</text>`;
    }).join('');
    const ejeX = DIM.map(([k, , col], i) => `<text x="${xs(i)}" y="${y1 + 17}" text-anchor="middle" font-size="12" font-weight="800" fill="${col}">${k}</text>
      ${cfg.extraX ? `<text x="${xs(i)}" y="${y1 + 31}" text-anchor="middle" font-size="9" fill="${C.sub}">${esc(cfg.extraX(k))}</text>` : ''}`).join('');
    return `<div style="flex:1;min-width:210px;max-width:290px;">
      <svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;" role="img" aria-labelledby="${id}t ${id}d">
      <title id="${id}t">${esc(titulo)}</title><desc id="${id}d">${esc(sub)}: ${DIM.map(([k]) => k + ' ' + vals[k]).join(', ')}</desc>
      <text x="${(x0 + x1) / 2}" y="16" text-anchor="middle" font-size="12.5" font-weight="800" fill="${C.txt}">${esc(titulo)}</text>
      <text x="${(x0 + x1) / 2}" y="31" text-anchor="middle" font-size="9.5" fill="${C.sub}">${esc(sub)}</text>
      ${fondos}${ejeY}<line x1="${x0}" x2="${x1}" y1="${y1}" y2="${y1}" stroke="${C.grid}"/>${lineasRef}
      <polyline points="${pts}" fill="none" stroke="${C.linea}" stroke-width="2.2"/>${puntos}${ejeX}</svg>
      <div style="font-size:11px;color:${C.sub};text-align:center;line-height:1.35;margin-top:2px;">${esc(lectura)}</div></div>`;
  }
  function _avisoPlano(C) {
    return `<div style="display:flex;gap:7px;align-items:flex-start;background:${C.aviso};border:1px solid ${C.avisoBorde};border-radius:8px;padding:7px 10px;font-size:12px;color:${C.txt};margin-top:8px;">
      ${ico('alerta', C.ambar)}<div><b>Perfil poco diferenciado:</b> las cuatro dimensiones salen casi iguales en el Gráfico I. Conviene validarlo en la entrevista antes de usarlo para tomar decisiones.</div></div>`;
  }
  /** Gráficos I (MÁS), II (MENOS) y III (integrado, en la escala de segmentos del corrector) */
  function discSvg(disc, opts) {
    opts = opts || {};
    const d = _discDatos(disc); if (!d) return '';
    const C = colores(opts.impreso), id = uid('gd');
    const maxMas = Math.max(16, ...Object.values(d.mas), ...Object.values(d.menos));
    const marcas = []; for (let v = 0; v <= maxMas; v += 4) marcas.push(v);
    const bandasIII = [1, 2, 3, 4, 5, 6, 7].map(k => [4 * k - 3.5, 4 * k + 0.5, k % 2 ? C.b3 : C.b1, `Seg. ${k}`]);
    const signo = v => `${v > 0 ? '+' : ''}${v}`;
    const domMenos = _dominante(Object.fromEntries(Object.entries(d.menos).map(([k, v]) => [k, -v])));
    return `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;">
      ${_grafLinea('Gráfico I · MÁS', 'Elecciones «me describe más» (de 28)', d.mas,
        { min: 0, max: maxMas, marcas, refs: [[7, 'media 7']], dominante: _dominante(d.mas) }, 'Conducta que la persona muestra en su entorno.', C, id + 'a')}
      ${_grafLinea('Gráfico II · MENOS', 'Elecciones «me describe menos» (de 28)', d.menos,
        { min: 0, max: maxMas, marcas, refs: [[7, 'media 7']], dominante: domMenos }, 'Conductas que la persona rechaza.', C, id + 'b')}
      ${_grafLinea('Gráfico III · Integrado', 'MÁS − MENOS en la escala del corrector', d.comp,
        { pos: i => (i - 0.5) / 28, bandas: bandasIII, refs: [[14.5, 'línea media']], dominante: _dominante(d.comp),
          punto: (k, v) => intensidad(k, v), etiquetaPunto: (k, v) => signo(v), extraX: k => `seg. ${d.seg[k]}` },
        'Base del número de segmento y del patrón clásico.', C, id + 'c')}</div>
      <div style="font-size:11px;color:${C.sub};text-align:center;margin-top:6px;">El anillo marca la dimensión más fuerte de cada gráfico (en el II, la menos rechazada).
        ${DIM.map(([k, n, c]) => `<b style="color:${c}">${k}</b> ${n}`).join(' · ')}</div>
      ${_plano(d) ? _avisoPlano(C) : ''}`;
  }
  /** Ficha + tabla de resultados DISC */
  function discTabla(disc, opts) {
    opts = opts || {};
    const d = _discDatos(disc); if (!d) return '';
    const C = colores(opts.impreso), pos = _posiciones(d.comp);
    const fila = (et, val) => `<div style="display:flex;gap:8px;padding:3px 0;"><span style="min-width:180px;color:${C.sub};">${et}</span><span style="flex:1;">${val}</span></div>`;
    const patron = disc.patron && disc.patron !== 'Por evaluar' && disc.patron !== 'Sin evaluar' ? String(disc.patron).split(' — ')[0] : '';
    const ficha = `<div style="font-size:12.5px;color:${C.txt};border:1px solid ${C.borde};border-radius:10px;padding:8px 12px;background:${C.tarjeta};break-inside:avoid;">
      ${patron ? fila('Patrón clásico', `<b>${esc(patron)}</b>`) : ''}
      ${disc.mascara_laboral ? fila('Adaptación al trabajo', esc(disc.mascara_laboral)) : ''}
      ${disc.cuestionario === 'anterior' ? fila('Cuestionario', `<span style="color:${C.ambar}">Versión anterior de ATDC, no la del corrector. Se recalculó con el método del corrector${disc.resultado_anterior ? ` (antes figuraba «${esc(disc.resultado_anterior)}»)` : ''}. Conviene repetir el test.</span>`) : ''}</div>`;
    const nivelSeg = g => (g >= 5 ? 'alto' : g === 4 ? 'medio' : 'bajo');
    const colNivel = g => (g >= 5 ? C.ok : g === 4 ? C.sub : C.ambar);
    const sub = t => `<div style="font-weight:400;font-size:10.5px;color:${C.sub};white-space:normal;">${t}</div>`;
    const filas = DIM.map(([k, n, col]) => `<tr>
      <td style="${td(C)}"><b style="color:${col}">${k}</b> ${n}</td>
      <td style="${td(C, 'center')}"><b>${d.mas[k]}</b></td>
      <td style="${td(C, 'center')}"><b>${d.menos[k]}</b></td>
      <td style="${td(C, 'center')}"><b>${d.comp[k] > 0 ? '+' : ''}${d.comp[k]}</b></td>
      <td style="${td(C, 'center')}"><b>${d.seg[k]}</b> de 7<div style="font-size:11px;color:${colNivel(d.seg[k])};">${nivelSeg(d.seg[k])}</div></td>
      <td style="${td(C, 'center')}">${pos[k]}</td></tr>`).join('');
    return `${ficha}
      <div style="font-size:12px;color:${C.txt};line-height:1.5;margin:10px 0 4px;">
        <b>Cómo leer esta tabla:</b> en cada uno de los 28 grupos elegiste la palabra que más te describe y la que menos.
        Aquí se cuenta cuántas veces cayó cada estilo. El <b>balance</b> resta ambas: si es positivo, ese estilo está presente en ti;
        si es negativo, lo está poco. El <b>nivel</b> lo ubica en una escala de 1 a 7 (1 a 3 bajo, 4 medio, 5 a 7 alto)
        y el <b>orden</b> muestra cuál es tu estilo más fuerte (1°).</div>
      <div style="overflow-x:auto;"><table style="${tabla(C)}">
      <thead><tr><th style="${th(C)}">Estilo${sub('(dimensión)')}</th>
        <th style="${th(C, 'center')}">Me describe${sub('veces de 28 (MÁS)')}</th>
        <th style="${th(C, 'center')}">No me describe${sub('veces de 28 (MENOS)')}</th>
        <th style="${th(C, 'center')}">Balance${sub('(integrado)')}</th>
        <th style="${th(C, 'center')}">Nivel${sub('1 a 7 (segmento)')}</th>
        <th style="${th(C, 'center')}">Orden${sub('del más fuerte')}</th></tr></thead><tbody>${filas}</tbody></table></div>`;
  }
  /** Conductas del patrón, tal como las entrega el corrector (TablasDISC / Informe DISC) */
  function discConductas(disc, opts) {
    opts = opts || {};
    if (!disc) return '';
    const C = colores(opts.impreso);
    const patron = disc.patron ? String(disc.patron).split(' — ')[0] : '';
    if (disc.patron_especial) {
      return `<div style="font-size:12.5px;color:${C.txt};border:1px solid ${C.avisoBorde};background:${C.aviso};border-radius:10px;padding:9px 12px;line-height:1.5;break-inside:avoid;">
        <b>Patrón del ${esc(patron)}.</b> ${esc(disc.patron_especial)}</div>`;
    }
    const c = disc.conductas; if (!c) return '';
    const filas = ETIQ.filter(([k]) => c[k]).map(([k, et]) => `<tr style="break-inside:avoid;"><td style="${td(C)}width:30%;font-weight:700;">${et}</td><td style="${td(C)}">${esc(c[k])}</td></tr>`).join('');
    const det = (c.detalle || []).map(p => `<p style="margin:6px 0;">${esc(p)}</p>`).join('');
    return `<div style="overflow-x:auto;"><table style="${tabla(C)}"><thead><tr><th colspan="2" style="${th(C)}">Patrón del ${esc(patron)}</th></tr></thead><tbody>${filas}</tbody></table></div>
      ${det ? `<div style="font-size:12.5px;color:${C.txt};line-height:1.5;margin-top:8px;"><div style="font-weight:700;">Detalle del patrón</div>${det}</div>` : ''}`;
  }
  function discNota(opts) {
    const C = colores((opts || {}).impreso);
    return nota(C, `${ico('libro', C.sub, 13)} <b>Cómo se lee el DISC.</b> El cuestionario tiene 28 grupos de cuatro palabras; en cada grupo se elige la que más
      describe a la persona (MÁS) y la que menos (MENOS). Cada gráfico suma 28; la media por dimensión es 7.
      El <b>Gráfico III</b> (MÁS − MENOS) se ubica en la escala del corrector y cada dimensión queda en un <b>segmento de 1 a 7</b>.
      Los cuatro segmentos forman el <b>número de segmento</b>, que según la tabla del corrector corresponde a un <b>patrón clásico</b>;
      las conductas del patrón (emociones, meta, bajo presión y otras) son los textos del corrector, sin cambios.`);
  }

  /* ---------- KOSTICK (PAPI-I) ---------- */
  function _kVal(k, l) {
    if (!k) return null;
    if (k.escalas && k.escalas[l] && typeof k.escalas[l].score === 'number') return k.escalas[l].score;
    for (const m of [k, k.factores, k.puntajes]) if (m && typeof m[l] === 'number') return m[l];
    return null;
  }
  function kostickDatos(k) {
    const v = {}; let n = 0;
    GRUPOS.flatMap(g => g[1]).forEach(l => { const x = _kVal(k, l); if (x != null) { v[l] = Math.max(0, Math.min(9, Number(x))); n++; } });
    return n === 20 ? v : null;
  }
  function _rango(l, k, opts) {
    const e = k && k.escalas && k.escalas[l];
    return (e && Array.isArray(e.rango_esperado) && e.rango_esperado.length === 2 && e.rango_esperado) || (opts.rango && opts.rango[l]) || RANGO[l];
  }
  function _estado(k, v, l, opts) {
    const r = _rango(l, k, opts);
    if (r && v[l] < r[0]) return 'bajo';
    if (r && v[l] > r[1]) return 'alto';
    if (k && k.escalas && k.escalas[l] && k.escalas[l].critico) return 'alto';
    return 'ok';
  }
  const _fuera = (k, v, l, opts) => _estado(k, v, l, opts) !== 'ok';
  const _nombre = (k, l, opts) => (k && k.escalas && k.escalas[l] && k.escalas[l].nombre) || (opts.nombres && opts.nombres[l]) || NOMBRE[l];

  /** Rueda de los 20 factores con rango esperado y las 7 áreas */
  function kostickSvg(k, opts) {
    opts = opts || {};
    const v = kostickDatos(k); if (!v) return '';
    const C = colores(opts.impreso), id = uid('gk');
    const S = 400, cx = S / 2, cy = S / 2, R = 138, r0 = 18;
    const orden = GRUPOS.flatMap(g => g[1]);
    const grupoDe = l => GRUPOS.findIndex(g => g[1].includes(l));
    const ang = i => -Math.PI / 2 + i * 2 * Math.PI / 20;
    const pt = (a, r) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    const rad = x => r0 + (R - r0) * x / 9;
    const sector = (i, ra, rb) => {
      const a0 = ang(i) - Math.PI / 20 + 0.014, a1 = ang(i) + Math.PI / 20 - 0.014;
      const [x0, y0] = pt(a0, ra), [x1, y1] = pt(a0, rb), [x2, y2] = pt(a1, rb), [x3, y3] = pt(a1, ra);
      return `M${x0},${y0} L${x1},${y1} A${rb},${rb} 0 0 1 ${x2},${y2} L${x3},${y3} A${ra},${ra} 0 0 0 ${x0},${y0}Z`;
    };
    const borde = C.fondo === 'transparent' ? 'var(--bg2,#111827)' : '#fff';
    let s = [3, 6, 9].map(x => `<circle cx="${cx}" cy="${cy}" r="${rad(x)}" fill="none" stroke="${C.grid}" stroke-width="1"/>
      <text x="${cx + 3}" y="${cy - rad(x) + 9}" font-size="7.5" fill="${C.sub}">${x}</text>`).join('');
    orden.forEach((l, i) => {
      const r = _rango(l, k, opts), fu = _fuera(k, v, l, opts);
      if (r) s += `<path d="${sector(i, rad(r[0]), rad(r[1]))}" fill="${C.rango}" fill-opacity="${C.rangoOp}"/>`;
      s += `<path d="${sector(i, r0, rad(v[l]))}" fill="${COL_GRUPO[grupoDe(l)]}" fill-opacity="0.9" stroke="${fu ? C.alerta : borde}" stroke-width="${fu ? 2.5 : 1}">
        <title>${l} · ${esc(_nombre(k, l, opts))}: ${v[l]} de 9${r ? ` (esperado ${r[0]}–${r[1]})` : ''}${fu ? ' — fuera del rango esperado' : ''}</title></path>`;
      const [x, y] = pt(ang(i), R + 15), [xn, yn] = pt(ang(i), R + 29);
      s += `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="${fu ? C.alerta : C.txt}"${fu ? ' text-decoration="underline"' : ''}>${l}</text>
        <text x="${xn}" y="${yn + 3.5}" text-anchor="middle" font-size="9.5" font-weight="${fu ? 800 : 400}" fill="${fu ? C.alerta : C.sub}">${v[l]}</text>`;
    });
    let i0 = 0;
    GRUPOS.forEach(([g, ls], gi) => {
      const a0 = ang(i0) - Math.PI / 20 + 0.02, a1 = ang(i0 + ls.length - 1) + Math.PI / 20 - 0.02, rr = R + 44;
      const [x0, y0] = pt(a0, rr), [x1, y1] = pt(a1, rr), am = (a0 + a1) / 2, [tx, ty] = pt(am, rr + 13);
      s += `<path d="M${x0},${y0} A${rr},${rr} 0 0 1 ${x1},${y1}" fill="none" stroke="${COL_GRUPO[gi]}" stroke-width="5" stroke-linecap="round"/>
        <text x="${tx}" y="${ty + 4}" text-anchor="${Math.cos(am) > 0.25 ? 'start' : Math.cos(am) < -0.25 ? 'end' : 'middle'}" font-size="10.5" font-weight="700" fill="${COL_GRUPO[gi]}">${esc(g)}</text>`;
      i0 += ls.length;
    });
    const hayFuera = orden.some(l => _fuera(k, v, l, opts));
    return `<svg viewBox="-130 -24 ${S + 260} ${S + 48}" width="100%" style="max-width:640px;display:block;margin:0 auto;" role="img" aria-labelledby="${id}t ${id}d">
      <title id="${id}t">Kostick (PAPI-I): rueda de los 20 factores con su rango esperado</title>
      <desc id="${id}d">${orden.map(l => `${l} ${_nombre(k, l, opts)} ${v[l]}`).join(', ')}</desc>${s}</svg>
      <div style="font-size:11px;color:${C.sub};margin-top:3px;text-align:center;line-height:1.5;">Cada sector llega hasta su puntaje (0 en el centro, 9 en el borde; círculos guía en 3, 6 y 9).
        Franja gris: rango esperado según el corrector. Color: área a la que pertenece el factor.${hayFuera ? ` <b style="color:${C.alerta}">Letra subrayada y borde rojo</b>: fuera del rango esperado.` : ''}</div>`;
  }
  /** Resumen: más marcados, a explorar y conteo fuera de rango */
  function kostickResumen(k, opts) {
    opts = opts || {};
    const v = kostickDatos(k); if (!v) return '';
    const C = colores(opts.impreso);
    const orden = Object.keys(v).sort((a, b) => v[b] - v[a]);
    const fuera = orden.filter(l => _fuera(k, v, l, opts));
    const top = orden.filter(l => !fuera.includes(l)).slice(0, 3);
    const bajos = orden.slice().reverse().filter(l => !fuera.includes(l) && !top.includes(l)).slice(0, 3);
    const item = l => { const r = _rango(l, k, opts), e = _estado(k, v, l, opts);
      return `<li style="margin:3px 0;"><b>${l} ${v[l]}</b> · ${esc(_nombre(k, l, opts))}${e !== 'ok' && r ? ` <span style="color:${C.mal}">(${e === 'alto' ? 'sobre' : 'bajo'} el rango ${r[0]}–${r[1]})</span>` : ''}</li>`; };
    const caja = (icono, t, col, items, vacio) => `<div style="flex:1 1 220px;border:1px solid ${C.borde};border-top:3px solid ${col};border-radius:10px;padding:9px 12px;background:${C.tarjeta};break-inside:avoid;">
      <div style="font-weight:800;font-size:12.5px;color:${col};margin-bottom:4px;display:flex;gap:6px;align-items:center;">${ico(icono, col)}${t}</div>
      ${items ? `<ul style="margin:0;padding-left:18px;font-size:12px;color:${C.txt};">${items}</ul>` : `<div style="font-size:12px;color:${C.sub};">${vacio}</div>`}</div>`;
    return `<div style="display:flex;flex-wrap:wrap;gap:8px;">
      ${caja('sube', 'Factores más marcados', C.ok, top.map(item).join(''), '—')}
      ${caja('alerta', `Fuera del rango esperado (${fuera.length} de 20)`, fuera.length ? C.mal : C.sub, fuera.map(item).join(''), 'Todos los factores están dentro del rango esperado.')}
      ${caja('lupa', 'Factores más bajos (a explorar)', C.ambar, bajos.map(item).join(''), '—')}</div>`;
  }
  /** Tabla factor por factor, agrupada por área */
  function kostickTabla(k, opts) {
    opts = opts || {};
    const v = kostickDatos(k); if (!v) return '';
    const C = colores(opts.impreso);
    const barra = (l, col) => {
      const r = _rango(l, k, opts), w = 108, x = s => 4 + (w - 8) * s / 9;
      return `<svg viewBox="0 0 ${w} 18" width="${w}" height="18" aria-hidden="true" style="display:block;margin:2px auto 0;">
        <rect x="4" y="7" width="${w - 8}" height="4" rx="2" fill="${C.pista}"/>
        ${r ? `<rect x="${x(r[0])}" y="4" width="${x(r[1]) - x(r[0])}" height="10" rx="2" fill="${C.rango}" fill-opacity="${C.rangoOp + 0.1}"/>` : ''}
        <circle cx="${x(v[l])}" cy="9" r="4.5" fill="${col}" stroke="${C.fondo === 'transparent' ? 'var(--bg2,#111827)' : '#fff'}" stroke-width="1.5"/></svg>`;
    };
    const estadoHtml = e => e === 'ok' ? `<span style="color:${C.ok};white-space:nowrap;">${ico('ok', C.ok, 13)} En rango</span>`
      : `<span style="color:${C.mal};white-space:nowrap;font-weight:700;">${ico(e === 'alto' ? 'arriba' : 'abajo', C.mal, 13)} ${e === 'alto' ? 'Sobre' : 'Bajo'} el rango</span>`;
    const filas = GRUPOS.map(([g, ls], gi) => {
      const prom = ls.reduce((a, l) => a + v[l], 0) / ls.length;
      return `<tr><td colspan="6" style="${td(C)}background:${C.cab};font-weight:800;color:${COL_GRUPO[gi]};">${esc(g)}
          <span style="font-weight:400;color:${C.sub};font-size:11px;"> · promedio del área ${num(prom, 1)} de 9</span></td></tr>`
        + ls.map(l => {
          const e = (k && k.escalas && k.escalas[l]) || {}, r = _rango(l, k, opts), est = _estado(k, v, l, opts);
          const analisis = [e.resumen && e.interp && e.resumen !== e.interp ? `<b>${esc(e.resumen)}</b> ${esc(e.interp)}` : esc(e.interp || e.resumen || '')]
            .concat(e.riesgo ? [`<div style="color:${C.mal};font-size:11.5px;margin-top:3px;">${ico('alerta', C.mal, 12)} Riesgo según el corrector: ${esc(e.riesgo)}</div>`] : []).join('');
          return `<tr style="break-inside:avoid;">
            <td style="${td(C)}"><b style="color:${COL_GRUPO[gi]}">${l}</b> ${esc(_nombre(k, l, opts))}<div style="font-size:11px;color:${C.sub};">${esc(e.tipo || TIPO[l])}</div></td>
            <td style="${td(C, 'center')}"><b style="font-size:14px;">${v[l]}</b>${barra(l, COL_GRUPO[gi])}</td>
            <td style="${td(C, 'center')}">${r ? `${r[0]}–${r[1]}` : '—'}</td>
            <td style="${td(C)}">${estadoHtml(est)}</td>
            <td style="${td(C)}">${analisis || `<span style="color:${C.sub}">—</span>`}</td></tr>`;
        }).join('');
    }).join('');
    const rel = (k && Array.isArray(k.relaciones) ? k.relaciones : []).filter(r => r && (r.factores || r.texto));
    return `<div style="overflow-x:auto;"><table style="${tabla(C)}">
      <thead><tr><th style="${th(C)}">Factor</th><th style="${th(C, 'center')}">Puntaje (0–9)</th><th style="${th(C, 'center')}">Rango esperado</th>
        <th style="${th(C)}">Estado</th><th style="${th(C)}">Análisis del corrector</th></tr></thead><tbody>${filas}</tbody></table></div>
      ${rel.length ? `<div style="margin-top:10px;font-size:12px;color:${C.txt};break-inside:avoid;"><div style="font-weight:800;display:flex;gap:6px;align-items:center;">${ico('enlace', C.acento)}Factores relacionados</div>
        <ul style="margin:4px 0 0 18px;padding:0;">${rel.map(r => `<li style="margin:2px 0;"><b>${esc(r.factores || '')}</b>${r.texto ? ': ' + esc(r.texto) : ''}</li>`).join('')}</ul></div>` : ''}
      ${k && k.sintesis ? `<div style="margin-top:8px;font-size:12px;color:${C.txt};break-inside:avoid;"><b>Síntesis:</b> ${esc(k.sintesis)}</div>` : ''}`;
  }
  function kostickNota(opts) {
    const C = colores((opts || {}).impreso);
    return nota(C, `${ico('libro', C.sub, 13)} <b>Cómo se lee el Kostick.</b> El PAPI-I (inventario de percepción y preferencias de Max Kostick) tiene 90 pares de frases;
      en cada par se elige la que mejor representa a la persona. Cada uno de los 20 factores va de 0 a 9 y se agrupa en 7 áreas.
      <b>Rol</b> indica cómo se percibe actuando en el trabajo; <b>Necesidad</b>, lo que la motiva o necesita del entorno.
      El <b>rango esperado</b> es el de la clave del corrector que usa ATDC: un factor fuera de rango no es «malo», es un punto a explorar en la entrevista.`);
  }

  /* Bloque completo: el mismo en todas las pantallas (participante, administrador, Informe Final y PDF).
     opts.modo se acepta por compatibilidad, pero ya no cambia el contenido. */
  function bloque(disc, kostick, opts) {
    opts = opts || {};
    const C = colores(opts.impreso);
    const dA = discSvg(disc, opts);
    const kv = kostickDatos(kostick);
    if (!dA && !kv) return '';
    const h1 = (icono, t) => `<div style="display:flex;gap:8px;align-items:center;font-weight:800;font-size:${opts.impreso ? '12pt' : '1rem'};color:${C.txt};margin:${opts.impreso ? '14px' : '10px'} 0 8px;padding-bottom:5px;border-bottom:2px solid ${C.borde};">${ico(icono, C.acento, 18)}${t}</div>`;
    const h2 = (icono, t) => `<div style="display:flex;gap:6px;align-items:center;font-weight:700;font-size:${opts.impreso ? '10.5pt' : '.86rem'};color:${C.txt};margin:14px 0 6px;">${ico(icono, C.sub, 14)}${t}</div>`;
    let html = '';
    if (dA) {
      html += h1('disc', 'DISC — Perfil conductual')
        + h2('ficha', 'Ficha del resultado') + discTabla(disc, opts)
        + h2('disc', 'Gráficos I, II y III') + dA
        + (disc && (disc.conductas || disc.patron_especial) ? h2('info', 'Conductas asociadas al patrón') + discConductas(disc, opts) : '')
        + discNota(opts);
    }
    if (kv) {
      html += h1('kostick', 'Kostick (PAPI-I) — 20 factores')
        + (kostick && kostick.cuestionario === 'anterior' ? `<div style="display:flex;gap:7px;align-items:flex-start;background:${C.aviso};border:1px solid ${C.avisoBorde};border-radius:8px;padding:7px 10px;font-size:12px;color:${C.txt};margin-bottom:8px;">${ico('alerta', C.ambar)}<div><b>Cuestionario anterior:</b> este resultado se rindió con una versión de ATDC que no usaba las 90 frases del PAPI del corrector. Conviene repetir el test.</div></div>` : '')
        + h2('kostick', 'Rueda de factores por área') + kostickSvg(kostick, opts)
        + h2('lupa', 'Resumen') + kostickResumen(kostick, opts)
        + h2('tabla', 'Detalle factor por factor') + kostickTabla(kostick, opts)
        + kostickNota(opts);
    }
    html += `<div style="font-size:11px;color:${C.sub};margin-top:12px;font-style:italic;">Resultados de apoyo para el desarrollo de carrera. Se interpretan junto con la entrevista y la trayectoria; no constituyen un diagnóstico clínico.</div>`;
    return `<div class="atdc-graficos" data-sin-iconos>${html}</div>`;
  }
  return { discSvg, discTabla, discConductas, kostickSvg, kostickResumen, kostickTabla, bloque, kostickDatos, GRUPOS, RANGO };
})();
/* Índice de la sección del informe donde van los gráficos: la psicométrica (DISC/Kostick);
   si no hay, la de perfil; si tampoco, la primera. */
window.ATDC_GRAF_SECCION = function (secciones) {
  const ss = secciones || [];
  let i = ss.findIndex(s => /disc|kostick|psicom/i.test(String(s.titulo || '') + ' ' + String(s.id || '')));
  if (i < 0) i = ss.findIndex(s => /perfil/i.test(String(s.id || '') + ' ' + String(s.titulo || '')));
  return i < 0 ? (ss.length ? 0 : -1) : i;
};
