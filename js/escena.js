// ═══════════════════════════════════════════════════════════════════
//  ESCENA DE «ENLACES QUÍMICOS» (plantilla común v1.1)
//  Común: js/escena-comun.js, arranque-comun.js, dibujo-comun.js, retos-comun.js.
//  Aquí: retícula A (la sustancia · el modelo · panel de estado + tira con
//  la tabla periódica y los ejemplos), el móvil, los mandos HTML y los
//  momentos clave (¡FRÁGIL!, ¡CONDUCE!, ¡MALEABLE!, ¡SUBLIMA!).
//  Química: js/quimica.js · modelo: js/modelo.js · sustancia y panel:
//  js/sustancia.js · dibujos del boceto aprobado: js/dibujo.js.
// ═══════════════════════════════════════════════════════════════════
let CV_W = 1330, CV_H = 680;       // usados por arranque-comun.js
let ESC_MOVIL = null;
let LAY = null;

const TEMA_PROPIO = {
    pizarra: { foco: 1 }, dia: { foco: 0 }, marca: { foco: 0 }, contraste: { foco: 0 },
};
const DEFECTO = { ionico: ['Na', 'Cl', null], covalente: ['H', 'H', null] };
const S = {
    modo: 'ionico', vista: 'atomos', activo: 2, metal: 'Na', solido: null, memo: {},
    t: 0, fr: 0, giro: true, verFuerzas: true, verElectrones: false,
    conducir: false, deformar: false, empujar: 0, hielo: 1,
    anim: null, drag: null, arrastreAt: null, lay: null, pe: null, ion: null, met: null, clave3D: '',
    tag: '', t0Tag: 0, sello: null, sellados: new Set(), formadoAntes: false,
};

// ── Retícula ─────────────────────────────────────────────────────────
function calcularEscena() {
    const movil = esMovil(), antes = CV_W + 'x' + CV_H;
    ESC_MOVIL = movil;
    if (!movil) {
        CV_W = 1330; CV_H = 680;
        LAY = {
            tarjetas: [{ x: 0, y: 0, w: 1330, h: 540 }], G: { cx: 672, cy: 250, r: 220, k: 1 },
            ver: { x: 472, y: 494, w: 400 }, panel: { x: 932, y: 24, w: 370, h: 492 }, sello: { x: 968, y: 400 },
            tabla: { x: 0, y: 552, w: 860, h: 128 }, ej: { x: 884, y: 552, w: 446, h: 128 },
            c1: { ox: 0, oy: 0, s: 1 }, prueba: { x: 34, y: 404, w: 366 },
        };
    } else {
        const s = 0.92, ox = 185 - 217 * s, oy = 740;
        CV_W = 370; CV_H = 1730;
        LAY = {
            tarjetas: [{ x: 0, y: 0, w: 370, h: 448 }, { x: 0, y: 730, w: 370, h: 500 }], G: { cx: 185, cy: 192, r: 165, k: 0.75 },
            ver: { x: 20, y: 392, w: 330 }, panel: { x: 0, y: 1244, w: 370, h: 480 }, sello: { x: 60, y: 1616 },
            tabla: { x: 0, y: 460, w: 370, h: 166 }, ej: { x: 14, y: 638, w: 342, h: 80 },
            c1: { ox, oy, s }, prueba: { x: ox + 34 * s, y: oy + 404 * s, w: 366 * s },
        };
    }
    S.met = null;
    colocarMandos();
    return antes !== CV_W + 'x' + CV_H;
}
function colocarMandos() {
    if (!LAY) return;
    colocarSobreLienzo($('mandos-ver'), LAY.ver, CV_W, CV_H);
    colocarSobreLienzo($('mandos-prueba'), LAY.prueba, CV_W, CV_H);
    pintarMandos();
}
const geoModelo = () => LAY && LAY.G;

// ── Tabla periódica de la tira ────────────────────────────────────────
const POS_PT = { H: [1, 0], Li: [1, 1], Be: [2, 1, 'x'], B: [13, 1, 'x'], C: [14, 1], N: [15, 1], O: [16, 1], F: [17, 1], Na: [1, 2], Mg: [2, 2], Al: [13, 2], Si: [14, 2, 'x'], P: [15, 2, 'x'], S: [16, 2], Cl: [17, 2], K: [1, 3], Ca: [2, 3] };
const COLX = { 1: 0, 2: 1, 13: 2.35, 14: 3.35, 15: 4.35, 16: 5.35, 17: 6.35 };
function geoTabla() {
    const t = LAY.tabla, m = ESC_MOVIL, tw = m ? 40 : 58, th = m ? 24 : 24, gap = m ? 4 : 5;
    const ox = t.x + (m ? 14 : 250), oy = t.y + (m ? 36 : 12);
    return { tw, th, gap, ox, oy, x: (g) => ox + COLX[g] * (tw + gap), y: (p) => oy + p * (th + gap) };
}
const EJEMPLOS = {
    ionico: [['NaCl', ['Na', 'Cl', null]], ['MgCl<sub>2</sub>', ['Cl', 'Mg', 'Cl']], ['Na<sub>2</sub>O', ['Na', 'O', 'Na']], ['CaO', ['Ca', 'O', null]], ['LiH', ['Li', 'H', null]]],
    covalente: [['H<sub>2</sub>', ['H', 'H', null]], ['Cl<sub>2</sub>', ['Cl', 'Cl', null]], ['HCl', ['H', 'Cl', null]], ['H<sub>2</sub>O', ['H', 'O', 'H']], ['SO<sub>2</sub>', ['O', 'S', 'O']]],
    metalico: ['Na', 'K', 'Mg', 'Ca', 'Al'].map(m => [m, m]),
};
const SOLIDOS_EJ = [['Diamante', 'diamond'], ['Grafito', 'graphite'], ['Sílice', 'silica'], ['Hielo seco', 'dryice']];

