// ═══════════════════════════════════════════════════════════════════
//  DIBUJOS DE «ENLACES QUÍMICOS» (boceto v2 aprobado el 2026-11-28)
//  Coordenadas del boceto (lienzo de 1330 × 680). Una sola perspectiva:
//  todo de frente, a la altura de la mesa. Luz desde arriba a la
//  izquierda: brillos a la izquierda, sombras abajo a la derecha.
//  Primitivas en js/dibujo-comun.js (forma, R, E, P, T, pildora…).
// ═══════════════════════════════════════════════════════════════════
const INK = CF.ink;
const rad = (d) => d * Math.PI / 180;
// Círculo como Path2D directo (no como texto SVG): los círculos de los electrones cambian de sitio
// en cada fotograma y memorizarlos como trazados SVG solo llenaría la caché. Empieza por la
// izquierda y gira en sentido antihorario, igual que E(), para que las rayas se vean igual.
const circ = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, Math.PI, 3 * Math.PI, false); p.closePath(); return p; };

// Colores de los elementos (convenio CPK de los modelos de química)
const EL_COL = {
    H: ['#eef3f7', '#9fb0bf'], C: ['#6b7782', '#2f3840'], N: ['#7d97ff', '#3c55b8'], O: ['#ff6f61', '#b8362c'],
    F: ['#a8e07a', '#5f9a35'], Li: ['#c69cff', '#7a4fc0'], Na: ['#b48cff', '#6c45c2'], Mg: ['#8fe0a0', '#3f9a55'],
    Al: ['#c5cdd6', '#7d8996'], S: ['#ffd84a', '#b7911a'], Cl: ['#6fd36a', '#2f8a2c'], K: ['#d39cff', '#8a4fc0'],
    Ca: ['#9fe3c9', '#4c9a7e'], Si: ['#f0c8a0', '#a8794a'],
};
Object.assign(CF, {
    elec: '#5cc8ff', ok: '#7fe3b7', rojo: '#ff6b6b', metalT: '#ffd2bf', nometT: '#c4ecd9', sello: '#a5281b', selloF: '#fff6d6',
});
Object.assign(GR, {
    mesa:   ['l', [0, 0, 0, 1], [[0, '#2a5a82'], [1, '#143651']]],
    costra: ['l', [0, 0, 1, 1], [[0, '#b9c1c9'], [0.55, '#8f99a3'], [1, '#626d78']]],
    espejo: ['l', [0, 0, 1, 1], [[0, '#ffffff'], [0.35, '#e4ecf4'], [0.55, '#a9bccd'], [0.75, '#eef4f9'], [1, '#b8c6d3']]],
    hoja:   ['l', [0, 0, 0, 1], [[0, '#f4f7fa'], [0.5, '#c3ccd5'], [1, '#8794a1']]],
    mango:  ['l', [0, 0, 0, 1], [[0, '#b9783d'], [0.5, '#8a5226'], [1, '#5e3517']]],
    corcho: ['l', [0, 0, 1, 0], [[0, '#8a5a2b'], [0.45, '#d39a5c'], [1, '#7a4c22']]],
    salF:   ['l', [0, 0, 1, 1], [[0, '#ffffff'], [0.6, '#eef3f7'], [1, '#cfdce7']]],
    salG:   ['l', [0, 0, 1, 1], [[0, '#e8ecef'], [0.6, '#c9d0d6'], [1, '#a3adb6']]],
    salA:   ['l', [0, 0, 1, 1], [[0, '#fffbe8'], [0.6, '#f3ecc9'], [1, '#ddd1a0']]],
    acero:  ['l', [0, 0, 0, 1], [[0, '#cfd8e0'], [0.45, '#8b98a5'], [1, '#55616d']]],
    alu:    ['l', [0, 0, 0, 1], [[0, '#f4f7fa'], [0.35, '#c9d1d9'], [0.6, '#9aa6b2'], [1, '#6c7884']]],
    agua:   ['l', [0, 0, 0, 1], [[0, 'rgba(143,211,255,.45)'], [1, 'rgba(63,158,224,.6)']]],
    aguaR:  ['l', [0, 0, 0, 1], [[0, 'rgba(232,90,70,.55)'], [1, 'rgba(160,30,25,.75)']]],
    pila:   ['l', [0, 0, 0, 1], [[0, '#5a6470'], [0.4, '#2b323a'], [1, '#14181d']]],
    pilaB:  ['l', [0, 0, 0, 1], [[0, '#ffb35a'], [0.45, '#e07a1f'], [1, '#8a4612']]],
    luz:    ['r', [0.5, 0.5, 0.5], [[0, 'rgba(255,246,200,.95)'], [0.35, 'rgba(255,216,74,.55)'], [1, 'rgba(255,216,74,0)']]],
    bulbo:  ['r', [0.4, 0.35, 0.75], [[0, '#fffbe6'], [0.6, '#ffe99a'], [1, '#e9b94a']]],
    pE:     ['r', [0.35, 0.3, 0.8], [[0, '#e3f6ff'], [0.6, '#5cc8ff'], [1, '#1f7fb8']]],
    mina:   ['l', [0, 0, 0, 1], [[0, '#8d949b'], [0.3, '#4a5058'], [0.7, '#2c3137'], [1, '#1b1f23']]],
    hielo:  ['l', [0, 0, 1, 1], [[0, '#ffffff'], [0.5, '#eef4f8'], [1, '#c9d6e0']]],
    diam:   ['l', [0, 0, 1, 1], [[0, '#ffffff'], [0.4, '#dff4ff'], [0.7, '#9fd8f5'], [1, '#e9f8ff']]],
    cuarzo: ['l', [0, 0, 1, 0], [[0, 'rgba(255,255,255,.85)'], [0.5, 'rgba(225,236,245,.7)'], [1, 'rgba(180,200,215,.8)']]],
    azufre: ['l', [0, 0, 0, 1], [[0, '#fff3a0'], [0.6, '#f5d63a'], [1, '#c9a612']]],
    cinta:  ['l', [0, 0, 0, 1], [[0, '#eef2f5'], [0.5, '#a9b3bc'], [1, '#6f7a85']]],
    calcio: ['l', [0, 0, 1, 1], [[0, '#f1f3f0'], [0.55, '#c8cdc4'], [1, '#8e958a']]],
    placaC: ['l', [0, 0, 0, 1], [[0, '#f4f7f9'], [1, '#c9d4dd']]],
});
// Gases: [relleno de arriba, relleno de abajo] y si se ve
const GASES = {
    cloro:  ['rgba(241,247,166,.78)', 'rgba(212,232,94,.9)', true],
    fluor:  ['rgba(250,248,205,.7)', 'rgba(236,232,150,.85)', true],
    ocl2:   ['rgba(246,214,140,.75)', 'rgba(214,160,70,.88)', true],
    ozono:  ['rgba(205,225,255,.6)', 'rgba(150,185,245,.75)', true],
    velo:   ['rgba(255,255,255,.10)', 'rgba(255,255,255,.22)', false],
};

const sombra = (cx, y, rx) => forma(E(cx, y, rx, 6), { f: INK, op: 0.45 });
function vidrio(d) {
    forma(d, { s: INK, sw: 6.5, lj: 'round', lc: 'round' });
    forma(d, { s: '#d6efff', sw: 2.4, lj: 'round', lc: 'round', op: 0.8 });
}
const brillo = (x, y, h, w = 8) => forma(R(x, y, w, h, w / 2), { f: '#fff', op: 0.3 });
function grad(d, g, bb, o = {}) { forma(d, Object.assign({ f: 'g:' + g, bb }, o)); }
function chispaB(x, y, r, col = CF.cam) {
    let p = '';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8, rr = i % 2 ? r * 0.42 : r; p += `${i ? 'L' : 'M'}${x + Math.cos(a) * rr} ${y + Math.sin(a) * rr}`; }
    forma(p + 'Z', { f: col, s: INK, sw: 1.8, lj: 'round' });
}

