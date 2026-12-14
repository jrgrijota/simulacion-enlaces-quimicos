// ═══════════════════════════════════════════════════════════════════
//  «ASÍ ES EN LA REALIDAD» Y PANEL DE ESTADO
//  Columna 1: los elementos por separado antes del enlace y, al formarse,
//  la sustancia real con sus pruebas. Panel: qué pasa y por qué.
//  Nombres según las recomendaciones de la IUPAC de 2005 (en español).
// ═══════════════════════════════════════════════════════════════════
const nom = (sym) => i18n.t(ELEMENTOS[sym].nombre).toLowerCase();
const elecs = (n) => n === 1 ? i18n.t('electrón') : i18n.t('electrones');
const pares = (n) => [i18n.t('ningún par'), i18n.t('un par'), i18n.t('dos pares'), i18n.t('tres pares')][n] || n;
const fmtQ = (q) => q > 0 ? '+' + q : q < 0 ? '−' + (-q) : '0';
const may = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// Pulido del texto ya traducido: en catalán, el/del/al ante vocal (l'oxigen, de l'alumini);
// fuera del español, mayúscula al empezar cada frase (los nombres de elementos van en minúscula)
function pulir(s) {
    if (typeof s !== 'string' || i18n.lang === 'es') return s;
    if ((i18n.lang === 'ca' || i18n.lang === 'va')) s = s.replace(/\b(El|el|Del|del|Al|al) (hidrogen|oxigen|alumini)\b/g, (m, a, n) => ({ el: "l'", del: "de l'", al: "a l'" }[a.toLowerCase()]) .replace(/^./, c => a[0] === a[0].toUpperCase() ? c.toUpperCase() : c) + n);
    if ((i18n.lang === 'ca' || i18n.lang === 'va')) s = s.replace(/\b(de|De) (hidrogen|oxigen|alumini)\b/g, (m, d, n) => d + "'" + n).replace(/\bde'/g, "d'");
    return s.replace(/(^|[.!?] )([a-zà-ÿ])/g, (m, a, c) => a + c.toUpperCase());
}

// ── Nombres ─────────────────────────────────────────────────────────
const ANION = { Cl: 'cloruro', F: 'fluoruro', O: 'óxido', S: 'sulfuro', N: 'nitruro', H: 'hidruro', C: 'carburo' };
const CATION = { Li: 'litio', Na: 'sodio', K: 'potasio', Mg: 'magnesio', Ca: 'calcio' };
function infoIonica() {
    const act = activos();
    const cats = [...new Set(act.filter(a => a.carga > 0).map(a => a.sym))], ans = [...new Set(act.filter(a => a.carga < 0).map(a => a.sym))];
    const f = formula(null, true);
    if (cats.length !== 1 || ans.length !== 1) return { f, nombre: null, apodo: i18n.t('un sólido iónico'), g: 'salF' };
    const nombre = i18n.t('{an} de {cat}', { an: i18n.t(ANION[ans[0]]), cat: i18n.t(CATION[cats[0]]) });
    const apodo = { NaCl: i18n.t('la sal común'), CaO: i18n.t('la cal viva') }[f] || i18n.t('un sólido iónico');
    return { f, nombre, apodo, g: ans[0] === 'H' ? 'salG' : ans[0] === 'S' ? 'salA' : 'salF', monton: { NaCl: 'sal de mesa', CaO: 'cal viva' }[f] };
}
// Moléculas: [nombre, estado a 25 °C, cómo se dibuja]
const COV_INFO = {
    'H₂': ['dihidrógeno', 'gas', 'velo'], 'N₂': ['dinitrógeno', 'gas', 'velo'], 'O₂': ['dioxígeno', 'gas', 'velo'],
    'F₂': ['diflúor', 'gas', 'fluor'], 'Cl₂': ['dicloro', 'gas', 'cloro'], 'O₃': ['ozono', 'gas', 'ozono'],
    'HCl': ['cloruro de hidrógeno', 'gas', 'velo'], 'HF': ['fluoruro de hidrógeno', 'gas', 'velo'],
    'H₂O': ['agua', 'líquido', 'agua'], 'H₂S': ['sulfuro de hidrógeno', 'gas', 'velo'],
    'CO₂': ['dióxido de carbono', 'gas', 'velo'], 'CO': ['monóxido de carbono', 'gas', 'velo'],
    'SO₂': ['dióxido de azufre', 'gas', 'velo'], 'HCN': ['cianuro de hidrógeno', 'líquido', 'agua'],
    'OF₂': ['difluoruro de oxígeno', 'gas', 'velo'], 'OCl₂': ['dicloruro de oxígeno', 'gas', 'ocl2'],
    'CS₂': ['disulfuro de carbono', 'líquido', 'agua'], 'N₂O': ['óxido de dinitrógeno', 'gas', 'velo'],
    'SCl₂': ['dicloruro de azufre', 'líquido', 'aguaR'], 'OCS': [null, 'gas', 'velo'],
};
const COLOR_GAS = { cloro: 'gas amarillo verdoso', fluor: 'gas amarillo pálido', ocl2: 'gas amarillo pardo', ozono: 'gas azul pálido' };
const ANGULARES = ['H₂O', 'H₂S', 'SO₂', 'OF₂', 'OCl₂', 'SCl₂', 'O₃'];
const SOLIDOS = {
    diamond:  { nombre: 'diamante', sub: 'diamante: carbono puro', linea: 'El material natural más duro', obj: 'diamante',
                filas: [['Entorno', 'cada C, unido a 4 C'], ['Conduce', 'no'], ['Funde a', '≈ 3550 °C a presión alta']] },
    graphite: { nombre: 'grafito', sub: 'grafito: carbono puro (la mina de un lápiz)', linea: 'Blando: por eso escribe un lápiz', obj: 'mina',
                filas: [['Entorno', 'cada C, unido a 3 C'], ['Conduce', 'sí, a lo largo de las láminas'], ['Sublima a', '≈ 3650 °C']] },
    silica:   { nombre: 'sílice', sub: 'sílice: cuarzo y arena', linea: 'Muy duro: raya el vidrio', obj: 'cuarzo',
                filas: [['Entorno', 'cada Si, unido a 4 O'], ['Conduce', 'no'], ['Funde a', '≈ 1713 °C']] },
    dryice:   { nombre: 'hielo seco', sub: 'hielo seco: CO₂ sólido', linea: 'Muy frío: está a −78 °C o menos', obj: 'hielo',
                filas: [['Molécula', 'O=C=O'], ['Conduce', 'no'], ['Sublima a', '−78 °C']] },
};
const DESC_EL = {
    Li: ['un metal tan blando', 'que se corta con cuchillo'], Na: ['un metal tan blando', 'que se corta con cuchillo'], K: ['un metal tan blando', 'que se corta con cuchillo'],
    Mg: ['metal gris plateado,', 'en cinta'], Ca: ['metal gris plateado,', 'en gránulos'], Al: ['metal gris plateado', 'y ligero'],
    H: ['gas incoloro (en realidad', 'es invisible)'], N: ['gas incoloro (en realidad', 'es invisible)'], O: ['gas incoloro (en realidad', 'es invisible)'],
    F: ['gas amarillo pálido', 'y muy tóxico (sí se ve)'], Cl: ['gas amarillo verdoso', 'y tóxico (sí se ve)'],
    S: ['sólido amarillo', 'y quebradizo'], C: ['grafito: sólido negro', 'y brillante'],
};
// Elementos que en la realidad son gases de moléculas de dos átomos: sus átomos sueltos
// no se tienen en un frasco (solo a miles de grados o en el espacio)
const DIATOMICO = { H: 'H₂', N: 'N₂', O: 'O₂', F: 'F₂', Cl: 'Cl₂' };
function infoCovalente() {
    const f = formula();
    const i = COV_INFO[f];
    return { f, nombre: i && i[0] ? i18n.t(i[0]) : null, estado: i ? i[1] : null, obj: i ? i[2] : null };
}

// ── Columna 1 ───────────────────────────────────────────────────────
function enCol1(fn) {
    const c = LAY.c1, ctx = cx2();
    ctx.save(); ctx.translate(c.ox, c.oy); ctx.scale(c.s, c.s); fn(); ctx.restore();
}
function escalado(x, y, s, fn) { const ctx = cx2(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y); fn(); ctx.restore(); }
const dim = { fs: 14.5, a: 'middle', sys: true };
function objetoElemento(sym, x, y) {
    if (['Li', 'Na', 'K'].includes(sym)) alcalino(x, y);
    else if (sym === 'Mg') cintaMg(x, y);
    else if (sym === 'Ca') granulos(x, y);
    else if (sym === 'S') azufre(x, y);
    else if (sym === 'C') grafitoTrozo(x, y);
    else matraz(x, y, sym === 'Cl' ? 'cloro' : sym === 'F' ? 'fluor' : 'velo');
}
// En lugar del frasco: dónde hay de verdad átomos sueltos de H, N, O, F o Cl
const SUELTO = {
    H: 'Solo hay átomos de H sueltos en el espacio o a miles de grados, como en el Sol',
    N: 'Solo hay átomos de N sueltos en lo alto de la atmósfera o a miles de grados',
    O: 'Solo hay átomos de O sueltos en lo alto de la atmósfera: la luz del Sol rompe el O₂',
    F: 'Solo hay átomos de F sueltos a miles de grados, y duran muy poco',
    Cl: 'Solo hay átomos de Cl sueltos donde la luz del Sol rompe el Cl₂, y duran muy poco',
};
function avisoSuelto(sym, x, n) {
    // El borde de abajo queda un poco por encima de la mesa (y = 330)
    const w = n === 3 ? 124 : n === 2 ? 170 : 230, y0 = 170, h = 146, fs = n === 3 ? 13 : n === 2 ? 15 : 16;
    forma(R(x - w / 2, y0, w, h, 16), { s: THEME.border, sw: 2, dash: [7, 6] });
    const l = partirTexto(i18n.t(SUELTO[sym]), w - 20, { fs, w: 600 });
    const lh = fs + 5, top = y0 + h / 2 - (l.length - 1) * lh / 2 + fs * 0.35;
    l.forEach((t, i) => textoFormula(x, top + i * lh, t, { fs, w: 600, a: 'middle', c: THEME.textDim }));
}
function titulo1(t, s2) {
    T(217, 40, t, { fs: 19, w: 700, a: 'middle', c: THEME.text });
    if (s2) textoFormula(217, 62, s2, Object.assign({ c: THEME.textDim }, dim, { fs: 15 }));
}
function separador(y, lineas) {
    linea(`M60 ${y} H374`, THEME.border, 1.5, 0.7);
    lineas.forEach((l, i) => T(217, y + 30 + i * 24, l, { fs: 16, w: 600, a: 'middle', c: THEME.textDim }));
}
function dibujarSustancia() {
    enCol1(() => {
        focoD(217, 230, 200, 200);
        if (S.modo === 'metalico') return col1Metal();
        if (S.modo === 'covalente' && S.solido) return col1Solido();
        if (Q.formado) return S.modo === 'ionico' ? col1Ionico() : col1Molecula();
        col1Elementos();
    });
}
function col1Elementos() {
    titulo1(i18n.t('Así es en la realidad'), activos().length ? i18n.t('por separado, antes del enlace') : '');
    mesa(30, 404, 330);
    const syms = [...new Set(activos().map(a => a.sym))];
    const n = syms.length;
    const xs = n === 1 ? [217] : n === 2 ? [124, 312] : [80, 217, 354];
    const anchos = syms.filter(s => ['Li', 'Na', 'K', 'Mg'].includes(s)).length;
    const k = n === 3 ? 0.75 : n === 2 && anchos === 2 ? 0.82 : 1;
    const suelto = (s) => S.modo === 'covalente' && DIATOMICO[s];
    syms.forEach((s, i) => suelto(s) ? avisoSuelto(s, xs[i], n) : escalado(xs[i], 330, k, () => objetoElemento(s, xs[i], 330)));
    syms.forEach((s, i) => {
        T(xs[i], 384, nom(s), { fs: n === 3 ? 16 : 19, w: 700, a: 'middle', c: THEME.text });
        const d = suelto(s) ? [i18n.t('el gas es {f}:', { f: DIATOMICO[s] }), i18n.t('átomos de dos en dos')] : (DESC_EL[s] || ['', '']).map(l => i18n.t(l));
        if (suelto(s)) { d.forEach((l, j) => textoFormula(xs[i], 404 + j * 17, l, Object.assign({ c: THEME.textDim }, dim, n === 3 ? { fs: 13 } : {}))); return; }
        if (n === 3) partirTexto(d[0] + ' ' + d[1], 124, { fs: 13, sys: true }).slice(0, 3).forEach((l, j) => T(xs[i], 402 + j * 16, l, Object.assign({}, dim, { fs: 13, c: THEME.textDim })));
        else d.forEach((l, j) => T(xs[i], 404 + j * 17, l, Object.assign({ c: THEME.textDim }, dim)));
    });
    if (!n) T(217, 230, i18n.t('Elige átomos en la tabla de abajo'), { fs: 16, w: 600, a: 'middle', c: THEME.textDim });
    if (S.modo === 'ionico') {
        const sal = syms.length === 2 && syms.includes('Na') && syms.includes('Cl');
        separador(452, [i18n.t('Al formar el enlace, aquí aparece'), sal ? i18n.t('la sal, con sus pruebas.') : i18n.t('el compuesto, con sus pruebas.')]);
    } else separador(452, [i18n.t('Al formar el enlace, aquí aparece'), i18n.t('la sustancia que se forma.')]);
}
function col1Ionico() {
    const inf = infoIonica(), I = S.ion;
    titulo1(i18n.t('Así es en la realidad'), inf.nombre ? `${inf.nombre}: ${inf.apodo}` : inf.apodo);
    mesa(30, 404, 330);
    if (S.conducir) {
        circuito(22, 68, 'sal', { pila: true, luz: false, g: inf.g });
        T(217, 384, inf.f === 'NaCl' ? i18n.t('La bombilla no se enciende: la sal sólida no conduce') : i18n.t('La bombilla no se enciende: el sólido no conduce'), Object.assign({}, dim, { fs: 14, c: THEME.textDim }));
        return;
    }
    const reg = regimenCorte(), st = I && I.st;
    const P = I && I.m ? I.m.period : 1;
    let dx = st ? Math.max(-1.6, Math.min(1.6, st.dx / P)) * 34 : 0;
    if (reg === 'layers') dx = Math.min(70, Math.abs(st.dx / P) * 34);
    const roto = st && st.fractured ? facil((millis() - I.tRoto) / 700) : 0;
    escalado(205, 330, 1.3, () => cristalIonico(205, 330, { g: inf.g, dx: dx / 1.3, roto, fuerza: S.empujar / 100, monton: inf.monton ? { txt: i18n.t(inf.monton) } : null }));
    T(217, 380, inf.f === 'NaCl' ? i18n.t('Un grano de sal tiene más de un trillón de iones') : i18n.t('Un grano tiene más de un trillón de iones'), Object.assign({}, dim, { fs: 14, c: THEME.textDim }));
}
function col1Molecula() {
    const inf = infoCovalente();
    const sub = inf.nombre ? `${inf.nombre}: ${inf.estado === 'gas' ? i18n.t('un gas a 25 °C') : i18n.t('un líquido a 25 °C')}` : inf.estado ? `${inf.f}: ${inf.estado === 'gas' ? i18n.t('un gas a 25 °C') : i18n.t('un líquido a 25 °C')}` : '';
    titulo1(i18n.t('Así es en la realidad'), sub || inf.f);
    mesa(30, 404, 330);
    if (!inf.obj) {
        forma(R(70, 150, 294, 120, 18), { s: THEME.border, sw: 2, dash: [7, 6] });
        partirTexto(i18n.t('Sustancia poco común: no se tiene en el laboratorio del instituto.'), 250, { fs: 16, w: 600 }).forEach((l, i) => T(217, 196 + i * 24, l, { fs: 16, w: 600, a: 'middle', c: THEME.textDim }));
    } else if (inf.estado === 'líquido') {
        escalado(217, 330, 1.15, () => vaso(217, 330, inf.obj === 'aguaR' ? 'aguaR' : 'agua'));
        const l = inf.f === 'H₂O' ? [i18n.t('Una gota de agua tiene unos dos mil'), i18n.t('trillones de moléculas')] : [inf.obj === 'aguaR' ? i18n.t('Líquido rojo') : i18n.t('Líquido incoloro')];
        l.forEach((t, i) => T(217, 382 + i * 18, t, Object.assign({}, dim, { fs: 14, c: THEME.textDim })));
    } else {
        matraz(217, 330, inf.obj);
        const t = inf.obj === 'velo' ? i18n.t('gas incoloro: en realidad es invisible') : i18n.t(COLOR_GAS[inf.obj]) + ' ' + i18n.t('(sí se ve)');
        T(217, 384, t, Object.assign({}, dim, { fs: 14, c: THEME.textDim }));
    }
    separador(430, [i18n.t('Las pruebas de conducir, empujar y'), i18n.t('calentar están en los sólidos covalentes:'), i18n.t('diamante, grafito, sílice y hielo seco.')]);
}
function objetoSolido(id, x, y) {
    const o = SOLIDOS[id].obj;
    if (o === 'diamante') escalado(x, y, 1.3, () => diamante(x, y));
    else if (o === 'mina') minaGrafito(x, y, 230);
    else if (o === 'cuarzo') cuarzo(x - 20, y);
    else hieloSeco(x, y, S.hielo);
}
function col1Solido() {
    const d = SOLIDOS[S.solido], C = COVALENT_CRYSTALS[S.solido];
    titulo1(i18n.t('Así es en la realidad'), i18n.t(d.sub));
    mesa(30, 404, 330);
    if (S.conducir) {
        const m = { diamante: 'diamante', mina: 'mina', cuarzo: 'cuarzo', hielo: 'hielo' }[d.obj];
        const luz = C.conducts;
        circuito(22, 68, m, { pila: true, luz });
        T(217, 384, luz ? i18n.t('La bombilla se enciende: el grafito conduce') : i18n.t('La bombilla no se enciende: ' + { diamond: 'el diamante', silica: 'la sílice', dryice: 'el hielo seco' }[S.solido] + ' no conduce'), Object.assign({}, dim, { fs: 14, c: THEME.textDim }));
        return;
    }
    // Brillo al rojo cuando se calienta mucho (no en el hielo seco)
    const T0 = covTemp, x = 190;
    if (d.obj !== 'hielo' && T0 > 500) {
        const a = Math.min(1, (T0 - 500) / 2500);
        GR._calor = ['r', [0.5, 0.5, 0.5], [[0, `rgba(255,170,60,${0.75 * a})`], [0.5, `rgba(255,90,40,${0.35 * a})`], [1, 'rgba(255,90,40,0)']]];
        forma(circ(x, 270, 120), { f: 'g:_calor', bb: [x - 120, 150, 240, 240] });
    }
    objetoSolido(S.solido, x, 330);
    if (S.solido === 'dryice' && S.hielo < 0.02) partirTexto(i18n.t('Todo el hielo seco ha pasado a gas (en realidad es invisible).'), 230, { fs: 14, w: 600 }).forEach((l, i) => T(x, 250 + i * 20, l, { fs: 14, w: 600, a: 'middle', c: THEME.textDim }));
    termometro(348, 318, covTToSlider(T0) / 1000, fmtT(Math.round(T0)), T0 > 25);
    T(190, 384, i18n.t(d.linea), Object.assign({}, dim, { fs: 14, c: THEME.textDim }));
}
const TINTE = { Al: () => GR.alu[2], Mg: () => GR.alu[2], Na: () => GR.espejo[2], K: () => GR.espejo[2], Ca: () => GR.acero[2] };
function barraDoblada(f) {
    const by = 304, x0 = 62, xm = 217, x1 = 372, ang = -28 * f, tinte = TINTE[S.metal]();
    GR._barra = ['l', [0, 0, 0, 1], tinte];
    const ctx = cx2();
    ctx.save(); ctx.translate(xm, by + 13); ctx.rotate(rad(ang)); ctx.translate(-xm, -(by + 13));
    grad(R(xm - 10, by, x1 - xm + 10, 26, 6), '_barra', [xm - 10, by, x1 - xm + 10, 26], { s: INK, sw: 3.2 });
    linea(`M${xm + 6} ${by + 7} H${x1 - 14}`, '#fff', 3, 0.85, 'round');
    ctx.restore();
    grad(R(x0, by, xm - x0 + 4, 26, 6), '_barra', [x0, by, xm - x0 + 4, 26], { s: INK, sw: 3.2 });
    linea(`M${x0 + 10} ${by + 7} H${xm - 8}`, '#fff', 3, 0.85, 'round');
    forma(circ(xm, by + 13, 13), { f: 'g:_barra', bb: [xm - 13, by, 26, 26] });
    if (f < 0.98) {
        const yA = by + 40 - (x1 - 30 - xm) * Math.sin(rad(-ang)), xA = x1 - 30;
        [[INK, 9], [CF.cam, 5]].forEach(([c, w]) => forma(`M${xA} ${yA + 46} V${yA + 8} M${xA - 10} ${yA + 20} L${xA} ${yA + 6} L${xA + 10} ${yA + 20}`, { s: c, sw: w, lc: 'round', lj: 'round' }));
        T(xA + 16, yA + 40, i18n.t('fuerza'), { fs: 14, w: 700, c: CF.cam, sys: true });
    }
}
function col1Metal() {
    const n = nom(S.metal);
    titulo1(i18n.t('Así es en la realidad'), pulir(i18n.t('{m}, un metal, en un circuito', { m: n })));
    mesa(30, 404, 330);
    const M = S.met;
    if (S.deformar || (M && M.def > 0.01)) {
        barraDoblada(M ? M.def : 0);
        T(217, 384, pulir(i18n.t('El {m} se dobla sin romperse', { m: n })), Object.assign({}, dim, { fs: 14, c: THEME.textDim }));
        return;
    }
    circuito(22, 68, 'metal', { pila: S.conducir, luz: S.conducir, tinte: TINTE[S.metal]() });
    T(217, 384, S.conducir ? pulir(i18n.t('La bombilla se enciende: el {m} conduce', { m: n })) : i18n.t('Pulsa «Conducir» para conectar la pila'), Object.assign({}, dim, { fs: 14, c: THEME.textDim }));
}
// Punto de la sustancia que amplía el modelo (solo en escritorio)
function puntoZoom() {
    if (ESC_MOVIL) return null;
    if (S.modo === 'metalico') return S.deformar ? [217, 317] : [200, 317];
    if (S.modo === 'covalente' && S.solido) {
        if (S.conducir) return [200, 290];
        // Sobre el objeto: el cristal de cuarzo, la mina del lápiz o el centro del bloque de hielo
        if (S.solido === 'silica') return [130, 270];
        if (S.solido === 'graphite') return [190, 315];
        if (S.solido === 'dryice') return S.hielo > 0.02 ? [190, 330 - 48 * Math.sqrt(S.hielo)] : null;
        return [190, 290];
    }
    if (S.modo === 'ionico' && Q.formado && S.vista !== 'atomos') return S.conducir ? [200, 296] : [180, 234];
    return null;
}

// ── Panel de estado ─────────────────────────────────────────────────
const COL = { gris: '#8fb3d1', amarillo: '#ffd84a', rojo: '#ff6b6b', verde: '#7fe3b7', cian: '#7fd6ff', lila: '#c9b6ff' };
// ── ¿Pueden formar el enlace estos átomos, en este orden? ───────────
// Covalente: prueba todas las formas de unir una cadena de átomos (entre cada dos
// vecinos, de 1 a 3 pares, uno de ellos dativo como mucho) y mira si todos completan
// la capa externa. Un par compartido suma 1 e⁻ a cada uno; un dativo suma 2 al que
// lo recibe y gasta 2 e⁻ propios del que lo pone.
function cadenaPosible(syms) {
    const v = syms.map(x => ELEMENTOS[x].cfg[ELEMENTOS[x].cfg.length - 1]), meta = syms.map(x => ELEMENTOS[x].meta);
    const opciones = [];
    for (let c = 0; c <= 3; c++) for (const d of [0, 1, -1]) { const n = c + (d ? 1 : 0); if (n >= 1 && n <= 3) opciones.push([c, d]); }
    const prueba = (k, ef, usa) => {
        if (k === syms.length - 1) return ef.every((e, i) => e === meta[i]) && usa.every((u, i) => u <= v[i]);
        return opciones.some(([c, d]) => {
            const e2 = ef.slice(), u2 = usa.slice();
            e2[k] += c; e2[k + 1] += c; u2[k] += c; u2[k + 1] += c;
            // d = 1: el de la izquierda pone el par; d = −1: lo pone el de la derecha
            if (d === 1) { u2[k] += 2; e2[k + 1] += 2; }
            if (d === -1) { u2[k + 1] += 2; e2[k] += 2; }
            return prueba(k + 1, e2, u2);
        });
    };
    return prueba(0, v.slice(), v.map(() => 0));
}
const PERMUTAS = [[0, 1, 2], [1, 0, 2], [0, 2, 1]];   // basta con elegir el del centro
// Moléculas reales que necesitan más de tres átomos
const MOLECULA_REAL = {
    'C,H': ['CH₄', 'un C unido a cuatro H'], 'H,N': ['NH₃', 'un N unido a tres H'],
    'C,Cl': ['CCl₄', 'un C unido a cuatro Cl'], 'C,F': ['CF₄', 'un C unido a cuatro F'],
    'Cl,N': ['NCl₃', 'un N unido a tres Cl'], 'F,N': ['NF₃', 'un N unido a tres F'],
    'C': [null, 'el carbono forma redes enormes: el diamante y el grafito'],
};
// Devuelve null si el orden vale; { centro, lados, porque } con un orden bueno;
// o { imposible, sym, n, real } si no hay ninguna forma con estos átomos
function ordenImposible(act) {
    if (Q.atomos[1].vacio) return null;
    const syms = act.map(a => a.sym);
    if (S.modo === 'ionico') {
        if (act.length !== 3) return null;
        const met = act.filter(a => a.dat.metal), nm = act.filter(a => !a.dat.metal);
        if (!met.length || !nm.length) return null;
        const centro = met.length === 1 ? met[0] : nm[0];
        if (centro === Q.atomos[1]) return null;
        return { centro: centro.sym, lados: act.filter(a => a !== centro).map(a => a.sym),
            porque: i18n.t('Al enlazarse, el metal queda con carga + y el no metal con carga −: dos iones de igual carga juntos se repelen.') };
    }
    if (cadenaPosible(syms)) return null;
    if (act.length === 3) {
        const p = PERMUTAS.map(o => o.map(i => syms[i])).find(cadenaPosible);
        if (p) return { centro: p[1], lados: [p[0], p[2]], porque: syms[1] === 'H'
            ? i18n.t('El hidrógeno solo comparte un par: en el centro tendría que unirse a dos átomos.')
            : i18n.t('En este orden no hay forma de que todos completen la capa externa.') };
    } else {
        // Con dos átomos aún cabe un tercero: solo se avisa si tampoco así sale
        const distintos = [...new Set(syms)];
        if (distintos.some(x => PERMUTAS.some(o => cadenaPosible(o.map(i => [...syms, x][i]))))) return null;
    }
    // Ninguna forma: el que más pares necesita es el que no llega
    const necesita = (x) => ELEMENTOS[x].meta - ELEMENTOS[x].cfg[ELEMENTOS[x].cfg.length - 1];
    const sym = syms.reduce((m, x) => necesita(x) > necesita(m) ? x : m);
    const real = MOLECULA_REAL[[...new Set(syms)].sort().join(',')];
    // Sin molécula mayor que enseñar, pero dos de ellos sí se unen (H H H → H₂): sobra uno
    if (!real && act.length === 3) {
        const par = [[syms[0], syms[1]], [syms[1], syms[2]], [syms[0], syms[2]]].find(cadenaPosible);
        if (par) return { sobra: true, f: formula(par) };
    }
    return { imposible: true, sym, n: necesita(sym), real };
}
function panelOrden(o, base) {
    const formula = activos().map(a => a.sym).join(' + ');
    if (o.sobra) return Object.assign(base, {
        tag: i18n.t('SOBRA UN ÁTOMO'), col: COL.amarillo, formula,
        msg: i18n.t('Con estos átomos, la molécula tiene solo dos: {f}. El tercero no tiene con quién completar la capa externa. Quita uno con ✕.', { f: o.f }),
        tipo: i18n.t('átomos de más'), nota: [],
    });
    if (o.imposible) {
        const real = o.real ? (o.real[0] ? i18n.t('La molécula real es {f}: {d}.', { f: o.real[0], d: i18n.t(o.real[1]) }) : may(i18n.t(o.real[1])) + '.') : '';
        return Object.assign(base, {
            tag: i18n.t('NECESITA MÁS ÁTOMOS'), col: COL.amarillo, formula,
            msg: i18n.t('El {a} tiene que compartir {n} de electrones, y con tres átomos como mucho no hay forma de que todos completen la capa externa.', { a: nom(o.sym), n: [i18n.t('ningún par'), i18n.t('un par'), i18n.t('dos pares'), i18n.t('tres pares'), i18n.t('cuatro pares')][o.n] }),
            tipo: i18n.t('no cabe en tres átomos'), nota: [real || i18n.t('Prueba con otros elementos.')],
        });
    }
    return Object.assign(base, {
        tag: i18n.t('CAMBIA EL ORDEN'), col: COL.amarillo, formula,
        msg: i18n.t('Coloca los átomos de otra manera: el {c} va en el centro ({o}). Quítalos con ✕ y ponlos en ese orden.',
            { c: nom(o.centro), o: `${o.lados[0]} – ${o.centro} – ${o.lados[1]}` }),
        tipo: i18n.t('átomos mal colocados'), nota: [o.porque],
    });
}
function estadoPanel() {
    const e = estadoPanelBase();
    e.msg = pulir(e.msg); if (e.nota) e.nota = e.nota.map(pulir);
    return e;
}
function estadoPanelBase() {
    if (S.modo === 'metalico') return panelMetal();
    if (S.modo === 'covalente' && S.solido) return panelSolido();
    const act = activos();
    if (act.length < 2) return {
        tag: i18n.t('ELIGE LOS ÁTOMOS'), col: COL.gris,
        msg: i18n.t('Pulsa un elemento de la tabla de abajo: entra en el hueco marcado del círculo. Hacen falta al menos dos átomos.'),
        formula: act.length ? act[0].sym : '—', tipo: '', filas: [], nota: [],
    };
    if (Q.atomos[1].vacio) return {
        tag: i18n.t('ELIGE LOS ÁTOMOS'), col: COL.gris,
        msg: i18n.t('Los átomos A y C no se tocan: pon otro átomo en el hueco B, entre los dos.'),
        formula: act.map(a => a.sym).join(' + '), tipo: '', filas: [], nota: [],
    };
    return S.modo === 'ionico' ? panelIonico(act) : panelCovalente(act);
}
function frasesInicio(act) {
    const d = [...new Set(act.map(a => a.sym))];
    const ext = (s) => act.find(a => a.sym === s).externos();
    if (d.length === 1) return i18n.t('El {a} tiene {n} {e} en la capa externa.', { a: nom(d[0]), n: ext(d[0]), e: elecs(ext(d[0])) });
    if (d.length === 2) return i18n.t('El {a} tiene {n} {e} en la capa externa y el {b}, {m}.', { a: nom(d[0]), n: ext(d[0]), e: elecs(ext(d[0])), b: nom(d[1]), m: ext(d[1]) });
    return i18n.t('Electrones en la capa externa: {a} {n}, {b} {m} y {c} {p}.', { a: nom(d[0]), n: ext(d[0]), b: nom(d[1]), m: ext(d[1]), c: nom(d[2]), p: ext(d[2]) });
}
function panelIonico(act) {
    const neutros = act.every(a => a.carga === 0);
    const met = act.filter(a => a.dat.metal), nm = act.filter(a => !a.dat.metal);
    const filas = act.map(a => {
        const st = estadoIonico(a);
        const mal = st.tipo === 'sobra' || st.tipo === 'recuperar' || (a.dat.metal && a.carga < 0) || (!a.dat.metal && a.carga > 0);
        return [`${ionTxt(a.sym, a.carga)} · ${i18n.t('carga')} ${fmtQ(a.carga)}`, `${st.ext} e⁻ ${i18n.t('en la capa externa')}${st.estable ? ' ✓' : ''}`, st.estable ? true : mal ? 'mal' : false];
    });
    const base = { formula: act.map(a => ionTxt(a.sym, a.carga)).join(' + '), filas };
    const orden = ordenImposible(act);
    if (orden) return panelOrden(orden, base);
    if (neutros) {
        if (!met.length || !nm.length) return Object.assign(base, {
            tag: i18n.t('SIN ENLACE IÓNICO'), col: COL.gris, tipo: i18n.t('átomos neutros'),
            msg: !met.length ? i18n.t('Aquí no hay ningún metal: los no metales tienden a ganar electrones, no a cederlos. Pon un metal o prueba en «Covalente».')
                : i18n.t('Aquí no hay ningún no metal: los metales tienden a ceder electrones y nadie los recoge. Prueba en «Metálico».'),
            nota: [],
        });
        let s2;
        if (act.length === 2) {
            const M = met[0], X = nm[0];
            s2 = i18n.t('Pulsa «{m} → {x}» o arrastra {el} del {mn} al {xn}.', { m: act[0].sym, x: act[1].sym, el: M.externos() === 1 ? i18n.t('el electrón') : i18n.t('un electrón'), mn: nom(M.sym), xn: nom(X.sym) });
            if (act[0] !== M) s2 = i18n.t('Pulsa «{m} ← {x}» o arrastra {el} del {mn} al {xn}.', { m: act[0].sym, x: act[1].sym, el: M.externos() === 1 ? i18n.t('el electrón') : i18n.t('un electrón'), mn: nom(M.sym), xn: nom(X.sym) });
        } else s2 = i18n.t('Pulsa las flechas de cada unión o arrastra los electrones de un átomo a otro.');
        const par = act.length === 2 && met[0].sym === 'Na' && nm[0].sym === 'Cl';
        return Object.assign(base, {
            tag: i18n.t('AÚN SIN ENLACE'), col: COL.gris, formula: act.map(a => a.sym).join(' + '),
            msg: frasesInicio(act) + ' ' + s2, tipo: i18n.t('átomos neutros, todavía sin enlace'),
            nota: [par ? i18n.t('En el laboratorio no se juntan átomos sueltos: el sodio y el cloro reaccionan con violencia. Aquí miramos un solo par de átomos.')
                : i18n.t('En el laboratorio no se juntan átomos sueltos: los elementos reaccionan entre sí. Aquí miramos solo unos pocos átomos.')],
        });
    }
    if (!Q.formado) {
        // ¿Alguno se ha pasado?
        for (const a of act) {
            const st = estadoIonico(a), n = nom(a.sym);
            let m = null;
            if (a.dat.metal && a.carga < 0) m = i18n.t('El {a} ha recibido electrones: un metal tiende a cederlos, no a ganarlos. Devuélvelos con la otra flecha.', { a: n });
            else if (!a.dat.metal && a.carga > 0) m = i18n.t('El {a} ha cedido electrones: un no metal tiende a ganarlos, no a cederlos. Devuélvelos con la otra flecha.', { a: n });
            else if (st.tipo === 'recuperar') m = i18n.t('El {a} ha cedido más electrones de los que tenía en la capa externa. Devuélvele {f}.', { a: n, f: st.falta });
            else if (st.tipo === 'sobra') m = i18n.t('El {a} tiene {f} {e} de más: ya no le caben en la capa externa. Devuélvelo con la otra flecha.', { a: n, f: st.falta, e: elecs(st.falta) });
            if (m) return Object.assign(base, { tag: i18n.t('SE HA PASADO'), col: COL.rojo, msg: m, tipo: i18n.t('iones, todavía sin enlace'), nota: [] });
        }
        const falta = [];
        act.forEach(a => {
            const st = estadoIonico(a), n = nom(a.sym);
            if (st.tipo === 'ceder') falta.push(i18n.t('Al {a} le {q} {f} {e} por ceder.', { a: n, q: st.falta === 1 ? i18n.t('queda') : i18n.t('quedan'), f: st.falta, e: elecs(st.falta) }));
            if (st.tipo === 'ganar') falta.push(i18n.t('Al {a} le {q} {f} {e} para completar la capa externa.', { a: n, q: st.falta === 1 ? i18n.t('falta') : i18n.t('faltan'), f: st.falta, e: elecs(st.falta) }));
        });
        const msg = falta.length ? [...new Set(falta)].slice(0, 2).join(' ') : i18n.t('Cada ion tiene la capa externa completa, pero dos iones de igual carga están juntos: se repelen.');
        return Object.assign(base, { tag: i18n.t('A MEDIAS'), col: COL.amarillo, msg, tipo: i18n.t('iones, todavía sin enlace'), nota: [] });
    }
    return panelIonicoFormado(act, met, nm);
}
function panelIonicoFormado(act, met, nm) {
    const I = prepararIonico(), s = I.estr;
    const dM = [...new Set(met.map(a => a.sym))], dX = [...new Set(nm.map(a => a.sym))];
    let s1;
    if (dM.length === 1 && dX.length === 1) {
        const M = nom(dM[0]), X = nom(dX[0]), v = met[0].carga;
        if (met.length === 1 && nm.length === 1) s1 = v === 1 ? i18n.t('El {m} ha cedido su electrón al {x}.', { m: M, x: X }) : i18n.t('El {m} ha cedido sus {v} electrones al {x}.', { m: M, x: X, v });
        else if (met.length === 1) s1 = i18n.t('El {m} ha cedido un electrón a cada {x}.', { m: M, x: X });
        else s1 = v === 1 ? i18n.t('Cada {m} ha cedido su electrón al {x}.', { m: M, x: X }) : i18n.t('Cada {m} ha cedido sus {v} electrones al {x}.', { m: M, x: X, v });
    } else s1 = i18n.t('Los metales han cedido sus electrones a los no metales.');
    const s2 = act.length === 2 ? i18n.t('Los dos quedan con la capa externa completa y con cargas opuestas: se atraen.') : i18n.t('Todos quedan con la capa externa completa y con cargas opuestas: se atraen.');
    // Proporción, cargas y entorno
    const grupos = [];
    [...act.filter(a => a.carga > 0), ...act.filter(a => a.carga < 0)].forEach(a => {
        const g = grupos.find(x => x.sym === a.sym); if (g) g.n++; else grupos.push({ sym: a.sym, q: a.carga, n: 1 });
    });
    const ion = (g) => ionTxt(g.sym, g.q);
    let prop;
    if (grupos.length === 2) {
        const [c, a] = grupos;
        prop = c.n >= a.n ? i18n.t('{n} {c} por cada {a}', { n: c.n / a.n, c: ion(c), a: ion(a) }) : i18n.t('{n} {a} por cada {c}', { n: a.n / c.n, a: ion(a), c: ion(c) });
    } else prop = grupos.map(g => `${g.n} ${ion(g)}`).join(', ');
    const cargas = grupos.map(g => `${g.n}·(${fmtQ(g.q)})`).join(' + ') + ' = 0';
    let ent = '';
    if (s) ent = s.cn.cat === s.cn.an ? i18n.t('cada ion, rodeado de {n}', { n: s.cn.cat }) : `${ionTxt(s.cat.sym, s.cat.charge)}: ${s.cn.cat} · ${ionTxt(s.an.sym, s.an.charge)}: ${s.cn.an}`;
    const e = {
        tag: i18n.t('ENLACE IÓNICO'), col: COL.verde, msg: s1 + ' ' + s2,
        formula: formula(null, true), iones: grupos.map(ion).join('  '),
        tipo: s ? i18n.t('enlace iónico · red {r}', { r: i18n.t(s.name).toLowerCase().replace(/ \(.*\)/, '') }) : i18n.t('enlace iónico'),
        filas: [[i18n.t('Proporción'), prop], [i18n.t('Cargas'), cargas]].concat(ent ? [[i18n.t('Entorno'), ent]] : []),
        nota: [s && s.note ? i18n.t(s.note) : i18n.t('En el cristal no hay moléculas: cada ion atrae a todos sus vecinos de carga opuesta.')],
    };
    const reg = regimenCorte();
    if (S.conducir) Object.assign(e, { tag: i18n.t('NO CONDUCE'), col: COL.gris, msg: i18n.t('Los iones están fijos en la red: solo vibran en su sitio. No hay cargas que se muevan y la bombilla no se enciende.'), nota: [i18n.t('Fundido o disuelto en agua sí conduce: entonces los iones se mueven.')] });
    else if (reg === 'fracture') Object.assign(e, { tag: i18n.t('FRÁGIL'), col: COL.rojo, msg: i18n.t('Al empujar, una capa se desliza. Los iones de igual carga quedan enfrentados y se repelen: el cristal se parte por un plano.'), nota: [] });
    else if (reg === 'layers') Object.assign(e, { tag: i18n.t('SE EXFOLIA'), col: COL.cian, msg: i18n.t('Las láminas se deslizan unas sobre otras: entre ellas solo hay fuerzas débiles. El cristal se separa en láminas.'), nota: [] });
    else if (reg === 'slip') Object.assign(e, { tag: i18n.t('SE DESLIZA'), col: COL.amarillo, msg: i18n.t('La capa de arriba se desliza. Los iones de igual carga se acercan y se repelen con fuerza.'), nota: [] });
    else if (reg === 'elastic') Object.assign(e, { tag: i18n.t('DEFORMACIÓN ELÁSTICA'), col: COL.amarillo, msg: i18n.t('Las atracciones entre iones resisten la fuerza: la capa se mueve un poco y, al soltar, vuelve a su sitio.'), nota: [] });
    else if (S.vista === 'celda') Object.assign(e, { tag: i18n.t('LA CELDA'), col: COL.cian, msg: i18n.t('La celda es la parte más pequeña de la red que se repite. Arrastra para girarla y toca un ion para ver sus vecinos.'), nota: [s ? i18n.t(s.lattice) + '. ' + (s.note ? i18n.t(s.note) : '') : ''] });
    else if (S.vista === 'capa') Object.assign(e, { tag: i18n.t('UNA CAPA'), col: COL.cian, msg: i18n.t('Así se ordenan los iones en una capa del cristal. Prueba a empujarlo o a conducir con las pruebas de la izquierda.') });
    return e;
}
function simboloEnlace(j) {
    const n = paresEntre(j, j + 1), dat = Q.enlaces.find(e => e.dat && ((e.a === j && e.b === j + 1) || (e.a === j + 1 && e.b === j)));
    if (!n) return ' + ';
    if (n === 1 && dat) return dat.dador === j ? '→' : '←';
    return ['', '–', '=', '≡'][n] || '–';
}
function cadenaEnlaces() {
    const ids = [0, 1, 2].filter(i => !Q.atomos[i].vacio);
    let s = Q.atomos[ids[0]].sym;
    for (let k = 1; k < ids.length; k++) s += simboloEnlace(ids[k - 1]) + Q.atomos[ids[k]].sym;
    return s;
}
function panelCovalente(act) {
    const filas = act.map(a => {
        const n = a.efectivos(Q.atomos), ok = a.estableCovalente(Q.atomos) && Q.enlaces.some(e => e.a === a.i || e.b === a.i);
        return [a.sym, ok ? `${n} e⁻ · ${a.dat.meta === 2 ? i18n.t('dueto') : i18n.t('octeto')} ✓` : `${n} e⁻ ${i18n.t('en la capa externa')}`, ok ? true : n > a.dat.meta ? 'mal' : false];
    });
    const base = { formula: cadenaEnlaces(), filas, nota: [] };
    const orden = ordenImposible(act);
    if (orden) return panelOrden(orden, base);
    if (!Q.enlaces.length) return Object.assign(base, {
        tag: i18n.t('AÚN SIN ENLACE'), col: COL.gris, formula: act.map(a => a.sym).join(' + '),
        msg: frasesInicio(act) + ' ' + i18n.t('Pulsa «Compartir» o arrastra un electrón hacia el otro átomo.'),
        tipo: i18n.t('átomos sueltos, todavía sin enlace'),
        nota: [i18n.t('Cada par compartido cuenta para los dos átomos que une.')],
    });
    if (!Q.formado) {
        const pasa = act.find(a => a.efectivos(Q.atomos) > a.dat.meta);
        if (pasa) return Object.assign(base, { tag: i18n.t('SE HA PASADO'), col: COL.rojo, tipo: i18n.t('todavía sin completar'),
            msg: i18n.t('El {a} tendría {n} electrones en la capa externa, y le caben {m}. Deshaz un par con «↩ Deshacer».', { a: nom(pasa.sym), n: pasa.efectivos(Q.atomos), m: pasa.dat.meta }) });
        if (Q.aviso === 'dativoRepetido') return Object.assign(base, { tag: i18n.t('SOLO UN DATIVO'), col: COL.amarillo, tipo: i18n.t('todavía sin completar'),
            msg: i18n.t('Entre dos átomos cabe un solo enlace dativo. Usa «Compartir»: así cada átomo pone un electrón del par.') });
        const f = [];
        act.forEach(a => {
            if (!Q.enlaces.some(e => e.a === a.i || e.b === a.i)) { f.push(i18n.t('El {a} aún no comparte ningún par.', { a: nom(a.sym) })); return; }
            const fl = a.dat.meta - a.efectivos(Q.atomos);
            if (fl > 0) f.push(i18n.t('Al {a} le {q} {n} {e} para tener {m}.', { a: nom(a.sym), q: fl === 1 ? i18n.t('falta') : i18n.t('faltan'), n: fl, e: elecs(fl), m: a.dat.meta }));
        });
        const u = [...new Set(f)].slice(0, 2);
        if (u.length === 1) u.push(i18n.t('Cada par compartido cuenta para los dos átomos que une.'));
        return Object.assign(base, { tag: i18n.t('A MEDIAS'), col: COL.amarillo, msg: u.join(' '), tipo: i18n.t('todavía sin completar') });
    }
    const inf = infoCovalente(), ids = act.map(a => a.i), dats = Q.enlaces.filter(e => e.dat);
    let s1, s2 = '';
    if (act.length === 2) {
        const [a, b] = act, n = paresEntre(ids[0], ids[1]);
        s1 = a.sym === b.sym ? i18n.t('Los dos átomos de {a} comparten {p} de electrones.', { a: nom(a.sym), p: pares(n) }) : i18n.t('El {a} y el {b} comparten {p} de electrones.', { a: nom(a.sym), b: nom(b.sym), p: pares(n) });
        s2 = i18n.t('Los dos quedan con la capa externa completa: {x} y {y}.', { x: a.dat.meta, y: b.dat.meta });
    } else {
        const [a, b, c] = act, n1 = paresEntre(0, 1), n2 = paresEntre(1, 2);
        if (a.sym === c.sym && n1 === n2) s1 = i18n.t('El {b} comparte {p} de electrones con cada {a}.', { b: nom(b.sym), p: pares(n1), a: nom(a.sym) });
        else if (a.sym === c.sym) s1 = i18n.t('El {b} comparte {p} con un {a} y {q} con el otro.', { b: nom(b.sym), p: pares(n1), q: pares(n2), a: nom(a.sym) });
        else s1 = i18n.t('El {b} comparte {p} con el {a} y {q} con el {c}.', { b: nom(b.sym), p: pares(n1), a: nom(a.sym), q: pares(n2), c: nom(c.sym) });
        s2 = dats.length ? i18n.t('Todos completan la capa externa.') : i18n.t('Los tres quedan con la capa externa completa: {x}, {y} y {z}.', { x: a.dat.meta, y: b.dat.meta, z: c.dat.meta });
    }
    const s3 = dats.length ? ' ' + i18n.t('Un par lo pone solo el {d}: es un enlace dativo.', { d: nom(Q.atomos[dats[0].dador].sym) }) : '';
    const np = Q.enlaces.length;
    return {
        tag: i18n.t('ENLACE COVALENTE'), col: COL.verde, msg: s1 + ' ' + s2 + s3,
        formula: inf.f, iones: cadenaEnlaces(),
        tipo: i18n.t('enlace covalente') + ' · ' + np + ' ' + (np === 1 ? i18n.t('par compartido') : i18n.t('pares compartidos')) + (dats.length ? ' · ' + i18n.t('1 dativo') : ''),
        filas, nota: [act.length === 2 && act[0].sym === act[1].sym && DIATOMICO[act[0].sym] === inf.f
            ? i18n.t('Es la misma sustancia del frasco: el gas {e} está hecho de moléculas {f}. Solo hay átomos de {s} sueltos a miles de grados o en el espacio.', { e: nom(act[0].sym), f: inf.f, s: act[0].sym })
            : i18n.t('Cada par compartido cuenta para los dos átomos que une.') + ' ' + (ANGULARES.includes(inf.f) ? i18n.t('Los átomos se dibujan en línea; la molécula real es angular.') : i18n.t('Los átomos se dibujan en línea.'))],
    };
}
function panelSolido() {
    const d = SOLIDOS[S.solido], C = COVALENT_CRYSTALS[S.solido], mol = C.kind === 'molecular';
    const e = {
        tag: mol ? i18n.t('CRISTAL MOLECULAR') : i18n.t('RED COVALENTE'), col: COL.verde,
        msg: i18n.t(C.cn.replace(/<\/?b>/g, '')) + ' ' + i18n.t(C.bondText),
        formula: C.formula, iones: '', tipo: mol ? i18n.t('cristal molecular') : i18n.t('enlace covalente · red covalente'),
        filas: d.filas.map(([a, b]) => [i18n.t(a), i18n.t(b)]), nota: [C.note ? i18n.t(C.note) : ''],
    };
    const fase = covPhase(), T0 = covTemp, ini = covInitialTemp(C);
    if (S.conducir) {
        if (C.conducts) Object.assign(e, { tag: i18n.t('CONDUCE'), col: COL.amarillo, msg: i18n.t('Cada carbono usa 3 electrones en los enlaces de su lámina; el cuarto se mueve por la lámina. Con la pila, avanzan hacia el polo +.') });
        else Object.assign(e, { tag: i18n.t('NO CONDUCE'), col: COL.gris, msg: mol ? i18n.t('Las moléculas son neutras y sus electrones están en los enlaces: no hay cargas que se muevan.') : i18n.t('Todos los electrones están en los enlaces: ninguno puede moverse por el cristal y la bombilla no se enciende.') });
    } else if (fase !== 'solid') {
        if (C.transition.verb === 'sublima') Object.assign(e, { tag: i18n.t('SUBLIMA'), col: COL.lila, msg: mol ? i18n.t('Las moléculas se separan y pasan a gas sin pasar por líquido. Los enlaces de cada molécula no se rompen.') : i18n.t('Los átomos vibran tanto que se rompen los enlaces: pasan a gas sin pasar por líquido.') });
        else Object.assign(e, { tag: i18n.t('FUNDE'), col: COL.rojo, msg: i18n.t('Los átomos vibran tanto que se rompen enlaces covalentes: la red se deshace.') });
    } else if (Math.abs(T0 - ini) > 5) Object.assign(e, { tag: i18n.t('VIBRAN'), col: COL.amarillo, msg: mol ? i18n.t('Al calentar, las moléculas vibran más deprisa en su sitio, pero el cristal aguanta.') : i18n.t('Al calentar, los átomos vibran más deprisa en su sitio, pero la red aguanta.') });
    return e;
}
function panelMetal() {
    const m = METALES[S.metal], n = nom(S.metal), ion = ionTxt(S.metal, m.valencia);
    const e = {
        tag: i18n.t('ENLACE METÁLICO'), col: COL.verde,
        msg: i18n.t('Cada átomo de {m} cede {v} a un mar común. Los cationes {i} quedan unidos por ese mar de electrones.', { m: n, v: m.valencia === 1 ? i18n.t('su electrón de valencia') : i18n.t('sus {n} electrones de valencia', { n: m.valencia }), i: ion }),
        formula: S.metal, iones: ion + ' + ' + i18n.t('mar de e⁻'), tipo: i18n.t('enlace metálico'),
        filas: [[i18n.t('Valencia'), `${m.valencia} e⁻ ${i18n.t('por átomo')}`], [i18n.t('e⁻ en el mar'), i18n.t('{v} por cada {i}', { v: m.valencia, i: ion })], [i18n.t('Funde a'), `${m.fusion} °C`]],
        nota: [],
    };
    const M = S.met;
    if (S.deformar && M && M.def > 0.97) Object.assign(e, { tag: i18n.t('MALEABLE'), col: COL.verde, msg: i18n.t('Una capa de cationes se desliza sobre otra. El mar de electrones las sigue y las mantiene unidas: el metal se dobla sin romperse.') });
    else if (S.deformar) Object.assign(e, { tag: i18n.t('SE DESLIZA'), col: COL.amarillo, msg: i18n.t('Al empujar, las capas de cationes de arriba se deslizan. Los electrones del mar van con ellas.') });
    else if (S.conducir) Object.assign(e, { tag: i18n.t('CONDUCE'), col: COL.amarillo, msg: i18n.t('Los electrones del mar se mueven al azar entre los cationes. Con la pila, derivan despacio hacia el polo +: hay corriente.') });
    return e;
}

// ── Frase de contexto (bajo la cabecera) ───────────────────────────
function frases() {
    if (S.modo === 'metalico') return [i18n.t('Metálico: los átomos ceden sus electrones de valencia a un mar común.'), i18n.t('Prueba a conducir y a deformar cada metal.'), i18n.t('Los metales ceden electrones a un mar común.')];
    if (S.modo === 'covalente') {
        if (S.solido) return [i18n.t('Sólidos covalentes: una red de enlaces o moléculas juntas.'), i18n.t('Prueba a conducir y a calentar. Solo el grafito conduce.'), i18n.t('Prueba a conducir y a calentar.')];
        return [i18n.t('Covalente: dos no metales comparten pares de electrones.'), i18n.t('Prueba H₂, Cl₂, HCl o H₂O. En el SO₂ hace falta un enlace dativo.'), i18n.t('Dos no metales comparten pares de electrones.')];
    }
    if (Q.formado) return [i18n.t('Usa las pruebas de la sustancia: el modelo explica por qué ocurre.'), i18n.t('Empujar desliza una capa del cristal.'), i18n.t('Usa las pruebas de la sustancia.')];
    return [i18n.t('Elige átomos en la tabla de abajo y pulsa los botones del círculo para ceder o compartir electrones.'), i18n.t('Iónico: un metal cede electrones a un no metal. Prueba NaCl, MgCl₂ o Na₂O.'), i18n.t('Un metal cede electrones a un no metal.')];
}