// ── Estado: átomos, modo, vista, pruebas ──────────────────────────────
function resetPruebas() {
    S.conducir = false; S.deformar = false; S.empujar = 0; S.hielo = 1;
    if (S.ion && S.ion.m) { S.ion.st = createShearState(S.ion.m); S.ion.abre = 0; S.ion.tRoto = 0; }
    if (S.solido) {
        covTemp = covInitialTemp(COVALENT_CRYSTALS[S.solido]);
        if (crystal3DScene && S.clave3D === 's' + S.solido) { initCovalentThermal(); setCovalentVoltage(false); }
    }
    $('sl-empujar').value = 0;
    if (S.solido) $('sl-calentar').value = covTToSlider(covTemp);
}
function ponerTodos(syms) {
    syms.forEach((s, i) => Q.atomos[i].poner(s));
    reiniciarEnlace();
    S.activo = Math.max(0, syms.findIndex(s => !s)); if (syms.every(s => s)) S.activo = 2;
    S.solido = null; S.anim = null; S.ion = null; S.vista = S.modo === 'metalico' ? 'capa' : 'atomos';
    resetPruebas();
    tras();
}
function cambiarModo(m, sinMemo) {
    if (!['ionico', 'covalente', 'metalico'].includes(m)) return;
    if (S.modo !== 'metalico') S.memo[S.modo] = Q.atomos.map(a => a.sym);
    S.modo = m;
    S.solido = null; S.sello = null;
    if (m === 'metalico') { S.vista = 'capa'; resetPruebas(); tras(); return; }
    ponerTodos(!sinMemo && S.memo[m] ? S.memo[m] : DEFECTO[m]);
}
function elegirElemento(sym) {
    if (!PERMITIDOS[S.modo].includes(sym)) return;
    if (S.modo === 'metalico') { S.metal = sym; S.met = null; resetPruebas(); tras(); return; }
    if (S.solido) { S.solido = null; ponerTodos(DEFECTO.covalente.map(() => null)); }
    const i = S.activo;
    ponerAtomo(i, sym);
    S.ion = null; S.anim = null; S.vista = 'atomos'; resetPruebas();
    // El siguiente hueco vacío pasa a ser el marcado
    for (let d = 1; d <= 2; d++) { const j = (i + d) % 3; if (Q.atomos[j].vacio) { S.activo = j; break; } }
    tras();
}
// Arrastrar un átomo a otro hueco: si está vacío, se mueve; si no, se intercambian.
// Cambia el orden de los átomos, así que los enlaces empiezan de cero
function moverAtomo(i, j) {
    if (i === j) return;
    const a = Q.atomos[i].sym, b = Q.atomos[j].sym;
    Q.atomos[i].poner(b); Q.atomos[j].poner(a);
    reiniciarEnlace();
    if (Q.atomos[S.activo] && !Q.atomos[S.activo].vacio) { const v = Q.atomos.findIndex(x => x.vacio); if (v >= 0) S.activo = v; }
    S.ion = null; S.anim = null; S.vista = 'atomos'; resetPruebas(); tras();
}
function quitarAtomo(i) {
    ponerAtomo(i, null); S.activo = i; S.ion = null; S.anim = null; S.vista = 'atomos'; resetPruebas(); tras();
}
function elegirSolido(id) {
    if (S.modo !== 'covalente') return;
    S.memo.covalente = Q.atomos.map(a => a.sym);
    S.solido = id; S.vista = 'celda'; S.clave3D = ''; S.sello = null;
    resetPruebas(); tras();
}
function cambiarVista(v) {
    if (!vistaPosible(v)) return;
    S.vista = v; tras();
}
function vistaPosible(v) {
    if (S.modo === 'metalico') return v === 'capa';
    if (S.modo === 'covalente') return S.solido ? v === 'celda' : v === 'atomos';
    return v === 'atomos' || Q.formado;
}
// Tras un cambio con los botones del círculo (con animación)
function accion(f) { instantanea(); const r = f(); tras(); return r; }
function tras() {
    // Si el enlace iónico se deshace, se vuelve a «Los átomos» y las pruebas se quitan
    if (S.modo === 'ionico' && !Q.formado && S.vista !== 'atomos') S.vista = 'atomos';
    if (S.modo === 'ionico' && !Q.formado && (S.conducir || S.empujar)) resetPruebas();
    if (Q.formado && !S.formadoAntes && S.modo !== 'metalico') alFormar();
    S.formadoAntes = Q.formado && S.modo !== 'metalico';
    actualizarUI();
}
function alFormar() {
    const ion = S.modo === 'ionico', f = formula(null, ion);
    if (ion) { prepararIonico(); RETOS.sello(f); if (f === 'NaCl') RETOS.hecho('sal'); if (activos().length === 3) RETOS.hecho('tres'); }
    else { RETOS.sello(f); if (f === 'SO₂' && Q.enlaces.some(e => e.dat)) RETOS.hecho('so2'); }
}
function lanzarSello(clave, t, sub) {
    if (S.sellados.has(clave)) return;
    S.sellados.add(clave);
    S.sello = { t, sub, t0: millis() };
}
function comprobarMomentos() {
    if (S.modo === 'ionico' && Q.formado && regimenCorte() === 'fracture') {
        lanzarSello('fragil-' + formula(null, true), i18n.t('¡FRÁGIL!'), i18n.t('la repulsión parte el cristal'));
        RETOS.hecho('romperSal');
    }
    if (S.modo === 'metalico') {
        if (S.deformar && S.met && S.met.def > 0.97) { lanzarSello('maleable-' + S.metal, i18n.t('¡MALEABLE!'), i18n.t('el enlace no se rompe')); RETOS.hecho('doblarMetal'); }
        if (S.conducir) lanzarSello('conduce-' + S.metal, i18n.t('¡CONDUCE!'), i18n.t('los electrones del mar se mueven'));
    }
    if (S.modo === 'covalente' && S.solido) {
        if (S.conducir && COVALENT_CRYSTALS[S.solido].conducts) { lanzarSello('conduce-grafito', i18n.t('¡CONDUCE!'), i18n.t('los electrones se mueven por las láminas')); RETOS.hecho('grafito'); }
        if (!S.conducir && covPhase() === 'gas') lanzarSello('sublima-' + S.solido, i18n.t('¡SUBLIMA!'), i18n.t('sin pasar por líquido'));
    }
}