// ═════════ LA MESA ═════════
function mesa(x0, x1, y) {
    forma(R(x0 + 4, y + 5, x1 - x0, 24, 10), { f: INK, op: 0.55 });
    grad(R(x0, y, x1 - x0, 24, 10), 'mesa', [x0, y, x1 - x0, 24], { s: INK, sw: 3 });
    linea(`M${x0 + 12} ${y + 5} H${x1 - 12}`, '#6fa6d1', 2.4, 0.55, 'round');
}

// ═════════ ELEMENTOS POR SEPARADO ═════════
// Metal alcalino (Li, Na, K): trozo en una placa de cerámica con el cuchillo que lo corta.
// Se reconoce por la costra gris mate y la cara del corte plateada y brillante.
function alcalino(x, y) {
    sombra(x + 4, y + 2, 96);
    forma(R(x - 92, y - 16, 184, 16, 6), { f: '#eef3f7', s: INK, sw: 3 });
    linea(`M${x - 82} ${y - 12} H${x + 82}`, '#fff', 2, 0.9);
    linea(`M${x - 84} ${y - 3} H${x + 84}`, '#b7c6d3', 2);
    const b = y - 16;
    const bloque = `M${x - 74} ${b} L${x - 76} ${b - 38} Q${x - 74} ${b - 56} ${x - 56} ${b - 60} L${x - 14} ${b - 64} Q${x + 2} ${b - 64} ${x + 4} ${b - 52} L${x + 4} ${b} Z`;
    grad(bloque, 'costra', [x - 76, b - 64, 80, 64], { s: INK, sw: 3.2, lj: 'round' });
    [[-58, -40, 8], [-40, -20, 6], [-62, -14, 5], [-26, -46, 5], [-14, -26, 7], [-48, -52, 4]].forEach(([dx, dy, r]) => forma(E(x + dx, b + dy, r, r * 0.6), { f: '#6f7a85', op: 0.5 }));
    forma(`M${x - 66} ${b - 44} Q${x - 62} ${b - 54} ${x - 48} ${b - 56} L${x - 22} ${b - 59}`, { s: '#dfe5ea', sw: 3, lc: 'round', op: 0.55 });
    forma(`M${x + 4} ${b - 52} Q${x + 2} ${b - 64} ${x - 14} ${b - 64} L${x - 6} ${b - 60} Q${x + 10} ${b - 58} ${x + 12} ${b - 48} L${x + 12} ${b} L${x + 4} ${b} Z`, { f: '#9aa5b0', s: INK, sw: 2.4, lj: 'round' });
    // rodaja ya cortada, con su cara plateada hacia arriba
    grad(`M${x + 28} ${b} L${x + 34} ${b - 16} H${x + 84} L${x + 88} ${b} Z`, 'costra', [x + 28, b - 16, 60, 16], { s: INK, sw: 3, lj: 'round' });
    grad(`M${x + 36} ${b - 15} H${x + 82} L${x + 80} ${b - 6} H${x + 38} Z`, 'espejo', [x + 36, b - 15, 46, 9], { s: INK, sw: 1.6 });
    linea(`M${x + 44} ${b - 12} H${x + 64}`, '#fff', 2.4, 1, 'round');
    // cara del bloque que mira a la rodaja: espejo con reflejo
    grad(`M${x + 4} ${b - 52} L${x + 20} ${b - 46} L${x + 20} ${b} L${x + 4} ${b} Z`, 'espejo', [x + 4, b - 52, 16, 52], { s: INK, sw: 2.6, lj: 'round' });
    linea(`M${x + 11} ${b - 42} V${b - 8}`, '#fff', 3, 0.95, 'round');
    chispaB(x + 24, b - 58, 6, '#ffffff');
    // cuchillo
    const ctx = cx2(); ctx.save(); ctx.translate(x + 10, b - 66); ctx.rotate(rad(-30)); ctx.translate(-(x + 10), -(b - 66));
    grad(`M${x + 6} ${b - 70} H${x + 70} V${b - 58} H${x + 20} Q${x + 8} ${b - 58} ${x + 6} ${b - 70} Z`, 'hoja', [x + 6, b - 70, 64, 12], { s: INK, sw: 2.6, lj: 'round' });
    linea(`M${x + 20} ${b - 66} H${x + 64}`, '#fff', 2, 0.85, 'round');
    grad(R(x + 70, b - 74, 58, 20, 8), 'mango', [x + 70, b - 74, 58, 20], { s: INK, sw: 2.6 });
    [86, 112].forEach(dx => forma(circ(x + dx, b - 64, 2.4), { f: '#f2d3a6', s: INK, sw: 1.1 }));
    ctx.restore();
}
// Gas en un matraz Erlenmeyer tapado (tipo: cloro, fluor, ocl2, ozono o velo si es incoloro)
function matraz(x, y, tipo = 'cloro', k = 1) {
    const h = 176 * k, cw = 17 * k, top = y - h, cu = top + 52 * k, bw = 70 * k;
    sombra(x + 4, y + 2, bw + 6);
    const Pm = `M${x - cw} ${top} V${cu} L${x - bw + 6 * k} ${y - 16 * k} Q${x - bw} ${y} ${x - bw + 18 * k} ${y} H${x + bw - 18 * k} Q${x + bw} ${y} ${x + bw - 6 * k} ${y - 16 * k} L${x + cw} ${cu} V${top}`;
    const g = GASES[tipo] || GASES.velo;
    GR._gas = ['l', [0, 0, 0, 1], [[0, g[0]], [1, g[1]]]];
    grad(Pm + 'Z', '_gas', [x - bw, top, 2 * bw, h]);
    linea(`M${x - bw + 16 * k} ${y - 14 * k} L${x - cw + 2} ${cu + 6}`, '#fff', 9 * k, 0.22, 'round');
    linea(`M${x - bw + 30 * k} ${y - 8 * k} L${x - bw + 40 * k} ${y - 26 * k}`, '#fff', 3.5, 0.3, 'round');
    vidrio(Pm);
    forma(R(x - cw - 6, top - 6, 2 * cw + 12, 10, 5), { f: '#d6efff', s: INK, sw: 3 });
    grad(`M${x - 14 * k} ${top - 30 * k} H${x + 14 * k} L${x + 12 * k} ${top + 8 * k} H${x - 12 * k} Z`, 'corcho', [x - 14 * k, top - 30 * k, 28 * k, 38 * k], { s: INK, sw: 3, lj: 'round' });
    linea(`M${x - 8 * k} ${top - 24 * k} V${top + 2 * k}`, '#f2c48f', 2.4, 0.7, 'round');
}
// Magnesio: cinta enrollada sobre la placa
function cintaMg(x, y) {
    sombra(x + 4, y + 2, 80);
    forma(R(x - 80, y - 14, 160, 14, 6), { f: '#eef3f7', s: INK, sw: 3 });
    linea(`M${x - 70} ${y - 10} H${x + 70}`, '#fff', 2, 0.9);
    const b = y - 14;
    for (let i = 3; i >= 0; i--) {
        const cx = x - 30 + i * 22, r = 30 - i * 2;
        forma(`M${cx - 6} ${b} C${cx - 30} ${b - 10} ${cx - 26} ${b - 2 * r} ${cx} ${b - 2 * r} C${cx + 26} ${b - 2 * r} ${cx + 28} ${b - 10} ${cx + 6} ${b}`, { s: INK, sw: 9, lc: 'round' });
        forma(`M${cx - 6} ${b} C${cx - 30} ${b - 10} ${cx - 26} ${b - 2 * r} ${cx} ${b - 2 * r} C${cx + 26} ${b - 2 * r} ${cx + 28} ${b - 10} ${cx + 6} ${b}`, { s: '#b7c0c8', sw: 5, lc: 'round' });
        forma(`M${cx - 18} ${b - 14} C${cx - 20} ${b - 2 * r + 6} ${cx - 8} ${b - 2 * r + 2} ${cx} ${b - 2 * r + 2}`, { s: '#ffffff', sw: 1.8, lc: 'round', op: 0.8 });
    }
    forma(`M${x + 44} ${b} L${x + 78} ${b - 2}`, { s: INK, sw: 9, lc: 'round' });
    forma(`M${x + 44} ${b} L${x + 78} ${b - 2}`, { s: '#b7c0c8', sw: 5, lc: 'round' });
}
// Calcio: gránulos plateados con una capa blanquecina
function granulos(x, y) {
    sombra(x + 4, y + 2, 84);
    forma(R(x - 84, y - 14, 168, 14, 6), { f: '#eef3f7', s: INK, sw: 3 });
    linea(`M${x - 74} ${y - 10} H${x + 74}`, '#fff', 2, 0.9);
    semilla = 41;
    const b = y - 14;
    const gs = [];
    for (let i = 0; i < 13; i++) { const t = rnd() * 2 - 1; gs.push([x + t * 58, b - 8 - (1 - t * t) * 26 * rnd() - (i > 8 ? 18 : 0), 9 + rnd() * 6]); }
    gs.sort((a, c) => a[1] - c[1]).forEach(([gx, gy, r]) => {
        const d = `M${gx - r} ${gy} Q${gx - r} ${gy - r * 0.9} ${gx - r * 0.2} ${gy - r} Q${gx + r * 0.9} ${gy - r} ${gx + r} ${gy - r * 0.1} Q${gx + r} ${gy + r * 0.8} ${gx} ${gy + r * 0.8} Q${gx - r} ${gy + r * 0.8} ${gx - r} ${gy} Z`;
        grad(d, 'calcio', [gx - r, gy - r, 2 * r, 1.8 * r], { s: INK, sw: 2.2, lj: 'round' });
        linea(`M${gx - r * 0.55} ${gy - r * 0.35} Q${gx - r * 0.3} ${gy - r * 0.7} ${gx + r * 0.1} ${gy - r * 0.72}`, '#fff', 1.8, 0.85, 'round');
    });
}
// Azufre: montón de polvo amarillo en un vidrio de reloj
function azufre(x, y) {
    sombra(x + 4, y + 2, 84);
    forma(`M${x - 84} ${y - 10} Q${x} ${y + 6} ${x + 84} ${y - 10} L${x + 80} ${y - 14} Q${x} ${y} ${x - 80} ${y - 14} Z`, { f: 'rgba(214,239,255,.55)', s: INK, sw: 2.6, lj: 'round' });
    const m = `M${x - 66} ${y - 12} Q${x - 40} ${y - 58} ${x} ${y - 62} Q${x + 40} ${y - 58} ${x + 66} ${y - 12} Q${x} ${y - 4} ${x - 66} ${y - 12} Z`;
    grad(m, 'azufre', [x - 66, y - 62, 132, 56], { s: INK, sw: 2.8, lj: 'round' });
    semilla = 9;
    for (let i = 0; i < 40; i++) { const t = rnd() * 2 - 1, hh = (1 - t * t) * 44, xx = x + t * 56, yy = y - 14 - rnd() * hh; forma(circ(xx, yy, 1.2 + rnd() * 1.6), { f: rnd() < 0.5 ? '#fff7c2' : '#c9a612', op: 0.8 }); }
    linea(`M${x - 44} ${y - 34} Q${x - 26} ${y - 54} ${x - 4} ${y - 56}`, '#fffbe0', 3, 0.8, 'round');
}
// Carbono (grafito): trozo negro con brillo metálico
function grafitoTrozo(x, y) {
    sombra(x + 4, y + 2, 70);
    const b = y - 2;
    const d = `M${x - 62} ${b} L${x - 58} ${b - 34} L${x - 30} ${b - 52} L${x + 18} ${b - 48} L${x + 54} ${b - 28} L${x + 62} ${b} Z`;
    grad(d, 'mina', [x - 62, b - 52, 124, 52], { s: INK, sw: 3, lj: 'round' });
    [[-40, -36, 36], [-24, -24, 50], [-46, -14, 30]].forEach(([dx, dy, w]) => linea(`M${x + dx} ${b + dy} l${w} ${-w * 0.12}`, '#aab2ba', 1.6, 0.6, 'round'));
    linea(`M${x - 50} ${b - 30} L${x - 28} ${b - 46} L${x + 10} ${b - 43}`, '#c9d0d6', 3, 0.7, 'round');
}

