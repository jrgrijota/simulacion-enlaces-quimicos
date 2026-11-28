// ═══════════════════════════════════════════════════════════════════
//  QUÍMICA DEL ENLACE (sin dibujo)
//  Átomos de Bohr con sus electrones, ceder (iónico), compartir y dativo
//  (covalente), reglas del octeto y del dueto, fórmula y nombre.
//  Es la química de la versión anterior con las siete correcciones de la
//  mesa de revisión (2026-11-28):
//   1. El electrón que llega a una capa llena abre la capa siguiente
//      (devolver el electrón deja otra vez Na 2, 8, 1).
//   2. «e⁻ en la capa externa», no «e⁻ de valencia», en los iones.
//   3. No se acepta un segundo dativo entre los mismos dos átomos (O₂).
//   4. Con tres elementos distintos, la fórmula sigue el orden de los
//      átomos enlazados (HCN, HOCl).
//   Y una más, hallada al construir: un ion solo es estable con la configuración
//   de un gas noble y con el signo que le toca (metal, catión; no metal, anión).
//   Antes se daba por formado Na⁷⁻ Cl⁷⁺ o un Li⁻ con 2, 2.
//   5-7. Mar de electrones, su límite y la nota del diamante: en escena.js
//      y js/covalent-crystals.js.
// ═══════════════════════════════════════════════════════════════════

// Electronegatividad de Pauling: solo para orientar las cadenas de tres elementos
const ELEMENTOS = {
    H:  { Z: 1,  cfg: [1],          meta: 2, metal: false, nombre: 'Hidrógeno', en: 2.20 },
    Li: { Z: 3,  cfg: [2, 1],       meta: 2, metal: true,  nombre: 'Litio',     en: 0.98 },
    C:  { Z: 6,  cfg: [2, 4],       meta: 8, metal: false, nombre: 'Carbono',   en: 2.55 },
    N:  { Z: 7,  cfg: [2, 5],       meta: 8, metal: false, nombre: 'Nitrógeno', en: 3.04 },
    O:  { Z: 8,  cfg: [2, 6],       meta: 8, metal: false, nombre: 'Oxígeno',   en: 3.44 },
    F:  { Z: 9,  cfg: [2, 7],       meta: 8, metal: false, nombre: 'Flúor',     en: 3.98 },
    Na: { Z: 11, cfg: [2, 8, 1],    meta: 8, metal: true,  nombre: 'Sodio',     en: 0.93 },
    Mg: { Z: 12, cfg: [2, 8, 2],    meta: 8, metal: true,  nombre: 'Magnesio',  en: 1.31 },
    Al: { Z: 13, cfg: [2, 8, 3],    meta: 8, metal: true,  nombre: 'Aluminio',  en: 1.61 },
    S:  { Z: 16, cfg: [2, 8, 6],    meta: 8, metal: false, nombre: 'Azufre',    en: 2.58 },
    Cl: { Z: 17, cfg: [2, 8, 7],    meta: 8, metal: false, nombre: 'Cloro',     en: 3.16 },
    K:  { Z: 19, cfg: [2, 8, 8, 1], meta: 8, metal: true,  nombre: 'Potasio',   en: 0.82 },
    Ca: { Z: 20, cfg: [2, 8, 8, 2], meta: 8, metal: true,  nombre: 'Calcio',    en: 1.00 },
};
// Electrones que caben en cada capa en estos elementos (hasta el calcio)
const CAPACIDAD = [2, 8, 8, 8, 8];
// Elementos que se pueden elegir en cada modo (el aluminio, solo en metálico)
const PERMITIDOS = {
    ionico:    ['H', 'Li', 'C', 'N', 'O', 'F', 'Na', 'Mg', 'S', 'Cl', 'K', 'Ca'],
    covalente: ['H', 'C', 'N', 'O', 'F', 'S', 'Cl'],
    metalico:  ['Na', 'K', 'Mg', 'Ca', 'Al'],
};
// Metales del enlace metálico (temperatura de fusión en °C)
const METALES = {
    Na: { valencia: 1, fusion: 98,  nombre: 'Sodio' },
    K:  { valencia: 1, fusion: 64,  nombre: 'Potasio' },
    Mg: { valencia: 2, fusion: 650, nombre: 'Magnesio' },
    Ca: { valencia: 2, fusion: 842, nombre: 'Calcio' },
    Al: { valencia: 3, fusion: 660, nombre: 'Aluminio' },
};