// p5 recuerda el último color que puso; los dibujos del boceto pintan con el
// contexto 2D directamente, así que antes de dibujar con p5 se le obliga a ponerlo
function limpiarP5() {
    const r = p5.instance && p5.instance._renderer;
    if (r) { r._cachedFillStyle = undefined; r._cachedStrokeStyle = undefined; }
}
// ── Bucle ─────────────────────────────────────────────────────────────
function setup() {
    if (document.fonts) { document.fonts.load('600 16px Fredoka'); document.fonts.load('700 16px Fredoka'); }
    Q.atomos[0].poner('Na'); Q.atomos[1].poner('Cl'); Q.atomos[2].poner(null);
    calcularEscena();
    const cv = createCanvas(CV_W, CV_H);
    cv.parent('canvas-container');
    cv.elt.setAttribute('role', 'application');
    iniciarSelectorTema();
    iniciarEventos(cv.elt);
    // Pestaña oculta: el bucle se para y no se acumula trabajo
    document.addEventListener('visibilitychange', () => { if (document.hidden) noLoop(); else loop(); });
    fitCanvas();
    actualizarUI();
}
function pasos() {
    const G = LAY.G;
    if (S.giro && vista3D() && !crystal3DDrag) crystal3DYaw += 0.0045;     // giro automático de la celda
    if (S.modo === 'ionico' && Q.formado) { prepararIonico(); pasoIonico(); }
    if (S.modo === 'metalico') pasoMetal(G);
    if (S.modo === 'covalente' && S.solido) {
        asegurarEscena3D();
        updateCovalentThermal(); updateCovalentElectrons();
        if (S.solido === 'dryice' && covTemp > -78) S.hielo = Math.max(0, S.hielo - 0.0015 * (1 + (covTemp + 78) / 200));
    }
}
function draw() {
    actualizarTema(TEMA_PROPIO);
    vigilarRendimiento();
    clear();
    // Pausa, paso a paso y cámara lenta (js/escena-comun.js, apartado 10): cada paso es un fotograma
    for (let n = pasosDelFotograma(); n > 0; n--) { S.t += 1 / 60; pasos(); }
    S.fr = TIEMPO.pausa ? 0 : TIEMPO.fraccion;      // a cámara lenta, entre dos pasos se dibuja lo que va a pasar
    limpiarP5();
    dibujarFondo();
    dibujarSustancia();
    dibujarModelo();
    const e = estadoPanel();
    if (e.tag !== S.tag) { S.tag = e.tag; S.t0Tag = millis(); anunciar({ tag: e.tag, txt: e.msg }); }
    e.t0 = S.t0Tag;
    dibujarPanel(e);
    comprobarMomentos();
    if (S.sello && millis() - S.sello.t0 < 4500) selloEnlace(LAY.sello.x, LAY.sello.y, S.sello.t, S.sello.sub, S.sello.t0, ESC_MOVIL);
    actualizarBotonesVivos();
}
// ── Capas en caché ────────────────────────────────────────────────────
// Lo que no cambia de un fotograma a otro (tarjetas, tira de la tabla, cuerpo del panel)
// se pinta una vez en un lienzo auxiliar y después se copia con un solo drawImage.
// La clave incluye tema, densidad, tamaño de letra y las fuentes cargadas.
let FUENTES_GEN = 0;
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { FUENTES_GEN++; });
const CAPAS = {};
function capaCache(id, clave, x, y, w, h, pintar) {
    const d = pixelDensity(), cl = [clave, d, FUENTES_GEN, temaActual(), letraLegible(14), ESC_MOVIL, CV_W, CV_H].join('|');
    const c = CAPAS[id] || (CAPAS[id] = { cv: document.createElement('canvas'), k: '' });
    const W = Math.ceil(w * d), H = Math.ceil(h * d);
    if (c.k !== cl) {
        if (c.cv.width !== W || c.cv.height !== H) { c.cv.width = W; c.cv.height = H; }
        const g = c.cv.getContext('2d');
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
        g.setTransform(d, 0, 0, d, -x * d, -y * d);
        const antes = CTX_FUERA; CTX_FUERA = g;
        try { pintar(); } finally { CTX_FUERA = antes; }
        c.k = cl;
    }
    drawingContext.drawImage(c.cv, 0, 0, W, H, x, y, W / d, H / d);
}
function tarjetaCache(t, radio = 24) {
    if (THEME.fun) forma(R(t.x, t.y + 5, t.w, t.h, radio), { f: THEME.ink });
    forma(R(t.x + 1, t.y + 1, t.w - 2, t.h - 2, radio), { f: THEME.cardBg || THEME.panelBg, s: THEME.cardEdge || THEME.border, sw: 1.5 });
}
// Tarjetas y tira de la tabla (el modo cambia el rótulo de los ejemplos)
function dibujarFondo() {
    capaCache('fondo', S.modo, 0, 0, CV_W, CV_H, () => { LAY.tarjetas.forEach(t => tarjetaCache(t)); dibujarTira(); });
}
// Cuerpo del panel en caché (solo cambia con el contenido); la etiqueta, que salta, se dibuja aparte
function dibujarPanel(e) {
    const P = LAY.panel, { tag, col, t0, ...resto } = e;
    capaCache('panel', JSON.stringify(resto), P.x - 4, P.y - 4, P.w + 14, P.h + 14, () => panelEstado(P.x, P.y, P.w, P.h, e, ESC_MOVIL, 'cuerpo'));
    panelEstado(P.x, P.y, P.w, P.h, e, ESC_MOVIL, 'etiqueta');
}
function rotuloModelo() {
    const m = ESC_MOVIL;
    if (S.modo === 'metalico') return m ? i18n.t('Modelo de los átomos de un metal') : pulir(i18n.t('Modelo: así imaginamos los átomos del {m}', { m: nom(S.metal) }));
    if (vista3D()) return m ? i18n.t('Modelo: la celda del cristal') : S.solido ? i18n.t('Modelo: la celda ' + { diamond: 'del diamante', graphite: 'del grafito', silica: 'de la sílice', dryice: 'del hielo seco' }[S.solido]) : i18n.t('Modelo: la celda del cristal iónico');
    if (S.modo === 'ionico' && Q.formado && S.vista === 'capa') {
        const inf = infoIonica();
        return m ? i18n.t('Modelo de una capa de iones') : inf.f === 'NaCl' ? i18n.t('Modelo: así imaginamos los iones de la sal') : i18n.t('Modelo: así imaginamos una capa de iones');
    }
    const n = activos().length;
    if (S.modo === 'covalente' && Q.formado) return m ? i18n.t('Modelo de una molécula') : i18n.t('Modelo: así imaginamos una molécula');
    if (n === 2) return m ? i18n.t('Modelo de un par de átomos') : i18n.t('Modelo: así imaginamos un par de átomos');
    return m ? i18n.t('Modelo de unos pocos átomos') : i18n.t('Modelo: así imaginamos unos pocos átomos');
}
function dibujarModelo() {
    const G = LAY.G;
    // El marco (sombra del círculo, rayas y anillo) no cambia de un fotograma a otro: va en caché
    const zoom = puntoZoom(), z0 = zoom ? Math.floor(Math.min(zoom[0] - 14, G.cx - G.r - 12)) : Math.floor(G.cx - G.r - 12);
    const y0 = Math.floor(zoom ? Math.min(zoom[1] - 14, G.cy - G.r - 12) : G.cy - G.r - 12), x1 = Math.ceil(G.cx + G.r + 12), y1 = Math.ceil(G.cy + G.r + 12);
    capaCache('marcoF', JSON.stringify([G, zoom]), z0, y0, x1 - z0, y1 - y0, () => marcoFondo(G.cx, G.cy, G.r, zoom));
    recortar(circ(G.cx, G.cy, G.r), () => {
        if (S.modo === 'metalico') dibujarCapaMetal(G);
        else if (vista3D()) dibujarCelda(G);
        else if (S.modo === 'ionico' && Q.formado && S.vista === 'capa') dibujarCapaIonica(G);
        else dibujarAtomos(G);
    });
    const rot = rotuloModelo();
    let fs = ESC_MOVIL ? 14.5 : 15.5;
    while (fs > 11 && anchoT(rot, { fs, w: 600 }) + 36 > G.r * 1.85) fs -= 0.5;
    const enlazado = Q.formado && S.modo !== 'metalico', b0 = Math.floor(G.r + 24);
    capaCache('marcoB', JSON.stringify([G, rot, fs, enlazado]), Math.floor(G.cx) - b0, Math.floor(G.cy) - b0, 2 * b0 + 1, 2 * b0 + 1, () => marcoBorde(G.cx, G.cy, G.r, rot, fs, enlazado));
}
function dibujarTira() {
    const t = LAY.tabla, g = geoTabla(), m = ESC_MOVIL;
    papelTabla(t.x, t.y, t.w, t.h, m);
    escalera(g.x(13) - g.gap / 2, g.x(14) - g.gap / 2, g.y(1) - g.gap / 2, g.y(2) - g.gap / 2, g.y(3) - g.gap / 2);
    if (!m) {
        const e = LAY.ej;
        forma(R(e.x + 4, e.y + 5, e.w, e.h, 16), { f: tinta(), op: THEME.fun ? 0.55 : 0 });
        forma(R(e.x, e.y, e.w, e.h, 16), { f: THEME.pillBg, s: THEME.cardEdge || THEME.border, sw: 1.5 });
        T(e.x + 20, e.y + 30, { ionico: i18n.t('Ejemplos iónicos'), covalente: i18n.t('Ejemplos covalentes'), metalico: i18n.t('Metales de la tabla') }[S.modo], { fs: 15, w: 700, c: THEME.textDim });
    }
}