// ═════════ COMPUESTOS ═════════
// Cara de un cristal: translúcido, con planos de exfoliación finos (g: salF, salG o salA)
function caraCristal(x, y, w, h, g = 'salF') {
    grad(R(x, y, w, h, 6), g, [x, y, w, h], { s: INK, sw: 3.2 });
    forma(R(x + 3, y + h * 0.62, w - 6, h * 0.38 - 3, 4), { f: '#b8cad8', op: 0.35 });
    semilla = Math.round(x * 7 + y);
    for (let k = 0; k < 3; k++) { const yy = y + 8 + rnd() * (h - 16), x0 = x + 10 + rnd() * w * 0.3, x1 = x0 + w * (0.25 + rnd() * 0.35); linea(`M${x0} ${yy} H${Math.min(x1, x + w - 10)}`, '#a9bfd0', 1.3, 0.8); }
    for (let k = 0; k < 2; k++) { const xx = x + 14 + rnd() * (w - 28), y0 = y + 8 + rnd() * h * 0.3; linea(`M${xx} ${y0} V${Math.min(y0 + h * 0.45, y + h - 8)}`, '#a9bfd0', 1.3, 0.7); }
    forma(`M${x + 9} ${y + h - 10} V${y + 9} H${x + w * 0.42}`, { s: '#fff', sw: 3.4, lc: 'round' });
}
function grano(x, y, s, g = 'salF') {
    grad(R(x, y - s, s, s, 2), g, [x, y - s, s, s], { s: INK, sw: 2 });
    forma(`M${x + 2.5} ${y - 3} V${y - s + 3} H${x + s * 0.6}`, { s: '#fff', sw: 1.4, op: 0.9 });
}
function monton(x, y, base = '#e9f0f6', borde = '#9db2c4') {
    forma(`M${x - 44} ${y} Q${x - 20} ${y - 34} ${x} ${y - 36} Q${x + 22} ${y - 34} ${x + 44} ${y} Z`, { f: base, s: INK, sw: 2.6, lj: 'round' });
    semilla = 5;
    const ctx = cx2();
    for (let i = 0; i < 26; i++) {
        const t = rnd() * 2 - 1, hh = (1 - t * t) * 30, xx = x + t * 38, yy = y - 2 - rnd() * hh, sz = 4 + rnd() * 3, a = rnd() * 30 - 15;
        ctx.save(); ctx.translate(xx, yy); ctx.rotate(rad(a));
        forma(R(-sz / 2, -sz / 2, sz, sz, 1), { f: '#fff', s: borde, sw: 1 });
        ctx.restore();
    }
}
// Cristal iónico (sal y compañía) con el bloque de arriba que se desliza o se parte.
// o = { g, dx (desliza, en px), roto (0..1), fuerza (0..1.5), monton: { txt, base } }
function cristalIonico(x, y, o = {}) {
    // El cristal está entero (sin línea de corte) hasta que se parte
    const g = o.g || 'salF', roto = o.roto || 0, dx = roto ? (o.dx || 0) : 0;
    sombra(x - 4, y + 2, 104);
    if (!roto) caraCristal(x - 92, y - 128, 130, 128, g);
    else {
        caraCristal(x - 92, y - 74, 130, 74, g);
        const ctx = cx2(); ctx.save();
        const lift = roto * 4, ang = -3 * roto, sx = dx + roto * 34;
        ctx.translate(x, y - 110); ctx.rotate(rad(ang)); ctx.translate(-x, -(y - 110));
        caraCristal(x - 92 + sx, y - 128 - lift, 130, 52, g);
        ctx.restore();
        linea(`M${x - 90} ${y - 76} L${x + 38} ${y - 76}`, INK, 2, 0.7);
        if (roto > 0.5) { chispaB(x + 84, y - 92, 7); chispaB(x + 92, y - 70, 4.5); }
    }
    grano(x + 48, y - 2, 12, g); grano(x + 64, y - 2, 8, g); grano(x - 112, y - 2, 9, g);
    if (o.monton) { monton(x + 110, y, o.monton.base, o.monton.borde); if (o.monton.txt) T(x + 110, y - 46, o.monton.txt, { fs: 13.5, a: 'middle', c: THEME.textDim, sys: true }); }
    if (o.fuerza > 0 && roto < 0.5) {
        const fy = y - 106, fx1 = x - 98 + dx, fx0 = fx1 - 30 - 42 * Math.min(1.5, o.fuerza), col = o.fuerza > 1 ? CF.rojo : CF.cam;
        [[INK, 11], [col, 6]].forEach(([c, w]) => {
            forma(`M${fx0} ${fy} H${fx1}`, { s: c, sw: w, lc: 'round' });
            forma(`M${fx1 - 14} ${fy - 16} L${fx1 + 8} ${fy} L${fx1 - 14} ${fy + 16}`, { s: c, sw: w, lc: 'round', lj: 'round' });
        });
        T((fx0 + fx1) / 2, fy - 24, i18n.t('fuerza'), { fs: 14, w: 700, a: 'middle', c: col, sys: true });
    }
}
// Vaso de vidrio como el de Cambios de estado (líquido incoloro o rojo)
function vaso(x, y, g = 'agua') {
    const w = 150, h = 170, l = x - w / 2, r = x + w / 2, top = y - h, ly = top + 56;
    sombra(x + 4, y + 2, w / 2 + 8);
    grad(`M${l + 4} ${ly} Q${x - 30} ${ly - 6} ${x} ${ly} T${r - 4} ${ly} V${y - 18} Q${r - 4} ${y - 4} ${r - 18} ${y - 4} H${l + 18} Q${l + 4} ${y - 4} ${l + 4} ${y - 18} Z`, g, [l, ly, w, y - ly]);
    forma(`M${l + 6} ${ly} Q${x - 30} ${ly - 6} ${x} ${ly} T${r - 6} ${ly}`, { s: '#e6f7ff', sw: 3, lc: 'round' });
    brillo(l + 14, top + 18, h - 46); brillo(l + 28, top + 24, 40, 4);
    vidrio(`M${l} ${top} V${y - 20} Q${l} ${y} ${l + 20} ${y} H${r - 20} Q${r} ${y} ${r} ${y - 20} V${top}`);
    linea(`M${l + 10} ${y - 8} H${r - 10}`, '#d6efff', 3, 0.55, 'round');
}