let idElectron = 0;
class Atomo {
    constructor(i) { this.i = i; this.sym = null; this.e = []; }
    get dat() { return ELEMENTOS[this.sym]; }
    poner(sym) {
        this.sym = sym || null;
        this.e = [];
        if (!this.sym) return;
        this.dat.cfg.forEach((n, capa) => { for (let k = 0; k < n; k++) this.e.push({ id: ++idElectron, capa, comp: false, con: null, dat: false, paso: false }); });
    }
    get vacio() { return !this.sym; }
    get carga() { return this.sym ? this.dat.Z - this.e.length : 0; }
    capaNativa() { return this.dat.cfg.length - 1; }
    capaExterna() { return this.e.length ? Math.max(...this.e.map(e => e.capa)) : -1; }
    enCapa(c) { return this.e.filter(e => e.capa === c).length; }
    externos() { const c = this.capaExterna(); return c < 0 ? 0 : this.enCapa(c); }
    // Iónico: queda con la configuración de un gas noble (todas sus capas llenas: 2 · 2, 8 · 2, 8, 8)
    // y como un ion de su tipo: el metal, catión; el no metal, anión
    configNoble() {
        const c = this.capaExterna();
        if (c < 0) return false;
        for (let k = 0; k <= c; k++) if (this.enCapa(k) !== CAPACIDAD[k]) return false;
        return true;
    }
    estableIonico() {
        if (!this.sym || !this.configNoble()) return false;
        return this.dat.metal ? this.carga > 0 : this.carga < 0;
    }
    // Covalente: electrones propios de la capa externa + los que le prestan sus vecinos
    efectivos(atomos) {
        if (!this.sym) return 0;
        const c = this.capaNativa();
        let n = this.enCapa(c);
        atomos.forEach(a => { if (a !== this) a.e.forEach(e => { if (e.comp && e.con === this.i) n++; }); });
        return n;
    }
    estableCovalente(atomos) { return !!this.sym && this.efectivos(atomos) === this.dat.meta; }
    libres() { const c = this.capaNativa(); return this.e.filter(e => e.capa === c && !e.comp); }
}

// ── Estado del enlace ───────────────────────────────────────────────
const Q = {
    atomos: [new Atomo(0), new Atomo(1), new Atomo(2)],
    enlaces: [],          // covalentes: { a, b, eA, eB, dat, dador, aceptor }
    formado: false,
    ultimo: null,         // { id del electrón, de, a } del último electrón cedido
    aviso: null,          // aviso puntual del panel (p. ej. dativo de vuelta)
};
const activos = () => Q.atomos.filter(a => !a.vacio);

function reiniciarEnlace() {
    Q.atomos.forEach(a => a.poner(a.sym));
    Q.enlaces = []; Q.formado = false; Q.ultimo = null; Q.aviso = null;
}
function ponerAtomo(i, sym) {
    Q.atomos.forEach((a, j) => { if (j !== i) a.poner(a.sym); });
    Q.atomos[i].poner(sym);
    Q.enlaces = []; Q.formado = false; Q.ultimo = null; Q.aviso = null;
}