// ── Mandos HTML: tabla, ejemplos, botones de cada unión y ✕ ──────────
let GEN = 0;
function mando(id, clase, padre, tag = 'button') {
    let el = document.getElementById(id);
    if (!el) { el = document.createElement(tag); if (tag === 'button') el.type = 'button'; el.id = id; (padre || $('capa-mandos')).appendChild(el); }
    el.className = clase; el.dataset.gen = GEN; el.hidden = false;
    return el;
}
function poner(el, x, y, w, h) {
    colocarSobreLienzo(el, { x, y, w }, CV_W, CV_H);
    if (h != null) el.style.height = `calc(var(--u) * ${h})`;
}
function texto(el, html, aria) { if (el.innerHTML !== html) el.innerHTML = html; if (aria) el.setAttribute('aria-label', aria); else el.removeAttribute('aria-label'); }
function pintarMandos() {
    if (!LAY || typeof Q === 'undefined') return;
    GEN++;
    const m = ESC_MOVIL, g = geoTabla();
    // Casillas de la tabla periódica
    Object.keys(POS_PT).forEach(sym => {
        const [gr, p, x] = POS_PT[sym], el = mando('pt-' + sym, 'celda-pt');
        const ok = !x && PERMITIDOS[S.modo].includes(sym), d = ELEMENTOS[sym];
        el.classList.add(x || !d ? 'fantasma' : d.metal ? 'metal' : 'nometal');
        if (!ok) el.classList.add('apagada');
        el.disabled = !ok;
        poner(el, g.x(gr), g.y(p), g.tw, g.th);
        let ins = '';
        if (S.modo === 'metalico') { if (sym === S.metal) ins = '✓'; }
        else if (!S.solido) ins = [0, 1, 2].filter(i => Q.atomos[i].sym === sym).map(i => 'ABC'[i]).join('·');
        el.classList.toggle('elegida', !!ins);
        const n = d ? d.cfg[d.cfg.length - 1] : '';
        texto(el, `<span class="sim">${sym}</span>${!m && d ? `<span class="num">${n}</span>` : ''}${ins ? `<span class="insignia">${ins}</span>` : ''}`,
            d ? `${i18n.t(d.nombre)} (${sym}), ${d.metal ? i18n.t('metal') : i18n.t('no metal')}, ${n} e⁻ ${i18n.t('en la capa externa')}${ins ? ' · ' + (S.modo === 'metalico' ? i18n.t('elegido') : i18n.t('en el hueco {l}', { l: ins })) : ''}` : sym);
        if (!el.dataset.ev && d) { el.dataset.ev = 1; el.addEventListener('click', () => elegirElemento(sym)); }
    });
    // Ejemplos (y sólidos covalentes)
    const e = LAY.ej, fila1 = mando('ej-fila1', 'fila-ejemplos', null, 'div'), fila2 = mando('ej-fila2', 'fila-ejemplos', null, 'div');
    [fila1, fila2].forEach(f => f.setAttribute('role', 'group'));
    poner(fila1, m ? e.x : e.x + 20, m ? e.y : e.y + 42, m ? e.w : e.w - 40, 36);
    poner(fila2, m ? e.x : e.x + 20, m ? e.y + 44 : e.y + 84, m ? e.w : e.w - 40, 32);
    fila1.setAttribute('aria-label', i18n.t('Ejemplos'));
    fila2.hidden = S.modo !== 'covalente';
    fila2.setAttribute('aria-label', i18n.t('Sólidos'));
    EJEMPLOS[S.modo].forEach(([txt, v], i) => {
        const b = mando(`ej-${S.modo}-${i}`, 'boton-suelto ejemplo', fila1);
        texto(b, `<span>${txt}</span>`);
        const act = S.modo === 'metalico' ? S.metal === v : !S.solido && Q.atomos.map(a => a.sym).join() === v.join();
        b.classList.toggle('active', act); b.setAttribute('aria-pressed', String(act));
        if (!b.dataset.ev) { b.dataset.ev = 1; b.addEventListener('click', () => S.modo === 'metalico' ? elegirElemento(v) : ponerTodos(v)); }
    });
    if (S.modo === 'covalente') {
        if (!m) { const l = mando('ej-sol-txt', 'rotulo-solidos', fila2, 'span'); texto(l, i18n.t('Sólidos')); }
        SOLIDOS_EJ.forEach(([txt, id]) => {
            const b = mando('sol-' + id, 'boton-suelto ejemplo pequeño', fila2);
            texto(b, i18n.t(txt));
            b.classList.toggle('active', S.solido === id); b.setAttribute('aria-pressed', String(S.solido === id));
            if (!b.dataset.ev) { b.dataset.ev = 1; b.addEventListener('click', () => elegirSolido(id)); }
        });
    }
    // Botones de cada unión y ✕ de cada átomo (solo con «Los átomos»)
    if (S.modo !== 'metalico' && !S.solido && S.vista === 'atomos') pintarUniones();
    // Lo que no se ha tocado en esta pasada sobra
    document.querySelectorAll('#capa-mandos [data-gen]').forEach(el => { if (+el.dataset.gen !== GEN) el.hidden = true; });
}
function pintarUniones() {
    const G = LAY.G, k = G.k, m = ESC_MOVIL, L = layoutAtomos(G), cov = S.modo === 'covalente';
    L.it.forEach(o => {
        if (o.vacio) return;
        const b = mando('quitar-' + o.i, 'quitar');
        const s = 26, q = posQuitar(L, o);
        poner(b, q.x - s / 2, q.y - s / 2, s, s);
        texto(b, '✕', i18n.t('Quitar {s} del hueco {l}', { s: o.a.sym, l: 'ABC'[o.i] }));
        if (!b.dataset.ev) { b.dataset.ev = 1; b.addEventListener('click', () => quitarAtomo(+b.id.slice(-1))); }
    });
    const paresV = [0, 1].filter(j => !Q.atomos[j].vacio && !Q.atomos[j + 1].vacio);
    const yb = (desk, mov) => G.cy + (m ? mov : desk * k);
    paresV.forEach((j, n) => {
        const A = Q.atomos[j], B = Q.atomos[j + 1], uno = paresV.length === 1;
        if (!cov) {
            const w = uno || m ? 104 * (m ? 0.96 : 1) : 93, y = m ? (uno ? G.cy + 68 : G.cy + 52 + n * 44) : yb(uno ? 118 : 92, 0);
            const x0 = uno || m ? G.cx - w - 3 : (n === 0 ? G.cx - 198 : G.cx + 6);
            const sts = [estadoIonico(A), estadoIonico(B)];
            [[j, j + 1, `${A.sym} → ${B.sym}`], [j + 1, j, `${A.sym} ← ${B.sym}`]].forEach(([de, a, txt], q) => {
                const b = mando(`union-${j}-${q}`, 'boton-suelto union');
                poner(b, x0 + q * (w + 6), y, w, 36);
                texto(b, txt, i18n.t('Pasar un electrón de {a} a {b}', { a: Q.atomos[de].sym, b: Q.atomos[a].sym }));
                b.disabled = !puedeCeder(de, a);
                const D = Q.atomos[de], st = sts[de === j ? 0 : 1];
                b.classList.toggle('sugerido', !Q.formado && D.dat.metal && st.tipo === 'ceder' && !Q.atomos[a].dat.metal);
                b.dataset.de = de; b.dataset.a = a;
                if (!b.dataset.ev) { b.dataset.ev = 1; b.addEventListener('click', () => accion(() => ceder(+b.dataset.de, +b.dataset.a))); }
            });
        } else {
            let x0, y;
            if (m) { x0 = G.cx - 120; y = uno ? G.cy + 60 : G.cy + 44 + n * 44; }
            else { x0 = uno ? G.cx - 86 : (n === 0 ? G.cx - 182 : G.cx + 10); y = G.cy + 76; }
            const bc = mando(`comp-${j}`, 'boton-suelto union'), bd = mando(`dat-${j}`, 'boton-suelto union');
            poner(bc, x0, y, 96, 36); poner(bd, x0 + 102, y, 70, 36);
            texto(bc, i18n.t('Compartir'), i18n.t('Compartir un par entre {a} y {b}', { a: A.sym, b: B.sym }));
            texto(bd, i18n.t('Dativo'), i18n.t('Enlace dativo entre {a} y {b}', { a: A.sym, b: B.sym }));
            bc.disabled = !puedeCompartir(j, j + 1); bd.disabled = !puedeDativo(j, j + 1);
            bc.dataset.j = j; bd.dataset.j = j;
            if (!bc.dataset.ev) { bc.dataset.ev = 1; bc.addEventListener('click', () => accion(() => compartir(+bc.dataset.j, +bc.dataset.j + 1))); }
            if (!bd.dataset.ev) { bd.dataset.ev = 1; bd.addEventListener('click', () => accion(() => dativo(+bd.dataset.j, +bd.dataset.j + 1))); }
            if (puedeDeshacer(j, j + 1)) {
                const bu = mando(`desh-${j}`, 'boton-suelto union');
                if (m) { poner(bu, x0 + 178, y, 62, 36); texto(bu, '↩', i18n.t('Deshacer {a}–{b}', { a: A.sym, b: B.sym })); }
                else { poner(bu, uno ? G.cx - 75 : (n === 0 ? G.cx - 170 : G.cx + 20), G.cy + 120, 150, 36); texto(bu, i18n.t('↩ Deshacer {a}–{b}', { a: A.sym, b: B.sym })); }
                bu.dataset.j = j;
                if (!bu.dataset.ev) { bu.dataset.ev = 1; bu.addEventListener('click', () => accion(() => deshacer(+bu.dataset.j, +bu.dataset.j + 1))); }
            }
        }
    });
}
// Mientras se anima un cambio, los ✕ siguen a los átomos
function actualizarBotonesVivos() {
    if (!S.anim || millis() - S.anim.t0 > 560 || !S.lay) return;
    S.lay.it.forEach(o => { const b = $('quitar-' + o.i); if (b && !b.hidden && !o.vacio) { const q = posQuitar(S.lay, o); poner(b, q.x - 13, q.y - 13, 26, 26); } });
}