// ═════════ SÓLIDOS COVALENTES ═════════
// Diamante tallado (brillante), de frente, con destellos en la piedra
function diamante(x, y, k = 1, sinDestellos) {
    const w = 70 * k, hT = 26 * k, hB = 62 * k, yb = y - 4, yc = yb - hB;
    sombra(x + 3, y + 2, 40 * k);
    const cont = `M${x - w} ${yc} L${x - w * 0.55} ${yc - hT} H${x + w * 0.55} L${x + w} ${yc} L${x} ${yb} Z`;
    grad(cont, 'diam', [x - w, yc - hT, 2 * w, hT + hB], { s: INK, sw: 3, lj: 'round' });
    const f = (d, c, op) => forma(d, { f: c, op });
    f(`M${x - w * 0.55} ${yc - hT} L${x - w * 0.25} ${yc} L${x - w} ${yc} Z`, '#ffffff', 0.55);
    f(`M${x + w * 0.55} ${yc - hT} L${x + w * 0.25} ${yc} L${x + w} ${yc} Z`, '#7fbfe0', 0.45);
    f(`M${x - w * 0.25} ${yc} L${x} ${yb} L${x - w} ${yc} Z`, '#ffffff', 0.35);
    f(`M${x + w * 0.25} ${yc} L${x} ${yb} L${x + w} ${yc} Z`, '#6fb0d4', 0.4);
    forma(`M${x - w} ${yc} H${x + w} M${x - w * 0.55} ${yc - hT} L${x - w * 0.25} ${yc} L${x} ${yb} L${x + w * 0.25} ${yc} L${x + w * 0.55} ${yc - hT} M${x - w * 0.25} ${yc} L${x} ${yc - hT} L${x + w * 0.25} ${yc}`, { s: INK, sw: 1.6, op: 0.55, lj: 'round' });
    forma(cont, { s: INK, sw: 3, lj: 'round' });
    if (!sinDestellos) { chispaB(x - w * 0.5, yc - hT - 8, 8, '#ffffff'); chispaB(x + w * 0.78, yc - 12, 5.5, '#ffffff'); chispaB(x + w * 0.2, yc + hB * 0.45, 4.5, '#ffffff'); }
}
// Mina de lápiz (grafito): barra gris oscuro con brillo de grafito
function minaGrafito(x, y, L = 180) {
    sombra(x + 4, y + 2, L / 2 + 6);
    const yb = y - 4, h = 22;
    grad(R(x - L / 2, yb - h, L, h, 5), 'mina', [x - L / 2, yb - h, L, h], { s: INK, sw: 3 });
    linea(`M${x - L / 2 + 10} ${yb - h + 6} H${x + L / 2 - 12}`, '#c9d0d6', 2.6, 0.75, 'round');
    linea(`M${x - L / 2 + 30} ${yb - 7} H${x - L / 2 + 110}`, '#9aa3ab', 1.4, 0.5, 'round');
}
// Sílice: un cristal de cuarzo (prisma con punta) y un montón de arena
function cuarzo(x, y, k = 1) {
    sombra(x + 4, y + 2, 92);
    // arena
    forma(`M${x + 6} ${y} Q${x + 40} ${y - 30} ${x + 66} ${y - 32} Q${x + 92} ${y - 30} ${x + 120} ${y} Z`, { f: '#e8d9b5', s: INK, sw: 2.6, lj: 'round' });
    semilla = 17;
    for (let i = 0; i < 46; i++) { const t = rnd() * 2 - 1, hh = (1 - t * t) * 26, xx = x + 63 + t * 52, yy = y - 2 - rnd() * hh; forma(circ(xx, yy, 1 + rnd() * 1.6), { f: rnd() < 0.5 ? '#c9b48a' : '#fff8e6', op: 0.9 }); }
    // cristal de cuarzo
    const cx = x - 40, w = 34 * k, h = 110 * k, yb = y - 2;
    const d = `M${cx - w} ${yb} V${yb - h} L${cx - w * 0.35} ${yb - h - 40 * k} H${cx + w * 0.35} L${cx + w} ${yb - h} V${yb} Z`;
    grad(d, 'cuarzo', [cx - w, yb - h - 40 * k, 2 * w, h + 40 * k], { s: INK, sw: 3, lj: 'round' });
    forma(`M${cx - w * 0.35} ${yb} V${yb - h} M${cx + w * 0.35} ${yb} V${yb - h} M${cx - w} ${yb - h} L${cx - w * 0.35} ${yb - h} L${cx} ${yb - h - 40 * k} L${cx + w * 0.35} ${yb - h} L${cx + w} ${yb - h}`, { s: INK, sw: 1.5, op: 0.45, lj: 'round' });
    forma(`M${cx - w} ${yb - h} L${cx - w * 0.35} ${yb - h - 40 * k} L${cx - w * 0.35} ${yb - h} Z`, { f: '#fff', op: 0.4 });
    linea(`M${cx - w + 8} ${yb - 10} V${yb - h + 6}`, '#fff', 3.4, 0.8, 'round');
    [[-0.6, 0.3], [-0.2, 0.55], [0.5, 0.2]].forEach(([a, b]) => linea(`M${cx + w * a} ${yb - h * b} l${w * 0.3} ${-6}`, '#a9bfd0', 1.2, 0.7));
}
// Hielo seco: bloque blanco escarchado, sin niebla. f (0..1): lo que queda del bloque
function hieloSeco(x, y, f = 1) {
    if (f <= 0.01) return;
    const w = 150 * Math.sqrt(f), h = 96 * Math.sqrt(f), l = x - w / 2, top = y - h;
    sombra(x + 4, y + 2, w / 2 + 6);
    grad(R(l, top, w, h, 8), 'hielo', [l, top, w, h], { s: INK, sw: 3.2 });
    semilla = 77;
    for (let i = 0; i < 34; i++) forma(circ(l + 8 + rnd() * (w - 16), top + 8 + rnd() * (h - 16), 1 + rnd() * 1.8), { f: '#c9d6e0', op: 0.8 });
    forma(R(l + 3, top + h * 0.66, w - 6, h * 0.34 - 3, 5), { f: '#b8cad8', op: 0.3 });
    forma(`M${l + 9} ${top + h - 12} V${top + 9} H${l + w * 0.45}`, { s: '#fff', sw: 3.4, lc: 'round' });
}

