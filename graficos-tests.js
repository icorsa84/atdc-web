/* ATDC — gráficos técnicos de los tests (REQ-GRAFICOS-TESTS v2, 2026-12-19, diseño aprobado por Isaac).
   · DISC «A»: Gráficos I (MÁS), II (MENOS, invertido como en el corrector) y III (integrado = MÁS − MENOS)
     con bandas Baja / Media / Alta, nivel junto a cada número, anillo en el factor dominante,
     una línea de lectura bajo cada gráfico y aviso de perfil plano.
   · DISC «C»: tarjetas por dimensión (MÁS, MENOS, integrado, nivel y una frase) — informe y PDF.
   · Kostick «A»: rueda de los 20 factores con franja del rango esperado y los 7 grupos alrededor (ficha del consultor).
   · Kostick «C»: rueda con rango esperado + resumen «Más marcados / A cuidar» (participante, informe y PDF).
   Devuelven HTML/SVG en texto. opts.impreso = true → colores fijos para papel (sin variables CSS). */
window.ATDC_GRAF = (function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DIM = [['D', 'Dominancia', '#DC2626'], ['I', 'Influencia', '#CA8A04'], ['S', 'Estabilidad', '#16A34A'], ['C', 'Conciencia', '#2563EB']];
  const GRUPOS = [['Capacidad de trabajo', ['N', 'G', 'A']], ['Dotes de mando', ['L', 'P', 'I']], ['Dinamismo', ['T', 'V']],
    ['Sociabilidad', ['X', 'S', 'B', 'O']], ['Actitud ante el trabajo', ['R', 'D', 'C']], ['Naturaleza emocional', ['Z', 'E']],
    ['Subordinación', ['K', 'F', 'W']]];
  // Paleta Okabe-Ito (apta para daltonismo); el grupo además va escrito
  const COL_GRUPO = ['#0072B2', '#D55E00', '#009E73', '#CC79A7', '#56B4E9', '#E69F00', '#7A7A2E'];
  // Rango esperado de cada factor según el corrector (el mismo de la app del participante)
  const RANGO = { G: [1, 8], O: [1, 7], A: [1, 8], R: [1, 8], L: [1, 8], D: [3, 7], P: [1, 7], C: [3, 8], I: [1, 8], Z: [3, 8],
    T: [1, 8], E: [3, 8], V: [1, 8], K: [2, 7], X: [1, 8], F: [2, 7], S: [1, 8], W: [3, 8], B: [1, 8], N: [2, 8] };
  const NOMBRE_CORTO = { N: 'Acabar una labor', G: 'Trabajo intenso', A: 'Realización', L: 'Liderazgo', P: 'Control de otros',
    I: 'Toma de decisiones', T: 'Ritmo / movimiento', V: 'Vigor', X: 'Ser notado', S: 'Sociabilidad', B: 'Pertenecer a grupos',
    O: 'Afecto', R: 'Teórico', D: 'Detalle', C: 'Organización', Z: 'Cambio', E: 'Control emocional', K: 'Agresividad defensiva',
    F: 'Consultar a superiores', W: 'Normas y supervisión' };
  // Frase breve por dimensión y nivel del gráfico integrado (Alta ≥ +4, Baja ≤ −4)
  const FRASE = {
    D: { Alta: 'Orientación a resultados, decisión rápida y gusto por los desafíos.', Equilibrio: 'Asume el mando cuando hace falta, sin imponerse.', Baja: 'Prefiere acordar antes que imponer; evita la confrontación.' },
    I: { Alta: 'Facilidad para convencer, animar y crear redes.', Equilibrio: 'Se relaciona bien sin necesitar ser el centro.', Baja: 'Prefiere lo concreto y los datos a convencer o animar.' },
    S: { Alta: 'Constancia, paciencia y lealtad; cuida la estabilidad del equipo.', Equilibrio: 'Se adapta a cambios sin perder el ritmo.', Baja: 'Poca tolerancia a la rutina y la espera; busca variedad.' },
    C: { Alta: 'Cuida normas, calidad y precisión; decide con información.', Equilibrio: 'Combina orden con flexibilidad.', Baja: 'Prefiere la acción a los procedimientos y el detalle.' },
  };

  function colores(impreso) {
    return impreso
      ? { txt: '#0F172A', sub: '#475569', eje: '#94A3B8', grid: '#E2E8F0', fondo: '#FFFFFF', linea: '#1E3A8A', alerta: '#DC2626',
          bAlta: '#E0E7FF', bMedia: '#EEF2FF', bBaja: '#F8FAFC', bPos: '#DCFCE7', bNeg: '#FEE2E2', rango: '#94A3B8', rangoOp: 0.25,
          tarjeta: '#FFFFFF', borde: '#E2E8F0', pista: '#F1F5F9', ok: '#15803D', mal: '#B91C1C', aviso: '#FEF3C7', avisoBorde: '#F59E0B' }
      : { txt: 'var(--text,#E5E7EB)', sub: 'var(--muted,#94A3B8)', eje: 'var(--muted,#94A3B8)', grid: 'var(--border,#334155)',
          fondo: 'transparent', linea: 'var(--blue2,#3B82F6)', alerta: 'var(--red,#EF4444)',
          bAlta: 'rgba(99,102,241,.22)', bMedia: 'rgba(99,102,241,.10)', bBaja: 'rgba(148,163,184,.05)',
          bPos: 'rgba(34,197,94,.16)', bNeg: 'rgba(239,68,68,.14)', rango: '#94A3B8', rangoOp: 0.22,
          tarjeta: 'var(--bg2,#111827)', borde: 'var(--border,#334155)', pista: 'rgba(148,163,184,.15)',
          ok: 'var(--green,#22C55E)', mal: 'var(--red,#EF4444)', aviso: 'rgba(245,158,11,.12)', avisoBorde: 'var(--amber,#F59E0B)' };
  }
  const uid = p => p + Math.random().toString(36).slice(2, 7);
  const nivelMas = v => (v >= 10 ? 'Alta' : v >= 5 ? 'Media' : 'Baja');
  const nivelInt = v => (v >= 4 ? 'Alta' : v <= -4 ? 'Baja' : 'Equilibrio');

  /* ---------- DISC ---------- */
  function _discDatos(disc) {
    if (!disc) return null;
    const nat = disc.natural || {}, ad = disc.adaptado || {};
    if (!['D', 'I', 'S', 'C'].some(k => Number(nat[k]) > 0)) return null;
    const mas = {}, menos = {}, comp = {};
    ['D', 'I', 'S', 'C'].forEach(k => {
      mas[k] = Number(nat[k]) || 0; menos[k] = Number(ad[k]) || 0;
      comp[k] = disc.nuclear && typeof disc.nuclear[k] === 'number' && Object.values(disc.nuclear).some(x => x) ? disc.nuclear[k] : mas[k] - menos[k];
    });
    return { mas, menos, comp };
  }
  const _plano = d => (Math.max(...Object.values(d.mas)) - Math.min(...Object.values(d.mas))) <= 2;
  const _dominante = vals => Object.keys(vals).reduce((a, b) => (vals[b] > vals[a] ? b : a));

  function _grafLinea(titulo, sub, vals, min, max, invertido, bandas, lectura, conNivel, C, id) {
    const W = 262, H = 250, x0 = 34, x1 = W - 46, y0 = 50, y1 = H - 34;
    const xs = i => x0 + (x1 - x0) * (i + 0.5) / 4;
    const ys = v => { let t = (v - min) / (max - min); if (invertido) t = 1 - t; return y1 - t * (y1 - y0); };
    const fondos = bandas.map(([a, b, col, et]) => {
      const ya = ys(Math.max(min, Math.min(max, a))), yb = ys(Math.max(min, Math.min(max, b)));
      const top = Math.min(ya, yb);
      return `<rect x="${x0}" y="${top}" width="${x1 - x0}" height="${Math.abs(yb - ya)}" fill="${col}"/>
        <text x="${x1 + 4}" y="${top + Math.abs(yb - ya) / 2 + 3}" text-anchor="start" font-size="8.5" fill="${C.sub}">${et}</text>`;
    }).join('');
    const paso = (max - min) > 20 ? 8 : 4, marcas = [];
    for (let v = Math.ceil(min / paso) * paso; v <= max; v += paso) marcas.push(v);
    const ejeY = marcas.map(v => `<text x="${x0 - 5}" y="${ys(v) + 3.5}" text-anchor="end" font-size="9" fill="${C.sub}">${v}</text>`).join('');
    const dom = _dominante(invertido ? Object.fromEntries(Object.entries(vals).map(([k, v]) => [k, -v])) : vals);
    const pts = DIM.map(([k], i) => `${xs(i)},${ys(vals[k])}`).join(' ');
    const borde = C.fondo === 'transparent' ? 'var(--bg2,#111827)' : '#fff';
    const puntos = DIM.map(([k, , col], i) => {
      const y = ys(vals[k]), abajo = y > y1 - 18, arriba = y < y0 + 16;
      const et = `${vals[k]}${conNivel ? ' · ' + conNivel(vals[k]) : ''}`;
      const tx = abajo || arriba ? xs(i) + 12 : xs(i), ty = abajo ? y + 3.5 : arriba ? y + 3.5 : y - 12;
      return `${k === dom ? `<circle cx="${xs(i)}" cy="${y}" r="10" fill="none" stroke="${col}" stroke-width="2"/>` : ''}
        <circle cx="${xs(i)}" cy="${y}" r="5" fill="${col}" stroke="${borde}" stroke-width="2"><title>${k}: ${et}</title></circle>
        <text x="${tx}" y="${ty}" text-anchor="${abajo || arriba ? 'start' : 'middle'}" font-size="10" font-weight="700" fill="${C.txt}">${et}</text>`;
    }).join('');
    const ejeX = DIM.map(([k, , col], i) => `<text x="${xs(i)}" y="${y1 + 18}" text-anchor="middle" font-size="12" font-weight="800" fill="${col}">${k}</text>`).join('');
    return `<div style="flex:1;min-width:200px;max-width:280px;">
      <svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;" role="img" aria-labelledby="${id}t ${id}d">
      <title id="${id}t">${esc(titulo)}</title><desc id="${id}d">${esc(sub)}: ${DIM.map(([k]) => k + ' ' + vals[k]).join(', ')}</desc>
      <text x="${W / 2}" y="16" text-anchor="middle" font-size="12.5" font-weight="800" fill="${C.txt}">${esc(titulo)}</text>
      <text x="${W / 2}" y="31" text-anchor="middle" font-size="9.5" fill="${C.sub}">${esc(sub)}</text>
      ${fondos}<line x1="${x0}" x2="${x1}" y1="${y1}" y2="${y1}" stroke="${C.grid}"/>${ejeY}
      <polyline points="${pts}" fill="none" stroke="${C.linea}" stroke-width="2.2"/>${puntos}${ejeX}</svg>
      <div style="font-size:11px;color:${C.sub};text-align:center;line-height:1.35;margin-top:2px;">${esc(lectura)}</div></div>`;
  }
  function _avisoPlano(C) {
    return `<div style="background:${C.aviso};border:1px solid ${C.avisoBorde};border-radius:8px;padding:7px 10px;font-size:12px;color:${C.txt};margin-top:8px;">
      ⚠ <b>Perfil poco diferenciado:</b> las 4 dimensiones salen casi iguales. Conviene validarlo en la entrevista antes de usarlo para tomar decisiones.</div>`;
  }
  /* DISC «A» */
  function discSvg(disc, opts) {
    opts = opts || {};
    const d = _discDatos(disc); if (!d) return '';
    const C = colores(opts.impreso), id = uid('gd');
    const maxMas = Math.max(16, ...Object.values(d.mas), ...Object.values(d.menos));
    const lim = Math.max(12, ...Object.values(d.comp).map(Math.abs));
    const bI = [[0, 4, C.bBaja, 'Baja'], [4, 9, C.bMedia, 'Media'], [9, maxMas, C.bAlta, 'Alta']];
    const bII = [[0, 4, C.bAlta, 'Mucho'], [4, 9, C.bMedia, 'Medio'], [9, maxMas, C.bBaja, 'Poco']];
    const bIII = [[-lim, -4, C.bNeg, 'Baja'], [-4, 4, C.bBaja, 'Equilibrio'], [4, lim, C.bPos, 'Alta']];
    const patron = disc.patron ? ` — ${esc(String(disc.patron).split(' — ')[0])}` : '';
    const titulo = opts.sinTitulo ? '' : `<div style="font-weight:800;font-size:${opts.impreso ? '10.5pt' : '.88rem'};color:${C.txt};margin:0 0 6px;">Perfil ${esc(disc.codigo || _dominante(d.comp))}${patron}</div>`;
    return `${titulo}<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;">
      ${_grafLinea('Gráfico I · MÁS', 'Cómo te muestras', d.mas, 0, maxMas, false, bI, 'Tu conducta visible en el trabajo: cómo te ven los demás.', nivelMas, C, id + 'a')}
      ${_grafLinea('Gráfico II · MENOS', 'Bajo presión: cuánto te describe', d.menos, 0, maxMas, true, bII, 'Cómo reaccionas cuando hay tensión o exigencia.', null, C, id + 'b')}
      ${_grafLinea('Gráfico III · Integrado', 'Tu estilo de fondo (MÁS − MENOS)', d.comp, -lim, lim, false, bIII, 'Tu forma natural y estable de actuar, más allá del contexto.', null, C, id + 'c')}</div>
      <div style="font-size:11px;color:${C.sub};text-align:center;margin-top:6px;">El anillo marca la dimensión más fuerte de cada gráfico. ${DIM.map(([k, n, c]) => `<b style="color:${c}">${k}</b> ${n}`).join(' · ')}</div>
      ${_plano(d) ? _avisoPlano(C) : ''}`;
  }
  /* DISC «C»: tarjetas */
  function discTarjetas(disc, opts) {
    opts = opts || {};
    const d = _discDatos(disc); if (!d) return '';
    const C = colores(opts.impreso), lim = Math.max(16, ...Object.values(d.comp).map(Math.abs));
    const tarjetas = DIM.map(([k, n, col]) => {
      const v = d.comp[k], niv = nivelInt(v), ancho = Math.min(50, Math.abs(v) / lim * 50);
      return `<div style="flex:1 1 180px;min-width:170px;border:1px solid ${C.borde};border-top:4px solid ${col};border-radius:10px;padding:9px 11px;background:${C.tarjeta};break-inside:avoid;">
        <div style="font-weight:800;font-size:12.5px;color:${col};">${k} — ${n}</div>
        <div style="font-size:11px;color:${C.sub};margin-top:2px;">MÁS <b style="color:${C.txt}">${d.mas[k]}</b> · MENOS <b style="color:${C.txt}">${d.menos[k]}</b></div>
        <div style="font-size:20px;font-weight:800;color:${C.txt};margin:2px 0;">${v > 0 ? '+' : ''}${v}
          <span style="font-size:11.5px;color:${niv === 'Alta' ? C.ok : niv === 'Baja' ? C.mal : C.sub};">${niv}</span></div>
        <div style="height:7px;background:${C.pista};border-radius:4px;position:relative;" aria-hidden="true">
          <div style="position:absolute;left:50%;top:-2px;bottom:-2px;width:1px;background:${C.eje};"></div>
          <div style="position:absolute;${v >= 0 ? 'left:50%' : 'right:50%'};width:${ancho}%;height:7px;background:${col};border-radius:4px;"></div></div>
        <div style="font-size:11px;color:${C.sub};margin-top:6px;line-height:1.35;">${esc(FRASE[k][niv])}</div></div>`;
    }).join('');
    return `<div style="display:flex;flex-wrap:wrap;gap:8px;">${tarjetas}</div>${_plano(d) ? _avisoPlano(C) : ''}`;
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
  function _rango(l, opts) { return (opts.rango && opts.rango[l]) || RANGO[l]; }
  function _fuera(k, v, l, opts) {
    if (k && k.escalas && k.escalas[l] && k.escalas[l].critico) return true;
    const r = _rango(l, opts); return r ? (v[l] < r[0] || v[l] > r[1]) : false;
  }
  /* Rueda: Kostick «A» (opts.grupos = true, ficha del consultor) o la de «C» (sin arcos de grupo) */
  function kostickSvg(k, opts) {
    opts = opts || {};
    const v = kostickDatos(k); if (!v) return '';
    const C = colores(opts.impreso), id = uid('gk');
    const conGrupos = !!opts.grupos;
    const S = 400, cx = S / 2, cy = S / 2, R = 138, r0 = 18;
    const orden = GRUPOS.flatMap(g => g[1]);
    const grupoDe = l => GRUPOS.findIndex(g => g[1].includes(l));
    const ang = i => -Math.PI / 2 + i * 2 * Math.PI / 20;
    const pt = (a, r) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    const rad = x => r0 + (R - r0) * x / 9;
    const nombres = Object.assign({}, NOMBRE_CORTO, opts.nombres || {});
    const sector = (i, ra, rb) => {
      const a0 = ang(i) - Math.PI / 20 + 0.014, a1 = ang(i) + Math.PI / 20 - 0.014;
      const [x0, y0] = pt(a0, ra), [x1, y1] = pt(a0, rb), [x2, y2] = pt(a1, rb), [x3, y3] = pt(a1, ra);
      return `M${x0},${y0} L${x1},${y1} A${rb},${rb} 0 0 1 ${x2},${y2} L${x3},${y3} A${ra},${ra} 0 0 0 ${x0},${y0}Z`;
    };
    const borde = C.fondo === 'transparent' ? 'var(--bg2,#111827)' : '#fff';
    let s = [3, 6, 9].map(x => `<circle cx="${cx}" cy="${cy}" r="${rad(x)}" fill="none" stroke="${C.grid}" stroke-width="1"/>`).join('');
    orden.forEach((l, i) => {
      const r = _rango(l, opts), fu = _fuera(k, v, l, opts);
      if (r) s += `<path d="${sector(i, rad(r[0]), rad(r[1]))}" fill="${C.rango}" fill-opacity="${C.rangoOp}"/>`;
      s += `<path d="${sector(i, r0, rad(v[l]))}" fill="${COL_GRUPO[grupoDe(l)]}" fill-opacity="0.9" stroke="${fu ? C.alerta : borde}" stroke-width="${fu ? 2.5 : 1}">
        <title>${l} · ${esc(nombres[l])}: ${v[l]} de 9${r ? ` (esperado ${r[0]}–${r[1]})` : ''}${fu ? ' — fuera del rango esperado' : ''}</title></path>`;
      const [x, y] = pt(ang(i), R + 15), [xn, yn] = pt(ang(i), R + 29);
      s += `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="${fu ? C.alerta : C.txt}">${fu ? '⚠' : ''}${l}</text>
        <text x="${xn}" y="${yn + 3.5}" text-anchor="middle" font-size="9.5" fill="${C.sub}">${v[l]}</text>`;
    });
    if (conGrupos) {
      let i0 = 0;
      GRUPOS.forEach(([g, ls], gi) => {
        const a0 = ang(i0) - Math.PI / 20 + 0.02, a1 = ang(i0 + ls.length - 1) + Math.PI / 20 - 0.02, rr = R + 44;
        const [x0, y0] = pt(a0, rr), [x1, y1] = pt(a1, rr), am = (a0 + a1) / 2, [tx, ty] = pt(am, rr + 13);
        s += `<path d="M${x0},${y0} A${rr},${rr} 0 0 1 ${x1},${y1}" fill="none" stroke="${COL_GRUPO[gi]}" stroke-width="5" stroke-linecap="round"/>
          <text x="${tx}" y="${ty + 4}" text-anchor="${Math.cos(am) > 0.25 ? 'start' : Math.cos(am) < -0.25 ? 'end' : 'middle'}" font-size="10.5" font-weight="700" fill="${COL_GRUPO[gi]}">${esc(g)}</text>`;
        i0 += ls.length;
      });
    }
    const vb = conGrupos ? `-130 -24 ${S + 260} ${S + 48}` : `-6 -6 ${S + 12} ${S + 12}`;
    const leyenda = conGrupos ? '' : `<div style="font-size:11px;color:${C.txt};margin-top:4px;line-height:1.6;text-align:center;">${GRUPOS.map(([g, ls], i) => `<span style="display:inline-flex;align-items:center;gap:4px;margin:1px 7px 1px 0;white-space:nowrap;"><i style="width:10px;height:10px;border-radius:2px;background:${COL_GRUPO[i]};display:inline-block;"></i>${esc(g)} <span style="color:${C.sub}">(${ls.join(', ')})</span></span>`).join('')}</div>`;
    return `<svg viewBox="${vb}" width="100%" style="max-width:${conGrupos ? 620 : 400}px;display:block;margin:0 auto;" role="img" aria-labelledby="${id}t ${id}d">
      <title id="${id}t">Kostick (PAPI-I): rueda de los 20 factores con su rango esperado</title>
      <desc id="${id}d">${orden.map(l => `${l} ${nombres[l]} ${v[l]}`).join(', ')}</desc>${s}</svg>${leyenda}
      <div style="font-size:11px;color:${C.sub};margin-top:3px;text-align:center;">Cada sector llega hasta su puntaje (0 en el centro, 9 en el borde). Franja gris: rango esperado según el corrector.${orden.some(l => _fuera(k, v, l, opts)) ? ` <b style="color:${C.alerta}">⚠ en rojo</b>: fuera de ese rango.` : ''}</div>`;
  }
  /* Kostick «C»: resumen Más marcados / A cuidar */
  function kostickResumen(k, opts) {
    opts = opts || {};
    const v = kostickDatos(k); if (!v) return '';
    const C = colores(opts.impreso), nombres = Object.assign({}, NOMBRE_CORTO, opts.nombres || {});
    const orden = Object.keys(v).sort((a, b) => v[b] - v[a]);
    const fuera = orden.filter(l => _fuera(k, v, l, opts));
    const top = orden.filter(l => !fuera.includes(l)).slice(0, 3);
    const cuidar = fuera.concat(orden.slice().reverse().filter(l => !fuera.includes(l) && !top.includes(l))).slice(0, 3);
    const item = (l, fu) => { const r = _rango(l, opts);
      return `<li style="margin:3px 0;"><b>${fu ? '⚠ ' : ''}${l} ${v[l]}</b> · ${esc(nombres[l])}${fu && r ? ` <span style="color:${C.mal}">(fuera del rango ${r[0]}–${r[1]})</span>` : ''}</li>`; };
    const caja = (t, col, items) => `<div style="flex:1 1 220px;border:1px solid ${C.borde};border-radius:10px;padding:9px 12px;background:${C.tarjeta};break-inside:avoid;">
      <div style="font-weight:800;font-size:12.5px;color:${col};margin-bottom:4px;">${t}</div>
      <ul style="margin:0;padding-left:18px;font-size:12px;color:${C.txt};">${items}</ul></div>`;
    return `<div style="display:flex;flex-direction:column;gap:8px;">
      ${caja('💪 Más marcados', C.ok, top.map(l => item(l, false)).join(''))}
      ${caja('🔎 A cuidar', C.mal, cuidar.map(l => item(l, fuera.includes(l))).join(''))}</div>`;
  }

  /* Bloque completo según dónde se muestra:
     modo 'participante' (pantalla, chat) → DISC A + Kostick C
     modo 'informe'      (Informe Final y PDF) → DISC A + tarjetas DISC C + Kostick C
     modo 'admin'        (ficha del consultor) → DISC A + Kostick A */
  function bloque(disc, kostick, opts) {
    opts = opts || {};
    const modo = opts.modo || 'participante';
    const C = colores(opts.impreso);
    const dA = discSvg(disc, opts);
    const kv = kostickDatos(kostick);
    if (!dA && !kv) return '';
    const h = t => `<div style="font-weight:800;font-size:${opts.impreso ? '11pt' : '.92rem'};color:${C.txt};margin:${opts.impreso ? '12px' : '8px'} 0 6px;">${t}</div>`;
    let html = '';
    if (dA) {
      html += h('📊 DISC — Gráficos I, II y III') + dA;
      if (modo === 'informe') html += h('Tu perfil DISC por dimensión') + discTarjetas(disc, opts);
    }
    if (kv) {
      html += h('🧭 Kostick (PAPI-I) — 20 factores');
      if (modo === 'admin') html += kostickSvg(kostick, Object.assign({}, opts, { grupos: true })) + `<div style="margin-top:8px;">${kostickResumen(kostick, opts)}</div>`;
      else html += `<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;">
          <div style="flex:1 1 300px;min-width:260px;">${kostickSvg(kostick, opts)}</div>
          <div style="flex:1 1 240px;min-width:220px;">${kostickResumen(kostick, opts)}</div></div>`;
    }
    return `<div class="atdc-graficos">${html}</div>`;
  }
  return { discSvg, discTarjetas, kostickSvg, kostickResumen, bloque, kostickDatos, GRUPOS, RANGO };
})();
/* Índice de la sección del informe donde van los gráficos: la psicométrica (DISC/Kostick);
   si no hay, la de perfil; si tampoco, la primera. */
window.ATDC_GRAF_SECCION = function (secciones) {
  const ss = secciones || [];
  let i = ss.findIndex(s => /disc|kostick|psicom/i.test(String(s.titulo || '') + ' ' + String(s.id || '')));
  if (i < 0) i = ss.findIndex(s => /perfil/i.test(String(s.id || '') + ' ' + String(s.titulo || '')));
  return i < 0 ? (ss.length ? 0 : -1) : i;
};