function marcar(sel, on) { document.querySelectorAll(sel).forEach(b => { const a = on(b); b.classList.toggle('active', a); b.setAttribute(b.getAttribute('role') === 'tab' ? 'aria-selected' : 'aria-checked', String(a)); }); }
function actualizarUI() {
    // El lienzo se alcanza con Tab solo si hay algo que hacer con el teclado
    const cvEl = document.querySelector('#canvas-container canvas');
    if (cvEl) {
        const t3 = vista3D(), ta = S.modo !== 'metalico' && !S.solido && S.vista === 'atomos';
        cvEl.setAttribute('tabindex', t3 || ta ? '0' : '-1');
        cvEl.setAttribute('aria-label', i18n.t('Escena de enlaces químicos: a la izquierda, la sustancia real; en el círculo, el modelo de sus átomos; a la derecha, lo que pasa. Los mandos están en los botones.')
            + (t3 ? ' ' + i18n.t('Flechas: girar el cristal. Intro: elegir una partícula.') : ta ? ' ' + i18n.t('A, B o C: elegir el hueco. Flechas izquierda y derecha: mover el átomo. Intro: marcar el hueco.') : ''));
    }
    marcar('[data-modo]', b => b.dataset.modo === S.modo);
    marcar('[data-vista]', b => b.dataset.vista === S.vista);
    document.querySelectorAll('[data-vista]').forEach(b => {
        const ok = vistaPosible(b.dataset.vista);
        b.disabled = !ok;
        b.title = ok ? '' : b.dataset.vista === 'atomos' ? (S.modo === 'metalico' ? i18n.t('En el metal, todos los átomos ceden sus electrones a un mar común') : i18n.t('Un sólido covalente no tiene una molécula suelta')) : b.dataset.vista === 'capa' && S.modo === 'covalente' ? i18n.t('Sin «Una capa» en el enlace covalente') : i18n.t('Forma primero el enlace');
    });
    const b0 = document.querySelector('[data-vista="atomos"]');
    b0.textContent = S.modo === 'covalente' ? i18n.t('La molécula') : i18n.t('Los átomos');
    // Pruebas de la sustancia
    const hay = S.modo === 'metalico' || (S.modo === 'ionico' && Q.formado) || (S.modo === 'covalente' && !!S.solido);
    const mp = $('mandos-prueba');
    mp.hidden = !hay;
    mp.dataset.modo = S.modo;
    $('btn-deformar').hidden = S.modo !== 'metalico';
    $('fila-empujar').hidden = S.modo !== 'ionico';
    $('fila-calentar').hidden = !(S.modo === 'covalente' && S.solido);
    const bc = $('btn-conducir');
    bc.innerHTML = S.conducir ? i18n.t('⚡ Quitar la pila') : i18n.t('⚡ Conducir');
    bc.classList.toggle('active', S.conducir); bc.setAttribute('aria-pressed', String(S.conducir));
    const bd = $('btn-deformar');
    bd.classList.toggle('active', S.deformar); bd.setAttribute('aria-pressed', String(S.deformar));
    const se = $('sl-empujar');
    $('val-empujar').textContent = `${S.empujar} %`;
    $('val-empujar').classList.toggle('rojo', S.empujar > 100);
    se.classList.toggle('rojo', S.empujar > 100);
    pintarRelleno(se);
    if (S.solido) {
        const C = COVALENT_CRYSTALS[S.solido], sl = $('sl-calentar');
        $('val-calentar').textContent = fmtT(Math.round(covTemp));
        const mc = $('marca-cambio');
        mc.textContent = i18n.t(C.transition.verb);
        mc.style.left = (covTToSlider(C.transition.T) / 10) + '%';
        pintarRelleno(sl);
    }
    const [t1, t2, t3] = frases();
    $('frase').innerHTML = `<strong><span class="solo-ancho">${t1}</span><span class="solo-movil">${t3}</span></strong><br><em>${t2}</em>`;
    $('frase').title = document.body.classList.contains('cabecera-una-fila') ? (t1 + ' ' + t2).replace(/<[^>]+>/g, '') : '';
    pintarMandos();
}