// ═════════ CIRCUITO DE PRUEBA ═════════
// Pila → portalámparas → barra → pila: en serie, un solo camino. Sin pila, los cables quedan sueltos.
function cable(d, col) { forma(d, { s: INK, sw: 8, lc: 'round', lj: 'round' }); forma(d, { s: col, sw: 4.2, lc: 'round', lj: 'round' }); }
function pinza(x, y, col) {
    forma(`M${x - 14} ${y - 30} H${x + 14} L${x + 11} ${y - 4} H${x - 11} Z`, { f: col, s: INK, sw: 2.8, lj: 'round' });
    forma(`M${x - 11} ${y - 4} L${x - 7} ${y + 5} L${x - 3} ${y - 2} L${x + 1} ${y + 5} L${x + 5} ${y - 2} L${x + 9} ${y + 5} L${x + 11} ${y - 4}`, { f: '#c9d1d9', s: INK, sw: 2.2, lj: 'round' });
    linea(`M${x - 8} ${y - 26} V${y - 10}`, '#fff', 2.4, 0.45, 'round');
}
// muestra: 'metal' | 'sal' | 'mina' | 'diamante' | 'cuarzo' | 'hielo'; o = { pila, luz, g, tinte }
function circuito(ox, oy, muestra, o = {}) {
    const by = oy + 236, bx0 = ox + 40, bx1 = ox + 350;
    const px0 = ox + 44, px1 = ox + 176, py = oy + 62;
    const lx = ox + 290, ly = oy + 120;
    // dónde muerden las pinzas
    const zona = { metal: [bx0 + 16, bx1 - 16, by], mina: [bx0 + 46, bx1 - 46, by + 2], sal: [ox + 132, ox + 268, by - 18], diamante: [ox + 150, ox + 250, by - 26], cuarzo: [ox + 150, ox + 250, by - 50], hielo: [ox + 140, ox + 260, by - 40] }[muestra];
    const [pzI, pzD, pzY] = zona;
    if (o.pila) {
        cable(`M${px0} ${py} C${px0 - 36} ${py} ${pzI - 38} ${pzY - 80} ${pzI} ${pzY - 34}`, '#2c3138');
        cable(`M${px1 + 10} ${py} C${px1 + 70} ${py} ${lx - 70} ${ly + 14} ${lx - 26} ${ly + 14}`, '#e5484d');
    } else {
        cable(`M${px0 + 10} ${py + 30} C${px0 - 30} ${py + 40} ${pzI - 38} ${pzY - 80} ${pzI} ${pzY - 34}`, '#2c3138');
        cable(`M${px1 - 6} ${py + 26} C${px1 + 50} ${py + 30} ${lx - 70} ${ly + 14} ${lx - 26} ${ly + 14}`, '#e5484d');
        forma(circ(px0 + 10, py + 30, 5), { f: '#d4dbe2', s: INK, sw: 2 });
        forma(circ(px1 - 6, py + 26, 5), { f: '#d4dbe2', s: INK, sw: 2 });
    }
    cable(`M${lx + 26} ${ly + 14} C${lx + 62} ${ly + 14} ${pzD + 10} ${pzY - 80} ${pzD} ${pzY - 34}`, '#e5484d');
    if (o.pila) {
        forma(R(px0 + 3, py - 18, px1 - px0, 40, 12), { f: INK, op: 0.5 });
        grad(R(px0, py - 20, px1 - px0, 40, 12), 'pila', [px0, py - 20, px1 - px0, 40], { s: INK, sw: 3 });
        grad(R(px1 - 40, py - 20, 40, 40, 12), 'pilaB', [px1 - 40, py - 20, 40, 40], { s: INK, sw: 3 });
        grad(`M${px1 - 40} ${py - 20} h16 v40 h-16 Z`, 'pilaB', [px1 - 40, py - 20, 40, 40]);
        linea(`M${px1 - 40} ${py - 18} V${py + 18}`, INK, 2);
        forma(R(px1, py - 8, 10, 16, 3), { f: '#d4dbe2', s: INK, sw: 2.6 });
        linea(`M${px0 + 12} ${py - 12} H${px1 - 50}`, '#fff', 3, 0.3, 'round');
        T(px0 + 20, py + 7, '−', { fs: 22, w: 700, a: 'middle', c: '#fff' });
        T(px1 - 20, py + 7, '+', { fs: 20, w: 700, a: 'middle', c: INK });
    }
    // bombilla en su portalámparas de dos bornes
    if (o.luz) grad(circ(lx, ly - 42, 66), 'luz', [lx - 66, ly - 108, 132, 132]);
    const bul = `M${lx - 15} ${ly - 12} C${lx - 34} ${ly - 30} ${lx - 34} ${ly - 74} ${lx} ${ly - 80} C${lx + 34} ${ly - 74} ${lx + 34} ${ly - 30} ${lx + 15} ${ly - 12} Z`;
    if (o.luz) grad(bul, 'bulbo', [lx - 34, ly - 80, 68, 68], { s: INK, sw: 3.2, lj: 'round' });
    else forma(bul, { f: '#2a4a63', s: INK, sw: 3.2, lj: 'round' });
    forma(`M${lx - 6} ${ly - 12} L${lx - 8} ${ly - 40} Q${lx - 4} ${ly - 50} ${lx} ${ly - 40} Q${lx + 4} ${ly - 50} ${lx + 8} ${ly - 40} L${lx + 6} ${ly - 12}`, { s: o.luz ? '#b8641e' : '#7f97ab', sw: 2 });
    forma(`M${lx - 20} ${ly - 50} Q${lx - 20} ${ly - 70} ${lx - 6} ${ly - 74}`, { s: '#fff', sw: 3.4, lc: 'round', op: 0.75 });
    grad(R(lx - 15, ly - 14, 30, 16, 3), 'acero', [lx - 15, ly - 14, 30, 16], { s: INK, sw: 2.6 });
    linea(`M${lx - 15} ${ly - 8} h30 M${lx - 15} ${ly - 3} h30`, INK, 1.2);
    forma(R(lx - 32, ly + 2, 64, 24, 7), { f: '#2f3a46', s: INK, sw: 3 });
    linea(`M${lx - 26} ${ly + 7} H${lx + 26}`, '#5d6c7b', 2, 1, 'round');
    [lx - 24, lx + 24].forEach(bx => forma(circ(bx, ly + 14, 5), { f: '#d9b25a', s: INK, sw: 2 }));
    // la muestra
    const mx = ox + 200, my = by + 26;
    if (muestra === 'metal') {
        GR._barra = ['l', [0, 0, 0, 1], o.tinte || GR.alu[2]];
        grad(R(bx0, by, bx1 - bx0, 26, 6), '_barra', [bx0, by, bx1 - bx0, 26], { s: INK, sw: 3.2 });
        linea(`M${bx0 + 10} ${by + 7} H${bx1 - 14}`, '#fff', 3, 0.85, 'round');
        linea(`M${bx0 + 30} ${by + 17} H${bx0 + 140}`, '#fff', 1.6, 0.35, 'round');
    } else if (muestra === 'mina') minaGrafito(mx, my, 250);
    else if (muestra === 'sal') caraCristal(mx - 70, by - 18, 140, 44, o.g || 'salF');
    else if (muestra === 'diamante') diamante(mx, my, 0.75, true);
    else if (muestra === 'cuarzo') { const ctx = cx2(); ctx.save(); ctx.translate(mx, my); ctx.rotate(rad(-90)); ctx.translate(-mx, -my); ctx.restore(); grad(R(mx - 70, by - 50, 140, 76, 10), 'cuarzo', [mx - 70, by - 50, 140, 76], { s: INK, sw: 3 }); linea(`M${mx - 60} ${by - 40} H${mx + 40}`, '#fff', 3, 0.8, 'round'); }
    else if (muestra === 'hielo') hieloSeco(mx, my, 0.55);
    pinza(pzI, pzY, '#3a4048'); pinza(pzD, pzY, '#e5484d');
}