// ── Iónico: ceder un electrón ───────────────────────────────────────
function puedeCeder(de, a) {
    const A = Q.atomos[de], B = Q.atomos[a];
    // Como mucho tres electrones de más o de menos: más allá no hay iones con sentido
    return !!(A && B && !A.vacio && !B.vacio && Math.abs(de - a) === 1 && A.e.length > 0 && A.carga < 3 && B.carga > -3);
}
function ceder(de, a) {
    if (!puedeCeder(de, a)) return false;
    const A = Q.atomos[de], B = Q.atomos[a];
    Q.formado = false; Q.aviso = null;
    const cA = A.capaExterna();
    const k = A.e.findIndex(e => e.capa === cA);
    const el = A.e.splice(k, 1)[0];
    // Corrección 1: si la capa externa de quien recibe está llena, el electrón abre la siguiente
    let cB = B.e.length ? B.capaExterna() : 0;
    if (B.enCapa(cB) >= CAPACIDAD[cB]) cB++;
    el.capa = cB; el.paso = true;
    B.e.push(el);
    Q.ultimo = { id: el.id, de, a };
    comprobarIonico();
    return true;
}
function comprobarIonico() {
    const act = activos();
    Q.formado = false;
    if (act.length < 2 || !act.every(a => a.estableIonico())) return;
    for (let i = 0; i < 2; i++) {
        const a1 = Q.atomos[i], a2 = Q.atomos[i + 1];
        if (a1.vacio || a2.vacio) continue;
        if (a1.carga * a2.carga >= 0) return;
    }
    // Cada átomo debe estar unido a un vecino (A y C sueltos con B vacío no forman nada)
    if (Q.atomos[1].vacio) return;
    Q.formado = true;
}
// Qué le falta a cada átomo en el modo iónico (para la pastilla y el panel)
function estadoIonico(a) {
    if (a.vacio) return null;
    const q = a.carga, ext = a.externos(), meta = a.dat.meta;
    const nativo = a.dat.cfg[a.dat.cfg.length - 1];
    let falta = 0, tipo = 'ok';
    if (!a.estableIonico()) {
        if (a.dat.metal) {
            const ceder = nativo - q;
            if (ceder > 0) { tipo = 'ceder'; falta = ceder; } else { tipo = 'recuperar'; falta = -ceder; }
        } else {
            const ganar = (meta - nativo) + q;   // los que aún le faltan para llegar a la carga del ion estable
            if (ganar > 0) { tipo = 'ganar'; falta = ganar; } else { tipo = 'sobra'; falta = -ganar; }
        }
    }
    return { q, ext, meta, tipo, falta, estable: a.estableIonico() };
}

// ── Covalente: compartir, dativo y deshacer ─────────────────────────
const hayEnlace = (a, b) => Q.enlaces.filter(e => (e.a === a && e.b === b) || (e.a === b && e.b === a));
function puedeCompartir(a, b) {
    const A = Q.atomos[a], B = Q.atomos[b];
    if (!A || !B || A.vacio || B.vacio || Q.formado || Math.abs(a - b) !== 1) return false;
    return A.libres().length > 0 && B.libres().length > 0;
}
function compartir(a, b) {
    if (!puedeCompartir(a, b)) return false;
    const eA = Q.atomos[a].libres()[0], eB = Q.atomos[b].libres()[0];
    eA.comp = true; eA.con = b; eB.comp = true; eB.con = a;
    Q.enlaces.push({ a, b, eA, eB, dat: false });
    Q.aviso = null;
    comprobarCovalente();
    return true;
}
// Dador: le quedan al menos 2 e⁻ sin compartir; aceptor: le faltan al menos 2
function resolverDativo(a, b) {
    const A = Q.atomos[a], B = Q.atomos[b];
    if (!A || !B || A.vacio || B.vacio || Q.formado || Math.abs(a - b) !== 1) return null;
    for (const [d, c] of [[a, b], [b, a]]) {
        const D = Q.atomos[d], C = Q.atomos[c];
        if (D.libres().length >= 2 && C.dat.meta - C.efectivos(Q.atomos) >= 2) return { dador: d, aceptor: c };
    }
    return null;
}
// Corrección 3: entre dos átomos cabe un solo enlace dativo (el O₂ no tiene ninguno)
const dativoRepetido = (a, b) => hayEnlace(a, b).some(e => e.dat);
function puedeDativo(a, b) { return resolverDativo(a, b) !== null; }
function dativo(a, b) {
    const r = resolverDativo(a, b);
    if (!r) return false;
    if (dativoRepetido(a, b)) { Q.aviso = 'dativoRepetido'; return false; }
    const [e1, e2] = Q.atomos[r.dador].libres();
    [e1, e2].forEach(e => { e.comp = true; e.con = r.aceptor; e.dat = true; });
    Q.enlaces.push({ a: r.dador, b: r.aceptor, eA: e1, eB: e2, dat: true, dador: r.dador, aceptor: r.aceptor });
    Q.aviso = null;
    comprobarCovalente();
    return true;
}
function puedeDeshacer(a, b) { return hayEnlace(a, b).length > 0; }
function deshacer(a, b) {
    const lista = hayEnlace(a, b);
    if (!lista.length) return false;
    const en = lista[lista.length - 1];
    [en.eA, en.eB].forEach(e => { e.comp = false; e.con = null; e.dat = false; });
    Q.enlaces.splice(Q.enlaces.indexOf(en), 1);
    Q.formado = false; Q.aviso = null;
    return true;
}
function comprobarCovalente() {
    const act = activos();
    Q.formado = act.length >= 2 && act.every(a => a.estableCovalente(Q.atomos)) &&
        // todos los átomos presentes quedan unidos en una sola molécula
        act.every(a => Q.enlaces.some(e => e.a === a.i || e.b === a.i));
}
function paresEntre(a, b) { return hayEnlace(a, b).length; }