// ═════════ ENLACE PARA CLASE (js/escena-comun.js, apartado 11) ═════════
const CLAVE_CRISTAL = { diamond: 'diamante', graphite: 'grafito', silica: 'silice', dryice: 'hielo-seco' };
function parametrosClase(p) {
    if (S.modo !== 'ionico') p.set('modo', S.modo);
    if (S.modo === 'metalico') { if (S.metal !== 'Na') p.set('metal', S.metal.toLowerCase()); return; }
    if (S.solido) { p.set('cristal', CLAVE_CRISTAL[S.solido]); return; }
    ['a', 'b', 'c'].forEach((k, i) => {
        const s = Q.atomos[i].vacio ? null : Q.atomos[i].sym;
        if (s !== (DEFECTO[S.modo][i] || null)) p.set(k, s ? s.toLowerCase() : 'vacio');
    });
}
function notaClase(partes) {
    partes.push(i18n.t({ ionico: 'el enlace iónico', covalente: 'el enlace covalente', metalico: 'el enlace metálico' }[S.modo]));
    if (S.modo === 'metalico') partes.push(i18n.t('con {s}', { s: S.metal }));
    else if (S.solido) partes.push(i18n.t('con {s}', { s: i18n.t(SOLIDOS_EJ.find(x => x[1] === S.solido)[0]).toLowerCase() }));
    else partes.push(i18n.t('con {s}', { s: Q.atomos.filter(a => !a.vacio).map(a => a.sym).join(', ') }));
    if (Q.formado && S.modo !== 'metalico' && !S.solido) partes.push(i18n.t('(el enlace hay que formarlo otra vez)'));
}