// Termómetro pequeño de pared, de frente, con la lectura en una insignia
function termometro(x, y, frac, txt, caliente) {
    forma(R(x - 7, y - 120, 14, 120, 7), { f: '#eef6fc', s: INK, sw: 2.6 });
    const h = 8 + frac * 100;
    forma(R(x - 3, y - 8 - h, 6, h + 4, 3), { f: caliente ? '#ff5a4a' : '#5cc8ff' });
    forma(circ(x, y + 4, 11), { f: caliente ? '#ff5a4a' : '#5cc8ff', s: INK, sw: 2.6 });
    linea(`M${x - 3} ${y - 112} V${y - 20}`, '#fff', 2, 0.7, 'round');
    const w = anchoT(txt, { fs: 15, w: 700 }) + 22;
    pildora(x + 16, y - 136, w, 28, THEME.accent || CF.cyan, INK, 2);
    T(x + 16 + w / 2, y - 117, txt, { fs: 15, w: 700, a: 'middle', c: INK });
}

// ═════════ EL MODELO ═════════
function marcoFondo(cx, cy, r, zoom) {
    if (zoom) {
        const [zx, zy] = zoom, k = r * 0.42;
        forma(`M${zx} ${zy - 10} L${cx - r * 0.9} ${cy - k} L${cx - r * 0.9} ${cy + k} L${zx} ${zy + 10} Z`, { f: THEME.accent, op: 0.055 });
        forma(`M${zx} ${zy - 10} L${cx - r * 0.9} ${cy - k} M${zx} ${zy + 10} L${cx - r * 0.9} ${cy + k}`, { s: THEME.accent, sw: 1.3, op: 0.35, dash: [4, 5] });
        forma(circ(zx, zy, 11), { s: THEME.accent, sw: 2.2, dash: [3, 3] });
    }
    forma(circ(cx + 4, cy + 5, r + 5), { f: tinta(), op: 0.55 });
    forma(circ(cx, cy, r), { f: THEME.modelBg });
}
// enlazado: con el enlace formado, el círculo se rodea de un anillo verde
function marcoBorde(cx, cy, r, rotulo, fs, enlazado) {
    forma(circ(cx, cy, r), { s: tinta(), sw: 9 });
    if (enlazado) {
        const verde = THEME.liquid;
        forma(circ(cx, cy, r + 9), { s: verde, sw: 10, op: 0.22 });
        forma(circ(cx, cy, r + 9), { s: verde, sw: 4.5 });
    } else forma(circ(cx, cy, r + 7), { s: THEME.accent, sw: 2, dash: [7, 6], op: 0.8 });
    if (rotulo) {
        const w = anchoT(rotulo, { fs, w: 600 }) + 36;
        pildora(cx - w / 2, cy + r - 16, w, 32, THEME.pillBg, THEME.accent, 2);
        T(cx, cy + r + 5.5, rotulo, { fs, w: 600, a: 'middle', c: THEME.text });
    }
}
// ── Sprites ──────────────────────────────────────────────────────────
// Los átomos, iones y electrones se repiten decenas de veces por fotograma y no cambian de
// aspecto, solo de sitio: cada uno se pinta una vez en un lienzo pequeño y después se copia.
// pintar(0, 0) dibuja el objeto centrado en el origen; rad es la mitad del lado (con margen).
const SPRITES = new Map();
let spritesMarca = '';
function dibujarSprite(clave, rad, x, y, pintar, op = 1) {
    const d = pixelDensity(), marca = [d, FUENTES_GEN, temaActual(), letraLegible(14)].join('|');
    if (marca !== spritesMarca) { SPRITES.clear(); spritesMarca = marca; }
    let sp = SPRITES.get(clave);
    if (!sp) {
        if (SPRITES.size > 400) SPRITES.clear();
        const cv = document.createElement('canvas'), N = Math.ceil(2 * rad * d), g = cv.getContext('2d');
        cv.width = cv.height = N;
        g.setTransform(d, 0, 0, d, N / 2, N / 2);
        const antes = CTX_FUERA; CTX_FUERA = g;
        try { pintar(0, 0); } finally { CTX_FUERA = antes; }
        sp = { cv, lado: N / d };
        SPRITES.set(clave, sp);
    }
    const ctx = cx2(), a0 = ctx.globalAlpha;
    if (op !== 1) ctx.globalAlpha = a0 * op;
    ctx.drawImage(sp.cv, x - sp.lado / 2, y - sp.lado / 2, sp.lado, sp.lado);
    ctx.globalAlpha = a0;
}
const q1 = (v) => Math.round(v * 10) / 10;       // posiciones y radios en décimas: la clave de los sprites
function electron(x, y, r = 6, anillo, op = 1) {
    r = q1(r);
    dibujarSprite('e|' + r + '|' + (anillo ? 1 : 0), r + 9, x, y, (cx, cy) => electronDib(cx, cy, r, anillo), op);
}
function electronDib(x, y, r, anillo) {
    forma(circ(x, y, r + 3), { f: CF.elec, op: 0.18 });
    grad(circ(x, y, r), 'pE', [x - r, y - r, 2 * r, 2 * r], { s: INK, sw: 1.5 });
    if (anillo) forma(circ(x, y, r + 6), { s: CF.cam, sw: 2, dash: [3, 3] });
}
// Núcleo con el símbolo (y la carga del ion como superíndice)
function nucleoAtomo(cx, cy, k, rn, q, fs) {
    rn = q1(rn); fs = q1(fs);
    dibujarSprite(`n|${k}|${rn}|${q}|${fs}`, rn + 9, cx, cy, (x, y) => nucleoDib(x, y, k, rn, q, fs));
}
function nucleoDib(cx, cy, k, rn, q, fs) {
    const [c, d] = EL_COL[k] || ['#ccd', '#889'];
    forma(circ(cx + 1.5, cy + 2.5, rn), { f: INK, op: 0.5 });
    GR._n = ['r', [0.36, 0.3, 0.8], [[0, 'rgba(255,255,255,.85)'], [0.28, c], [1, d]]];
    grad(circ(cx, cy, rn), '_n', [cx - rn, cy - rn, 2 * rn, 2 * rn], { s: INK, sw: 2.4 });
    const qs = q ? (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '−') : '';
    const w0 = anchoT(k, { fs, w: 700 }), w1 = qs ? anchoT(qs, { fs: fs * 0.66, w: 700 }) : 0;
    const x0 = cx - (w0 + w1) / 2;
    T(x0, cy + fs * 0.35, k, { fs, w: 700, c: INK });
    if (qs) T(x0 + w0 + 0.5, cy - fs * 0.15, qs, { fs: fs * 0.66, w: 700, c: INK });
}
function capaOrbita(cx, cy, R, externa, op = 1) {
    forma(circ(cx, cy, R), { s: externa ? '#7fb4dc' : '#41607a', sw: externa ? 1.8 : 1.2, dash: externa ? [5, 5] : [3, 4], op: (externa ? 0.9 : 0.75) * op });
}
function hueco(cx, cy, r, act, rotulo) {
    forma(circ(cx, cy, r), { f: act ? THEME.pillBg : null, s: act ? THEME.accent : '#41607a', sw: 2.2, dash: [6, 6] });
    T(cx, cy + 8, '+', { fs: 26, w: 600, a: 'middle', c: act ? THEME.accent : '#5d7d97' });
    if (rotulo) T(cx, cy + r + 23, rotulo, { fs: 14.5, c: THEME.textDim, a: 'middle', sys: true });
}
// Pastilla de la capa externa bajo cada átomo: «8 e⁻ ✓» en verde, «7 e⁻» en gris, en rojo si se pasa
function pastilla(cx, y, txt, est, rot) {
    const w = anchoT(txt, { fs: 14.5, w: 700 }) + 26;
    const [f, s, c] = est === 'ok' ? ['#14432f', CF.ok, CF.ok] : est === 'mal' ? ['#4a1d22', CF.rojo, '#ffb4b4'] : [THEME.pillBg, THEME.border, THEME.text];
    pildora(cx - w / 2, y, w, 26, f, s, 1.8);
    T(cx, y + 18, txt, { fs: 14.5, w: 700, a: 'middle', c: THEME.fun || est ? c : THEME.text });
    if (rot) T(cx, y + 44, rot, { fs: 14, a: 'middle', c: THEME.textDim, sys: true });
}
// Ion de la red (capa iónica): esfera con su carga
function ionRed(x, y, r, sym, q) {
    r = q1(r);
    dibujarSprite(`i|${sym}|${r}|${q}`, r + 9, x, y, (cx, cy) => ionRedDib(cx, cy, r, sym, q));
}
function ionRedDib(x, y, r, sym, q) {
    const [c, d] = EL_COL[sym] || ['#ccd', '#889'];
    forma(circ(x + 1.5, y + 2, r), { f: INK, op: 0.5 });
    GR._n = ['r', [0.36, 0.3, 0.8], [[0, 'rgba(255,255,255,.85)'], [0.28, c], [1, d]]];
    grad(circ(x, y, r), '_n', [x - r, y - r, 2 * r, 2 * r], { s: INK, sw: 2 });
    const qs = (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '−');
    T(x, y + (q > 0 ? 4.5 : 5.5), qs, { fs: Math.min(17, r * 0.9 + 3), w: 700, a: 'middle', c: INK });
}
// Catión del metal (con su símbolo y carga)
function cationMetal(x, y, sym, q, r = 21) {
    r = q1(r);
    dibujarSprite(`m|${sym}|${r}|${q}`, r + 9, x, y, (cx, cy) => cationMetalDib(cx, cy, sym, q, r));
}
function cationMetalDib(x, y, sym, q, r) {
    const [c, d] = EL_COL[sym] || EL_COL.Al;
    forma(circ(x + 1.5, y + 2.5, r), { f: INK, op: 0.5 });
    GR._n = ['r', [0.36, 0.3, 0.8], [[0, 'rgba(255,255,255,.85)'], [0.28, c], [1, d]]];
    grad(circ(x, y, r), '_n', [x - r, y - r, 2 * r, 2 * r], { s: INK, sw: 2.2 });
    const w0 = anchoT(sym, { fs: 14, w: 700 }), qs = (q > 1 ? q : '') + '+', w1 = anchoT(qs, { fs: 9.5, w: 700 });
    T(x - (w0 + w1) / 2, y + 5.5, sym, { fs: 14, w: 700, c: INK });
    T(x - (w0 + w1) / 2 + w0 + 0.5, y - 1, qs, { fs: 9.5, w: 700, c: INK });
}