// ── Fórmula ─────────────────────────────────────────────────────────
// Secuencia de los elementos (IUPAC 2005, tabla VI): el que aparece antes se escribe antes
const SECUENCIA_IUPAC = ['B', 'Si', 'C', 'Sb', 'As', 'P', 'N', 'H', 'Te', 'Se', 'S', 'O', 'I', 'Br', 'Cl', 'F'];
const iupac = (s) => { const i = SECUENCIA_IUPAC.indexOf(s); return i < 0 ? 999 : i; };
const SUB = (n) => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
// Fórmulas de cadena conocidas que se escriben así por costumbre (IUPAC las admite)
const CADENAS_FIJAS = { 'O-C-S': 'OCS', 'S-C-O': 'OCS' };
function formula(syms, ionica) {
    syms = syms || activos().map(a => a.sym);
    if (!syms.length) return '';
    const distintos = [...new Set(syms)];
    const n = {}; syms.forEach(s => n[s] = (n[s] || 0) + 1);
    const con = (lista) => lista.map(s => s + (n[s] > 1 ? SUB(n[s]) : '')).join('');
    // Compuesto iónico: cationes y después aniones, cada grupo por orden alfabético (IUPAC 2005)
    if (ionica) return con([...distintos.filter(s => ELEMENTOS[s].metal).sort(), ...distintos.filter(s => !ELEMENTOS[s].metal).sort()]);
    // Corrección 4: tres elementos distintos en cadena → en el orden en que están unidos
    if (syms.length === 3 && distintos.length === 3) {
        const clave = syms.join('-');
        if (CADENAS_FIJAS[clave]) return CADENAS_FIJAS[clave];
        let c = syms.slice();
        const ini = (x) => x === 'H' ? -1 : ELEMENTOS[x].en;    // el H de los ácidos va delante (HCN, HOCl)
        if (ini(c[2]) < ini(c[0])) c.reverse();
        return c.join('');
    }
    // Molécula de dos elementos: secuencia de la IUPAC (OCl₂, OF₂, H₂O, CO₂)
    return con(distintos.sort((a, b) => iupac(a) - iupac(b)));
}
// Fórmula con los átomos en su orden (para «H–O–H»)
function cadena(conGuion) {
    const act = Q.atomos.filter(a => !a.vacio);
    if (act.length < 2) return '';
    let s = act[0].sym;
    for (let k = 1; k < act.length; k++) {
        const n = paresEntre(act[k - 1].i, act[k].i);
        s += (conGuion ? ['–', '–', '=', '≡'][n] || '–' : '') + act[k].sym;
    }
    return s;
}