// ── Eventos ───────────────────────────────────────────────────────────
function coordsLienzo(e) {
    const cv = document.querySelector('#canvas-container canvas'), r = cv.getBoundingClientRect();
    const t = e.touches && e.touches[0] ? e.touches[0] : (e.changedTouches && e.changedTouches[0]) || e;
    return { x: (t.clientX - r.left) / r.width * CV_W, y: (t.clientY - r.top) / r.height * CV_H };
}
// ── Cabecera en una sola fila en pantallas anchas ──
// La frase guía, la reproducción, el enlace y Reiniciar suben a la fila del título; así la escena
// gana la altura de una fila. Por debajo de ANCHO_UNA_FILA vuelven a su fila.
const ANCHO_UNA_FILA = 1400;   // cabecera en una fila desde 1400 px (Juanra, 2026-11-28)
function colocarCabecera() {
    const una = window.innerWidth >= ANCHO_UNA_FILA;
    const sup = document.querySelector('.barra-sup'), sus = document.querySelector('.barra-sus'), bot = document.querySelector('.botones-sup');
    if (($('frase').parentElement === sup) === una) return;
    document.body.classList.toggle('cabecera-una-fila', una);
    if (una) {
        sup.insertBefore($('frase'), bot);
        bot.insertBefore($('btn-reiniciar'), bot.firstChild);
        bot.insertBefore($('btn-enlace'), bot.firstChild);
        bot.insertBefore($('transporte'), bot.firstChild);
    } else {
        sus.appendChild($('frase')); sus.appendChild($('transporte')); sus.appendChild($('btn-enlace')); sus.appendChild($('btn-reiniciar'));
    }
}
// Encaje de la escena (sustituye al de arranque-comun.js): el sello va en la
// cabecera, así que debajo de la escena solo se deja un margen pequeño
function ajustarEscena(cv) {
    if (esApaisadoBajo()) { encajarEscena(cv, CV_W, CV_H, ESC_MOVIL); return; }   // móvil girado (vistas): el común
    const esc = $('escena'), main = esc.parentElement, cs = getComputedStyle(main);
    const w = main.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    let s = w / CV_W;
    if (!ESC_MOVIL) s = Math.min(s, (window.innerHeight - (esc.getBoundingClientRect().top + window.scrollY) - 14) / CV_H);
    s = Math.max(0.2, s);
    esc.style.width = Math.floor(CV_W * s) + 'px';
    esc.style.setProperty('--u', s + 'px');
    cv.style.width = '100%'; cv.style.height = 'auto';
}
function iniciarEventos(cv) {
    document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => cambiarModo(b.dataset.modo)));
    document.querySelectorAll('[data-vista]').forEach(b => b.addEventListener('click', () => cambiarVista(b.dataset.vista)));
    $('btn-reiniciar').addEventListener('click', () => {
        S.sello = null;
        if (S.modo === 'metalico') { S.met = null; resetPruebas(); tras(); }
        else { S.memo[S.modo] = null; ponerTodos(DEFECTO[S.modo]); }
    });
    $('btn-conducir').addEventListener('click', () => {
        const on = !S.conducir;
        if (S.modo === 'ionico') { S.empujar = 0; if (S.ion && S.ion.m) { S.ion.st = createShearState(S.ion.m); S.ion.abre = 0; } $('sl-empujar').value = 0; if (on && S.vista === 'atomos') S.vista = 'capa'; }
        if (S.modo === 'metalico') S.deformar = false;
        if (S.modo === 'covalente' && S.solido) { covTemp = covInitialTemp(COVALENT_CRYSTALS[S.solido]); $('sl-calentar').value = covTToSlider(covTemp); S.hielo = 1; if (crystal3DScene) { initCovalentThermal(); setCovalentVoltage(on); } }
        S.conducir = on; tras();
    });
    $('btn-deformar').addEventListener('click', () => { S.deformar = !S.deformar; if (S.deformar) S.conducir = false; tras(); });
    $('btn-recomponer').addEventListener('click', () => { resetPruebas(); S.sello = null; tras(); });
    $('sl-empujar').addEventListener('input', (e) => {
        S.empujar = +e.target.value; S.conducir = false;
        // Al empujar, el modelo pasa solo a «Una capa» (donde se ve qué pasa con los iones)
        if (Q.formado && S.vista !== 'capa' && S.empujar > 0) S.vista = 'capa';
        actualizarUI();
    });
    $('sl-calentar').addEventListener('input', (e) => {
        covTemp = Math.round(covSliderToT(+e.target.value));
        if (S.conducir) { S.conducir = false; setCovalentVoltage(false); }
        actualizarUI();
    });
    // Arrastrar un electrón (o girar la celda) en el círculo
    const pulsar = (e) => {
        const p = coordsLienzo(e);
        if (crystal3DMousePressed(p.x, p.y)) { if (e.cancelable) e.preventDefault(); return; }
        if (S.modo === 'metalico' || S.solido || S.vista !== 'atomos' || !S.lay) return;
        const el = electronEn(p);
        if (el && !(S.modo === 'covalente' && Q.formado)) { S.drag = { id: el.id, at: el.at, x: p.x, y: p.y }; if (e.cancelable) e.preventDefault(); return; }
        // Pulsar en un núcleo: se puede arrastrar el átomo a otro hueco
        const n = nucleoEn(p);
        if (n) { S.arrastreAt = { i: n.i, x: p.x, y: p.y, x0: p.x, y0: p.y }; if (e.cancelable) e.preventDefault(); return; }
        marcarHueco(p);
    };
    const marcarHueco = (p) => {
        const o = S.lay.it.find(o => Math.hypot(p.x - o.x, p.y - o.y) < o.R);
        if (o && (o.vacio || Q.atomos.every(a => !a.vacio))) { S.activo = o.i; actualizarUI(); }
    };
    const mover = (e) => {
        const p = coordsLienzo(e);
        if (S.drag) { S.drag.x = p.x; S.drag.y = p.y; if (e.cancelable) e.preventDefault(); return; }
        if (S.arrastreAt) { S.arrastreAt.x = p.x; S.arrastreAt.y = p.y; if (e.cancelable) e.preventDefault(); return; }
        if (crystal3DDrag) { crystal3DMouseDragged(p.x, p.y); if (e.cancelable) e.preventDefault(); return; }
        if (!e.touches) cv.style.cursor = (vista3D() && Math.hypot(p.x - LAY.G.cx, p.y - LAY.G.cy) < LAY.G.r) ? 'pointer' : (S.vista === 'atomos' && (electronEn(p) || nucleoEn(p))) ? 'pointer' : '';
    };
    const soltar = (e) => {
        if (S.drag) {
            const d = S.drag, p = coordsLienzo(e);
            S.drag = null;
            const ok = soltarElectron(d, p);
            if (!ok) instantanea();
            if (S.anim) S.anim.e[d.id] = { x: d.x, y: d.y };
            return;
        }
        if (S.arrastreAt) {
            const d = S.arrastreAt, p = { x: d.x, y: d.y };
            S.arrastreAt = null;
            // Sin moverse es un clic normal (marca el hueco)
            if (Math.hypot(d.x - d.x0, d.y - d.y0) < 8) { marcarHueco(p); return; }
            const j = huecoDestino(p, d.i);
            if (j !== null) moverAtomo(d.i, j);
            return;
        }
        if (crystal3DDrag) { const p = coordsLienzo(e); crystal3DMouseReleased(p.x, p.y); }
    };
    cv.addEventListener('mousedown', pulsar); window.addEventListener('mousemove', mover); window.addEventListener('mouseup', soltar);
    cv.addEventListener('touchstart', pulsar, { passive: false }); cv.addEventListener('touchmove', mover, { passive: false });
    cv.addEventListener('touchend', soltar); cv.addEventListener('touchcancel', () => { S.drag = null; S.arrastreAt = null; crystal3DDrag = null; });
    // Lo mismo con el teclado (el lienzo se enfoca con Tab). En «Los átomos»: A B C o ↑ ↓ eligen el hueco,
    // ← → mueven el átomo al hueco vecino e Intro lo marca; en «La celda»: flechas giran y Intro elige una partícula.
    cv.addEventListener('focus', () => { S.focoCv = true; if (S.selTec == null) S.selTec = Math.max(0, Q.atomos.findIndex(a => !a.vacio)); });
    cv.addEventListener('blur', () => { S.focoCv = false; });
    cv.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const nombre = (i) => 'ABC'[i];
        if (vista3D() && crystal3DScene) {
            const f = e.shiftKey ? 0.03 : 0.12, sc = crystal3DScene, n = sc.atoms.length;
            if (e.key === 'ArrowLeft') crystal3DYaw -= f;
            else if (e.key === 'ArrowRight') crystal3DYaw += f;
            else if (e.key === 'ArrowUp') crystal3DPitch = Math.max(-1.45, crystal3DPitch - f);
            else if (e.key === 'ArrowDown') crystal3DPitch = Math.min(1.45, crystal3DPitch + f);
            else if (e.key === 'Enter') {
                const i = crystal3DSelected + (e.shiftKey ? -1 : 1), j = i >= n ? -1 : i < -1 ? n - 1 : i;
                selectCrystal3DAtom(j);
                const veci = j < 0 ? 0 : sc.bonds.filter(b => !b.weak && (b.i === j || b.j === j)).length;
                anunciar({ tag: 'part-' + Date.now(), txt: j < 0 ? i18n.t('Ninguna partícula elegida') : i18n.t('Partícula {n} de {t} elegida, con {v} vecinas', { n: j + 1, t: n, v: veci }) });
            } else return;
            e.preventDefault(); return;
        }
        if (S.modo === 'metalico' || S.solido || S.vista !== 'atomos') return;
        const i = S.selTec == null ? 0 : S.selTec, dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key], letra = { a: 0, b: 1, c: 2, 1: 0, 2: 1, 3: 2 }[e.key.toLowerCase()];
        const dice = (k) => { const a = Q.atomos[k]; anunciar({ tag: 'hueco-' + Date.now(), txt: a.vacio ? i18n.t('Hueco {l} vacío', { l: nombre(k) }) : i18n.t('Hueco {l}: {s}', { l: nombre(k), s: a.sym }) }); };
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { S.selTec = (i + (e.key === 'ArrowDown' ? 1 : 2)) % 3; dice(S.selTec); }
        else if (letra !== undefined) { S.selTec = letra; dice(letra); }
        else if (dir) {
            const j = i + dir;
            if (Q.atomos[i].vacio) { anunciar({ tag: 'hueco-' + Date.now(), txt: i18n.t('Hueco {l} vacío: no hay átomo que mover', { l: nombre(i) }) }); }
            else if (j >= 0 && j <= 2) { const s = Q.atomos[i].sym; moverAtomo(i, j); S.selTec = j; anunciar({ tag: 'mov-' + Date.now(), txt: i18n.t('{s} pasa al hueco {l}', { s, l: nombre(j) }) }); }
        }
        else if (e.key === 'Enter') { const o = S.lay && S.lay.it[i]; if (o && (o.vacio || Q.atomos.every(a => !a.vacio))) { S.activo = i; actualizarUI(); dice(i); } }
        else return;
        e.preventDefault();
    });
    // ⚙: casillas del modelo
    $('chk-fuerzas').addEventListener('change', (e) => { S.verFuerzas = e.target.checked; });
    $('chk-electrones').addEventListener('change', (e) => { S.verElectrones = e.target.checked; });
    $('chk-giro').addEventListener('change', (e) => { S.giro = e.target.checked; });
    // Paneles, pantalla completa, tema recordado
    iniciarPopover('btn-ayuda', 'panel-ayuda');
    // Pantalla completa: solo si el navegador (o la web que la contiene) lo permite
    const bpc = $('btn-pantalla');
    if (!document.fullscreenEnabled) bpc.hidden = true;
    bpc.addEventListener('click', () => {
        try {
            if (!document.fullscreenElement) document.documentElement.requestFullscreen();
            else document.exitFullscreen();
        } catch (err) { /* nada */ }
    });
    // Pausa, paso a paso y cámara lenta (barra espaciadora, «.»): js/escena-comun.js
    iniciarTransporte({ hueco: '#transporte', calentar: 30 });
    colocarCabecera();
    window.addEventListener('resize', colocarCabecera);
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => fitCanvas()); document.querySelectorAll('.barra-sup, .barra-sus').forEach(n => ro.observe(n)); }
    document.addEventListener('fullscreenchange', () => {
        const fs = !!document.fullscreenElement, b = $('btn-pantalla');
        b.setAttribute('aria-pressed', String(fs));
        b.title = b.ariaLabel = fs ? i18n.t('Salir de pantalla completa') : i18n.t('Pantalla completa');
        setTimeout(fitCanvas, 100);
    });
    document.querySelectorAll('.theme-opt').forEach(b => b.addEventListener('click', () => { try { localStorage.setItem('sim-enlaces-tema', b.dataset.theme); } catch (e) { /* nada */ } }));
    const clave = { pizarra: 'dark', dia: 'light', marca: 'marca', contraste: 'contrast' }[temaActual()];
    document.querySelectorAll('.theme-opt').forEach(b => b.classList.toggle('active', b.dataset.theme === clave));
    // En los grupos de opciones, las flechas pasan a la opción vecina
    document.querySelectorAll('.carril[role="radiogroup"], .carril[role="tablist"]').forEach(grupo => {
        grupo.addEventListener('keydown', (e) => {
            const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
            if (!paso) return;
            const bs = [...grupo.querySelectorAll('.carril-btn:not([disabled])')], i = bs.indexOf(document.activeElement);
            if (i < 0) return;
            e.preventDefault(); const b = bs[(i + paso + bs.length) % bs.length]; b.focus(); b.click();
        });
    });
    // Dirección con ajustes (fichas del alumnado): los mismos parámetros que antes. Ver js/parametros.js
    const si = (v) => ['1', 'si', 'sí', 'true'].includes(v);
    const atomo = (i) => (v) => {
        if (S.modo === 'metalico') return;
        if (['vacio', 'vacío', 'ninguno', 'none', 'no'].includes(v)) { ponerAtomo(i, null); S.ion = null; tras(); return; }
        const sym = PERMITIDOS[S.modo].find(s => s.toLowerCase() === v);
        if (!sym) return;
        ponerAtomo(i, sym); S.ion = null; S.solido = null;
        S.activo = [0, 1, 2].find(j => Q.atomos[j].vacio) ?? 2;
        tras();
    };
    aplicarParametrosUrl({
        tema:    (v) => { const t = { simulaciencia: 'marca', marca: 'marca', claro: 'light', oscuro: 'dark', contraste: 'contrast' }[v]; const b = t && document.querySelector(`.theme-opt[data-theme="${t}"]`); if (b) b.click(); },
        modo:    (v) => { const m = { ionico: 'ionico', 'iónico': 'ionico', ionic: 'ionico', covalente: 'covalente', covalent: 'covalente', metalico: 'metalico', 'metálico': 'metalico', metallic: 'metalico' }[v]; if (m && m !== S.modo) cambiarModo(m, true); },
        a: atomo(0), b: atomo(1), c: atomo(2),
        metal:   (v) => { if (S.modo !== 'metalico') return; const sym = PERMITIDOS.metalico.find(s => s.toLowerCase() === v); if (sym) elegirElemento(sym); },
        cristal: (v) => { const id = { diamante: 'diamond', diamond: 'diamond', grafito: 'graphite', graphite: 'graphite', silice: 'silica', 'sílice': 'silica', silica: 'silica', 'hielo-seco': 'dryice', hieloseco: 'dryice', dryice: 'dryice' }[v]; if (id && S.modo === 'covalente') elegirSolido(id); },
        retos:   (v) => { if (si(v)) abrirRetos(); },
        ...TIEMPO.ui.urlParam,
    });
    // Enlace para clase: los mismos parámetros que lee aplicarParametrosUrl
    iniciarEnlaceClase({ ruta: 'enlaces-quimicos', parametros: parametrosClase, nota: notaClase });
    ayudaTeclado('panel-ayuda', [
        i18n.t('A B C o ↑ ↓: en «Los átomos», elegir el hueco; ← → mueven el átomo al hueco vecino; Intro marca el hueco'),
        i18n.t('Flechas: en «La celda», girar el cristal (Mayús: más fino); Intro elige una partícula y ver sus vecinas')]);
}

// ── Móvil girado (escena-comun v1.6) ─────────────────────────────
// Lo principal, entero y grande; lo demás, en pestañas (rectángulos en unidades del lienzo de escritorio)
window.LETRA_APAISADO = true;
window.VISTAS_APAISADO = [
    { nombre: 'Experimento', x: 0, y: 0, w: 890, h: 546 },
    { nombre: 'Explicación', x: 890, y: 14, w: 440, h: 512 },
    { nombre: 'Átomos', x: 0, y: 546, w: 866, h: 134 },
    { nombre: 'Ejemplos', x: 878, y: 546, w: 452, h: 134 },
];