// ═════════ PANEL DE ESTADO ═════════
// e = { tag, col, t0, msg, formula, iones, tipo, filas: [[a, b, ok]], nota: [] }
// parte: 'cuerpo' (todo menos la etiqueta, que da un salto y se dibuja aparte) o 'etiqueta'
function panelEstado(x, y, w, h, e, m, parte) {
    const ink = tinta();
    const px = x + (m ? 20 : 24), iw = w - (m ? 40 : 48);
    if (parte === 'etiqueta') return etiquetaPanel(x, y, e, px);
    forma(R(x + 4, y + 5, w, h, 20), { f: ink, op: THEME.fun ? 0.55 : 0 });
    forma(R(x, y, w, h, 20), { f: THEME.pillBg, s: THEME.cardEdge || THEME.border, sw: 1.5 });
    const fs = m ? 16.5 : 17.5, lh = fs + 7.5;
    const lineas = partirTexto(e.msg, iw, { fs });
    lineas.slice(0, 5).forEach((l, i) => T(px, y + 90 + i * lh, l, { fs, c: THEME.text }));
    let dy = y + 90 + (Math.max(4, Math.min(5, lineas.length)) - 1) * lh + 24;
    linea(`M${px} ${dy} H${px + iw}`, THEME.border, 1.5);
    textoFormula(px, dy + 48, e.formula, { fs: 40, w: 700, c: THEME.text });
    if (e.iones) textoFormula(px + iw, dy + 46, e.iones, { fs: 18, w: 600, a: 'end', c: THEME.textDim });
    T(px, dy + 76, e.tipo || '', { fs: 15.5, c: THEME.textDim, sys: true });
    let ry = dy + 104;
    (e.filas || []).forEach(([a, b, ok]) => {
        // Si no caben en una línea, el valor baja a la siguiente
        if (anchoT(a, { fs: 16.5, w: 600 }) + anchoT(b, { fs: 16.5, w: 700 }) + 14 > iw) { textoFormula(px, ry, a, { fs: 16.5, w: 600, c: THEME.text }); ry += 23; }
        else textoFormula(px, ry, a, { fs: 16.5, w: 600, c: THEME.text });
        textoFormula(px + iw, ry, b, { fs: 16.5, w: 700, a: 'end', c: ok === true ? (THEME.fun ? CF.ok : THEME.liquid) : ok === 'mal' ? (THEME.fun ? '#ffb4b4' : THEME.heat) : ok === false ? THEME.text : THEME.textDim });
        ry += 29;
    });
    if (e.nota && e.nota.length) {
        linea(`M${px} ${ry - 8} H${px + iw}`, THEME.border, 1, 0.6);
        partirTexto(e.nota.join(' '), iw, { fs: 15, sys: true }).slice(0, Math.max(1, Math.floor((y + h - ry - 10) / 21))).forEach((l, i) => T(px, ry + 17 + i * 21, l, { fs: 15, c: THEME.textDim, sys: true }));
    }
    if (parte !== 'cuerpo') etiquetaPanel(x, y, e, px);
}
function etiquetaPanel(x, y, e, px) {
    const ink = tinta(), tw = anchoT(e.tag, { fs: 16.5, w: 700 }) + 40, s = salto(e.t0 || 0);
    const ctx = cx2(); ctx.save(); ctx.translate(px + tw / 2, y + 39); ctx.scale(s, s);
    pildora(-tw / 2, -17, tw, 34, e.col, ink, 2.5);
    T(0, 6, e.tag, { fs: 16.5, w: 700, a: 'middle', c: CF.ink });
    ctx.restore();
}
function partirTexto(txt, w, o) {
    const pal = pegarUnidades(String(txt || '')).split(' '), out = []; let cur = '';
    pal.forEach(p => { const t = cur ? cur + ' ' + p : p; if (anchoT(t, o) > w && cur) { out.push(cur); cur = p; } else cur = t; });
    if (cur) out.push(cur);
    return out;
}
// Fórmula con subíndices y superíndices Unicode dibujados de verdad (₂ → 2 abajo, ²⁺ → arriba)
const SUBS = '₀₁₂₃₄₅₆₇₈₉', SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function textoFormula(x, y, s, o) {
    s = String(s || '');
    if (!/[₀-₉⁰-⁹⁺⁻]/.test(s)) { T(x, y, s, o); return; }
    const trozos = []; let cur = '', modo = 0;
    for (const ch of s) {
        const m = SUBS.includes(ch) ? 1 : (SUPS.includes(ch) || ch === '⁺' || ch === '⁻') ? 2 : 0;
        const c = m === 1 ? String(SUBS.indexOf(ch)) : m === 2 ? (ch === '⁺' ? '+' : ch === '⁻' ? '−' : String(SUPS.indexOf(ch))) : ch;
        if (m !== modo && cur) { trozos.push([cur, modo]); cur = ''; }
        modo = m; cur += c;
    }
    if (cur) trozos.push([cur, modo]);
    const fs = o.fs || 16, fp = Object.assign({}, o, { fs: fs * 0.68 });
    const ancho = trozos.reduce((a, [t, m]) => a + anchoT(t, m ? fp : o), 0);
    let xx = o.a === 'end' ? x - ancho : o.a === 'middle' ? x - ancho / 2 : x;
    trozos.forEach(([t, m]) => {
        const oo = Object.assign({}, m ? fp : o, { a: 'start' });
        T(xx, m === 1 ? y + fs * 0.2 : m === 2 ? y - fs * 0.38 : y, t, oo);
        xx += anchoT(t, oo);
    });
}

// ═════════ SELLO DEL MOMENTO CLAVE (como en el boceto) ═════════
function selloEnlace(x, y, t, sub, t0, m) {
    const w = m ? 250 : 300, h = m ? 68 : 80, s = salto(t0 || 0);
    const ctx = cx2(); ctx.save();
    ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rad(-5)); ctx.scale(s, s); ctx.translate(-w / 2, -h / 2);
    forma(R(3, 4, w, h, 10), { f: INK, op: 0.35 });
    forma(R(0, 0, w, h, 10), { f: CF.selloF, s: CF.sello, sw: 3.5 });
    forma(R(5, 5, w - 10, h - 10, 7), { s: CF.sello, sw: 1.2 });
    T(w / 2, m ? 31 : 37, t, { fs: m ? 20 : 24, w: 700, a: 'middle', c: CF.sello });
    T(w / 2, m ? 53 : 62, sub, { fs: m ? 13 : 15, w: 600, a: 'middle', c: CF.sello });
    ctx.restore();
}

// ═════════ TIRA: TABLA PERIÓDICA (fondo; las casillas son botones HTML) ═════════
function papelTabla(x, y, w, h, m) {
    forma(R(x + 4, y + 5, w, h, 16), { f: tinta(), op: THEME.fun ? 0.55 : 0 });
    forma(R(x, y, w, h, 16), { f: THEME.paper, s: tinta(), sw: 3 });
    const pi = THEME.paperInk, pd = THEME.fun ? '#4a5b6b' : THEME.paperInk;
    if (!m) {
        T(x + 22, y + 30, i18n.t('Elige los átomos'), { fs: 17, w: 700, c: pi });
        partirTexto(i18n.t('Pulsa un elemento: va al hueco del círculo.'), 212, { fs: 14, sys: true }).forEach((l, i) => T(x + 22, y + 53 + i * 18, l, { fs: 14, c: pd, sys: true }));
        forma(R(x + 22, y + 92, 14, 14, 3), { f: CF.metalT, s: pi, sw: 1.5 }); T(x + 42, y + 105, i18n.t('metal'), { fs: 14, c: pi, sys: true, w: 600 });
        forma(R(x + 96, y + 92, 14, 14, 3), { f: CF.nometT, s: pi, sw: 1.5 }); T(x + 116, y + 105, i18n.t('no metal'), { fs: 14, c: pi, sys: true, w: 600 });
        partirTexto(i18n.t('el número pequeño:') + ' ' + i18n.t('e⁻ en la capa externa'), w - 734, { fs: 13.5, sys: true }).slice(0, 4).forEach((l, i) => T(x + 722, y + 30 + i * 19, l, { fs: 13.5, c: pd, sys: true }));
    } else T(x + 14, y + 24, i18n.t('Elige los átomos'), { fs: 15, w: 700, c: pi });
}
// Escalera de metales y no metales entre las casillas (x de la columna 13, filas 2 y 3)
function escalera(x13, x14, yF2, yF3, yFin) {
    forma(`M${x13} ${yF2} V${yF3} H${x14} V${yFin}`, { s: CF.sello, sw: 3, lc: 'round' });
}
