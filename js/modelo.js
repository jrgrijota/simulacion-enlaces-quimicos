// ═══════════════════════════════════════════════════════════════════
//  EL MODELO DEL CÍRCULO
//  «Los átomos» (Bohr, ceder y compartir), «Una capa» (red iónica que se
//  desliza o se parte, mar de electrones del metal) y «La celda» (visor 3D
//  de js/crystal-3d.js). G = { cx, cy, r, k }: el círculo y su escala
//  (k = 1 en escritorio, con r = 220).
// ═══════════════════════════════════════════════════════════════════
const SR = [25, 41, 57, 73];                      // radios de las capas (sin escalar)
const facil = (t) => t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3);
const supCarga = (q) => !q ? '' : (Math.abs(q) > 1 ? String(Math.abs(q)).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]) : '') + (q > 0 ? '⁺' : '⁻');
const ionTxt = (sym, q) => sym + supCarga(q);

// ── Disposición de los átomos en el círculo ─────────────────────────
function capaDib(a) { return Math.max(0, a.capaExterna()); }
function layoutAtomos(G) {
    const k = G.k, cov = S.modo === 'covalente';
    const it = Q.atomos.map((a, i) => ({ i, a, vacio: a.vacio, ru: a.vacio ? 0 : SR[capaDib(a)] }));
    if (it.every(o => o.vacio)) it.forEach(o => o.hueco = true);
    // Todos los huecos se ven (así se sabe dónde entra el siguiente átomo)
    let A = 0, B = 0;
    const sep = [null, null];
    it.forEach(o => { if (o.vacio) B += 56 * k; else A += 2 * o.ru; });
    for (let j = 0; j < 2; j++) {
        const p = it[j], q = it[j + 1];
        if (!p.vacio && !q.vacio && cov && paresEntre(j, j + 1) > 0) {
            const n = paresEntre(j, j + 1);
            const ov = Math.max(0.14 * (p.ru + q.ru), 18 + 12 * (n - 1));
            sep[j] = { ov }; A -= ov;
        } else {
            const g = (!p.vacio && !q.vacio && !cov && Q.formado) ? 16 * k : 30 * k;
            sep[j] = { g }; B += g;
        }
    }
    const ay = G.cy - (cov ? 50 : 36) * k;
    const half = Math.sqrt(Math.max(0, G.r * G.r - (ay - G.cy) * (ay - G.cy)));
    const avail = 2 * half - 46 * k;
    const scMax = (cov ? 1.45 : 1.2) * k;
    const sc = Math.max(0.45 * k, Math.min(scMax, A > 0 ? (avail - B) / A : scMax));
    const ancho = (o) => o.vacio ? 56 * k : 2 * o.ru * sc;
    let total = 0;
    it.forEach((o, j) => { total += ancho(o); if (j < 2) total += sep[j].g != null ? sep[j].g : -sep[j].ov * sc; });
    let x = G.cx - total / 2;
    it.forEach((o, j) => {
        const w = ancho(o);
        o.x = x + w / 2; o.y = ay; o.R = o.vacio ? 28 * k : o.ru * sc;
        x += w; if (j < 2) x += sep[j].g != null ? sep[j].g : -sep[j].ov * sc;
    });
    return { it, sc, ay, k, rE: 6 * Math.min(1.45, Math.max(sc, 0.8 * k)) };
}

// Posición de cada electrón (id → { x, y, r, interno, op })
function posElectrones(L) {
    const out = {}, cov = S.modo === 'covalente', t = tAnim();
    L.it.forEach(o => {
        if (o.vacio) return;
        const a = o.a, cExt = capaDib(a), sc = L.sc;
        // Capas internas: electrones pequeños repartidos que giran despacio
        for (let c = 0; c < cExt; c++) {
            const es = a.e.filter(e => e.capa === c), Rr = SR[c] * sc;
            es.forEach((e, j) => {
                const ang = rad(-90 + j * 360 / es.length + c * 17) + t * (0.35 - c * 0.07);
                out[e.id] = { x: o.x + Rr * Math.cos(ang), y: o.y + Rr * Math.sin(ang), r: 3.6 * Math.max(sc, 0.7), interno: true, at: o.i };
            });
        }
        // Capa externa: posiciones de Lewis (arriba, derecha, abajo, izquierda), por pares
        const libres = a.e.filter(e => e.capa === cExt && !e.comp);
        const sitios = [-90, 0, 90, 180].filter((ang, p) => {
            if (!cov) return true;
            if (p === 3 && o.i > 0 && paresEntre(o.i - 1, o.i) > 0) return false;
            if (p === 1 && o.i < 2 && paresEntre(o.i, o.i + 1) > 0) return false;
            return true;
        });
        // Átomo suelto: primero uno en cada sitio; en una molécula, por pares (pares libres)
        const cuenta = sitios.map(() => 0), enlazado = cov && Q.enlaces.some(b => b.a === o.i || b.b === o.i);
        libres.forEach((e, j) => { if (enlazado) cuenta[Math.min(sitios.length - 1, Math.floor(j / 2))]++; else cuenta[j % sitios.length]++; });
        let j = 0;
        const Ro = SR[cExt] * sc;
        sitios.forEach((ang, p) => {
            for (let n = 0; n < cuenta[p]; n++) {
                const da = cuenta[p] === 2 ? (n ? 0.17 : -0.17) * Math.min(1.25, 57 / SR[cExt]) : 0;
                const A = rad(ang) + da, e = libres[j++];
                out[e.id] = { x: o.x + Ro * Math.cos(A), y: o.y + Ro * Math.sin(A), r: L.rE, at: o.i };
            }
        });
    });
    // Pares compartidos: en el solape (la «lente») de las dos capas
    if (cov) for (let j = 0; j < 2; j++) {
        const en = Q.enlaces.filter(e => (e.a === j && e.b === j + 1) || (e.a === j + 1 && e.b === j));
        if (!en.length) continue;
        const p = L.it[j], q = L.it[j + 1];
        const lx = ((p.x + p.R) + (q.x - q.R)) / 2;
        en.forEach((b, n) => {
            const dx = (n - (en.length - 1) / 2) * 12 * L.sc;
            out[b.eA.id] = { x: lx + dx, y: p.y - 9 * L.sc, r: L.rE * 0.9, par: true, at: b.a };
            out[b.eB.id] = { x: lx + dx, y: p.y + 9 * L.sc, r: L.rE * 0.9, par: true, at: b.b };
        });
    }
    return out;
}

// Núcleo bajo el puntero (para arrastrar el átomo a otro hueco)
function nucleoEn(p) {
    const L = S.lay; if (!L || S.vista !== 'atomos' || S.modo === 'metalico' || S.solido) return null;
    return L.it.find(o => !o.vacio && Math.hypot(p.x - o.x, p.y - o.y) < Math.max((o.a.sym === 'H' ? 15 : 18) * L.sc, 20 * L.k)) || null;
}
// Hueco donde se suelta un átomo (el más cercano, si el puntero está dentro o muy cerca)
function huecoDestino(p, i) {
    const L = S.lay; if (!L) return null;
    let best = null, bd = Infinity;
    L.it.forEach(o => { if (o.i === i) return; const d = Math.hypot(p.x - o.x, p.y - o.y); if (d < o.R + 20 * L.k && d < bd) { bd = d; best = o.i; } });
    return best;
}

// Instantánea para animar un cambio (átomos que se acercan, electrón que salta)
// Reloj de los dibujos: entre dos pasos de la simulación avanza la fracción que falta
function tAnim() { return S.t + S.fr / 60; }
function instantanea() {
    const G = geoModelo(); if (!G) return;
    const L = layoutAtomos(G), pe = posElectrones(L);
    S.anim = { t0: millis(), at: L.it.map(o => ({ x: o.x, R: o.R })), e: pe };
}
function animar(f) { if (S.vista === 'atomos') instantanea(); const r = f(); return r; }

function dibujarAtomos(G) {
    const L = layoutAtomos(G), pe = posElectrones(L), k = G.k, cov = S.modo === 'covalente';
    const an = S.anim && millis() - S.anim.t0 < 520 ? S.anim : null, f = an ? facil((millis() - an.t0) / 520) : 1;
    if (an) L.it.forEach((o, j) => { const p = an.at[j]; if (p) o.x = p.x + (o.x - p.x) * f; });
    S.lay = L;
    // Las lentes de los pares compartidos (antes que los átomos)
    if (cov) for (let j = 0; j < 2; j++) {
        const n = paresEntre(j, j + 1); if (!n) continue;
        const p = L.it[j], q = L.it[j + 1], w = (p.x + p.R) - (q.x - q.R);
        const lx = ((p.x + p.R) + (q.x - q.R)) / 2;
        forma(E(lx, p.y, Math.max(8, w / 2 + 3 * L.sc), 22 * L.sc), { f: CF.cyan, op: 0.13 });
        // Dativo: flecha pequeña del dador al aceptor encima del solape
        const dat = Q.enlaces.find(e => e.dat && ((e.a === j && e.b === j + 1) || (e.a === j + 1 && e.b === j)));
        if (dat) {
            const s = dat.dador === j ? 1 : -1, y = p.y - 30 * L.sc, x0 = lx - s * 13 * L.sc, x1 = lx + s * 13 * L.sc;
            forma(`M${x0} ${y} H${x1} M${x1 - s * 6 * L.sc} ${y - 5 * L.sc} L${x1} ${y} L${x1 - s * 6 * L.sc} ${y + 5 * L.sc}`, { s: CF.cam, sw: 2.6, lc: 'round', lj: 'round' });
        }
    }
    // Átomos y huecos
    L.it.forEach(o => {
        if (o.vacio) { hueco(o.x, o.y, o.R, S.activo === o.i, i18n.t('hueco {l}', { l: 'ABC'[o.i] })); return; }
        const a = o.a, cExt = capaDib(a);
        for (let c = 0; c <= cExt; c++) if (a.enCapa(c) > 0 || c === cExt) capaOrbita(o.x, o.y, SR[c] * L.sc, c === cExt);
        if (S.activo === o.i && Q.atomos.every(x => !x.vacio)) forma(circ(o.x, o.y, o.R + 14 * k), { s: THEME.accent, sw: 2, dash: [6, 6], op: 0.8 });
    });
    // Hueco elegido con el teclado (con el lienzo enfocado)
    if (S.focoCv && S.selTec != null && L.it[S.selTec]) { const o = L.it[S.selTec]; forma(circ(o.x, o.y, o.R + 6 * k), { s: THEME.accent, sw: 3.5, op: 0.95 }); }
    // Electrones de las capas internas
    const posDe = (id) => {
        const p = pe[id]; if (!p) return null;
        if (S.drag && S.drag.id === +id) return { x: S.drag.x, y: S.drag.y, r: p.r };
        if (an && an.e[id] && f < 1) { const q = an.e[id]; return { x: q.x + (p.x - q.x) * f, y: q.y + (p.y - q.y) * f, r: p.r }; }
        return p;
    };
    Object.keys(pe).forEach(id => { const p = pe[id]; if (!p.interno) return; const q = posDe(id); forma(circ(q.x, q.y, q.r), { f: '#6fa9cf', s: INK, sw: 1, op: 0.8 }); });
    // Núcleos con el símbolo (y la carga del ion)
    L.it.forEach(o => {
        if (o.vacio) return;
        const rn = (o.a.sym === 'H' ? 15 : 18) * L.sc;
        nucleoAtomo(o.x, o.y, o.a.sym, rn, cov ? 0 : o.a.carga, 17 * Math.max(L.sc, 0.9 * k));
    });
    // Electrones de la capa externa (iguales todos: cian)
    const ult = Q.ultimo && S.modo === 'ionico' ? Q.ultimo.id : -1;
    Object.keys(pe).forEach(id => {
        const p = pe[id]; if (p.interno || (S.drag && S.drag.id === +id)) return;
        const q = posDe(id); electron(q.x, q.y, q.r, +id === ult);
    });
    if (S.drag) electron(S.drag.x, S.drag.y, L.rE * 1.1, true);
    // Átomo arrastrado: el hueco al que irá se marca y el núcleo sigue al puntero
    const ar = S.arrastreAt;
    if (ar && Math.hypot(ar.x - ar.x0, ar.y - ar.y0) >= 8) {
        const j = huecoDestino(ar, ar.i);
        if (j !== null) { const o = L.it[j]; forma(circ(o.x, o.y, o.R + 10 * k), { s: THEME.accent, sw: 3, dash: [6, 5] }); }
        const sym = Q.atomos[ar.i].sym, rn = (sym === 'H' ? 15 : 18) * L.sc, ctx = cx2(), a0 = ctx.globalAlpha;
        ctx.globalAlpha = a0 * 0.85;
        nucleoAtomo(ar.x, ar.y, sym, rn, cov ? 0 : Q.atomos[ar.i].carga, 17 * Math.max(L.sc, 0.9 * k));
        ctx.globalAlpha = a0;
    }
    // Pastilla de la capa externa bajo cada átomo
    const dos = activos().length <= 2;
    const xsP = posPastillas(L);
    L.it.forEach(o => {
        if (o.vacio) return;
        const a = o.a;
        let n, ok, mal;
        if (cov) { n = a.efectivos(Q.atomos); ok = n === a.dat.meta && Q.enlaces.some(e => e.a === o.i || e.b === o.i); mal = n > a.dat.meta; }
        else {
            const st = estadoIonico(a); n = st.ext; ok = st.estable;
            mal = st.tipo === 'sobra' || st.tipo === 'recuperar' || (a.dat.metal && a.carga < 0) || (!a.dat.metal && a.carga > 0);
        }
        const yP = cov ? L.ay + Math.max(...L.it.filter(x => !x.vacio).map(x => x.R)) + 16 * k : Math.max(o.y + o.R + 14 * k, o.y + 50 * k);
        pastilla(xsP[o.i], yP, `${n} e⁻${ok ? ' ✓' : ''}`, ok ? 'ok' : mal ? 'mal' : null, dos && !ESC_MOVIL && !cov ? i18n.t('en la capa externa') : '');
    });
    // Iones formados: se atraen (cargas opuestas)
    if (!cov && Q.formado) {
        const top = Math.max(...L.it.filter(x => !x.vacio).map(x => x.R)), y = L.ay - top - 24 * k;
        for (let j = 0; j < 2; j++) {
            const a = L.it[j], b = L.it[j + 1]; if (a.vacio || b.vacio) continue;
            const m = (a.x + b.x) / 2, h = 6 * k, col = THEME.fun ? CF.ok : THEME.liquid;
            [[a.x + 22 * k, m - 5 * k, 1], [b.x - 22 * k, m + 5 * k, -1]].forEach(([x0, x1, s]) => forma(`M${x0} ${y} H${x1} M${x1 - s * h} ${y - h} L${x1} ${y} L${x1 - s * h} ${y + h}`, { s: col, sw: 2.6, lc: 'round', lj: 'round' }));
            T(m, y - 12 * k, i18n.t('se atraen'), { fs: 14 * Math.max(k, 0.9), a: 'middle', w: 700, c: col, sys: true });
        }
    }
    // El último electrón que ha pasado
    if (Q.ultimo && S.modo === 'ionico' && !Q.formado) {
        const o = L.it[Q.ultimo.a];
        if (o && !o.vacio) {
            // Dentro del círculo: se desplaza hacia el centro si no cabe
            const txt = i18n.t('acaba de pasar de {a} a {b}', { a: Q.atomos[Q.ultimo.de].sym, b: o.a.sym });
            const op = { fs: 14 * Math.max(k, 0.9), a: 'middle', c: THEME.fun ? CF.cam : THEME.change, sys: true, w: 600 };
            const y = o.y - o.R - 30 * k, med = anchoT(txt, op) / 2;
            const cuerda = Math.sqrt(Math.max(0, G.r * G.r - (y - G.cy) ** 2)) - 14 * k;
            T(constrain(o.x, G.cx - cuerda + med, G.cx + cuerda - med), y, txt, op);
        }
    }
    // Pista para arrastrar
    if (!ESC_MOVIL && activos().length >= 2 && !Q.formado) {
        T(G.cx, G.cy + 176 * k, i18n.t('o arrastra un electrón'), { fs: 14.5, a: 'middle', c: THEME.textDim, sys: true });
    }
    S.pe = pe;
}

// Pastillas: debajo de cada átomo, sin pisarse (en covalente los átomos se solapan)
function posPastillas(L) {
    const xs = L.it.map(o => o.x), llenos = L.it.filter(o => !o.vacio).map(o => o.i), dmin = 78 * L.k;
    for (let n = 0; n < 3; n++) for (let j = 1; j < llenos.length; j++) {
        const a = llenos[j - 1], b = llenos[j], d = xs[b] - xs[a];
        if (d < dmin) { const m = (dmin - d) / 2; xs[a] -= m; xs[b] += m; }
    }
    return xs;
}
// Dónde va el ✕ de cada átomo: en una fila sobre los átomos
function posQuitar(L, o) {
    const cov = S.modo === 'covalente' || Q.formado, top = Math.max(...L.it.filter(x => !x.vacio).map(x => x.R));
    return cov ? { x: o.x, y: L.ay - top - 24 * L.k } : { x: o.x + 0.85 * o.R, y: o.y - 0.97 * o.R };
}
// Electrón bajo el puntero (solo los de la capa externa y sin compartir)
function electronEn(p) {
    if (!S.pe || !S.lay) return null;
    let best = null, bd = 1e9;
    Object.keys(S.pe).forEach(id => {
        const e = S.pe[id]; if (e.interno || e.par) return;
        const d = Math.hypot(p.x - e.x, p.y - e.y);
        if (d < e.r + 10 && d < bd) { bd = d; best = { id: +id, at: e.at }; }
    });
    return best;
}
function soltarElectron(d, p) {
    const L = S.lay; if (!L) return false;
    const dest = L.it.find(o => !o.vacio && o.i !== d.at && Math.hypot(p.x - o.x, p.y - o.y) < o.R + 16 * L.k);
    if (!dest || Math.abs(dest.i - d.at) !== 1) return false;
    const A = Q.atomos[d.at], k = A.e.findIndex(e => e.id === d.id);
    if (k > 0) A.e.unshift(A.e.splice(k, 1)[0]);       // el electrón arrastrado es el que pasa
    return S.modo === 'covalente' ? accion(() => compartir(d.at, dest.i)) : accion(() => ceder(d.at, dest.i));
}

// ── Una capa del cristal iónico ─────────────────────────────────────
function prepararIonico() {
    const act = activos();
    const clave = act.map(a => a.sym + a.carga).join(',');
    if (S.ion && S.ion.clave === clave) return S.ion;
    const cats = act.filter(a => a.carga > 0).map(a => ({ sym: a.sym, charge: a.carga }));
    const ans = act.filter(a => a.carga < 0).map(a => ({ sym: a.sym, charge: a.carga }));
    const estr = selectIonicStructure(cats, ans);
    S.ion = { clave, estr, layer: estr ? buildCrystalLayer(estr) : null, m: null, st: null, abre: 0, tRoto: 0, escena: null };
    if (S.ion.layer) { S.ion.m = buildShearModel(estr, S.ion.layer); S.ion.st = createShearState(S.ion.m); }
    // Electrones de cada ion (para «Ver electrones de los iones»)
    const cfg = (a) => a ? [0, 1, 2, 3].map(c => a.enCapa(c)).filter(n => n > 0) : [];
    S.ion.ecat = cfg(act.find(a => a.carga > 0)); S.ion.ean = cfg(act.find(a => a.carga < 0));
    return S.ion;
}
function regimenCorte() {
    const I = S.ion; if (!I || !I.st) return 'rest';
    const st = I.st, m = I.m, fr = S.empujar / 100;
    if (st.fractured) return 'fracture';
    const desl = Math.abs(st.dx) > m.dxAtTau;
    if (I.estr.layered && (desl || fr > 1)) return 'layers';
    if (desl || fr > 1) return 'slip';
    if (fr > 0 || Math.abs(st.dx) > 1e-3) return 'elastic';
    return 'rest';
}
function pasoIonico() {
    const I = S.ion; if (!I || !I.st) return;
    if (!I.st.fractured) {
        stepShear(I.st, I.m, (S.empujar / 100) * I.m.tauMax);
        if (I.st.fractured) I.tRoto = millis();
    } else I.abre += (0.8 * I.layer.dMin - I.abre) * 0.03;
}
function dibujarCapaIonica(G) {
    const I = prepararIonico(), k = G.k;
    if (!I.layer) { T(G.cx, G.cy, i18n.t('No hay una red conocida para este compuesto'), { fs: 15, a: 'middle', c: THEME.textDim }); return; }
    const Ly = I.layer, Ls = I.estr.layer, esc = Math.max(12, Math.min(30, 46 / Ly.dMin)) * k;
    const planeY = Ly.shear.planeY, P = Ly.period;
    const x0 = G.cx - Ly.width / 2 * esc, y0 = G.cy + 10 * k - planeY * esc;
    const st = I.st, dx = st ? (st.dx - P * Math.floor(st.dx / P)) * esc : 0;
    const dy = st ? st.dy * esc : 0, abre = I.abre * esc;
    const vib = S.conducir ? 2.6 * k : 0;
    const ni = Math.ceil((G.r + 3 * P * esc) / (Ls.w * esc)) + 2, nj = Math.ceil((G.r + 40) / (Ls.h * esc)) + 2;
    const iones = [];
    Ls.sites.forEach((s, si) => {
        for (let i = -ni; i <= ni; i++) for (let j = -nj; j <= nj; j++) {
            const xa = (s.u + i - Ls.uRange[0]) * Ls.w, ya = (s.v + j - Ls.vRange[0]) * Ls.h;
            const arriba = ya < planeY;
            let x = x0 + xa * esc + (arriba ? dx : 0), y = y0 + ya * esc + (arriba ? -dy - abre * 0.7 : abre * 0.3);
            if (Math.abs(x - G.cx) > G.r + 40 * k || Math.abs(y - G.cy) > G.r + 40 * k) continue;
            if (vib) { const ph = si * 1.7 + i * 2.3 + j * 3.1; x += Math.sin(tAnim() * 9 + ph) * vib; y += Math.cos(tAnim() * 7.3 + ph) * vib; }
            iones.push({ x, y, ya, kind: s.kind, arriba });
        }
    });
    const cat = I.estr.cat, an = I.estr.an;
    const rIon = (kind) => Math.max(9 * k, 0.72 * (kind === 'cat' ? cat.radius : an.radius) * esc);
    // Plano por donde se desliza (cuando se empuja)
    const reg = regimenCorte();
    if (S.empujar > 0 && reg !== 'fracture') forma(`M${G.cx - G.r} ${y0 + planeY * esc} H${G.cx + G.r}`, { s: THEME.textDim, sw: 1.2, dash: [6, 5], op: 0.5 });
    iones.forEach(o => ionRed(o.x, o.y, rIon(o.kind), o.kind === 'cat' ? cat.sym : an.sym, o.kind === 'cat' ? cat.charge : an.charge));
    if (S.verElectrones) electronesIones(iones, I, rIon);
    // Iones de igual carga enfrentados a través del plano: se repelen
    const yTop = Math.max(...iones.filter(o => o.arriba).map(o => o.ya)), yBot = Math.min(...iones.filter(o => !o.arriba).map(o => o.ya));
    const filaA = iones.filter(o => o.arriba && Math.abs(o.ya - yTop) < 1e-3), filaB = iones.filter(o => !o.arriba && Math.abs(o.ya - yBot) < 1e-3);
    if (reg === 'slip' || reg === 'fracture' || (reg === 'elastic' && S.empujar > 60)) {
        filaA.forEach(a => filaB.forEach(b => {
            if (a.kind !== b.kind || Math.abs(a.x - b.x) > 0.45 * Ly.dMin * esc || Math.abs(a.x - G.cx) > G.r * 0.8) return;
            const y0a = a.y + rIon(a.kind) + 4 * k, y1 = b.y - rIon(b.kind) - 4 * k; if (y1 - y0a < 14 * k) return;
            const x = (a.x + b.x) / 2, h = 7 * k;
            forma(`M${x} ${y0a + 2} V${y1 - 2} M${x - h * 0.85} ${y0a + h * 1.3} L${x} ${y0a} L${x + h * 0.85} ${y0a + h * 1.3} M${x - h * 0.85} ${y1 - h * 1.3} L${x} ${y1} L${x + h * 0.85} ${y1 - h * 1.3}`, { s: CF.rojo, sw: 3, lc: 'round', lj: 'round' });
        }));
    }
    if (S.verFuerzas && S.empujar > 0) fuerzasIones(filaA, filaB, iones, I, esc, G);
    // Flecha de la fuerza sobre el bloque de arriba
    if (S.empujar > 0 && reg !== 'fracture') {
        const fr = S.empujar / 100, y = G.cy - G.r * 0.73, xa = G.cx - 120 * k, L = (50 + 100 * Math.min(fr, 1.5)) * k, col = fr > 1 ? CF.rojo : CF.cam;
        [[INK, 8], [col, 4]].forEach(([c, w]) => forma(`M${xa} ${y} h${L} M${xa + L - 12 * k} ${y - 9 * k} l${12 * k} ${9 * k} l${-12 * k} ${9 * k}`, { s: c, sw: w, lc: 'round', lj: 'round' }));
    }
}
function electronesIones(iones, I, rIon) {
    iones.forEach(o => {
        const cfg = o.kind === 'cat' ? I.ecat : I.ean; if (!cfg.length) return;
        const r0 = rIon(o.kind) * 0.95, kk = r0 / SR[cfg.length - 1];
        cfg.forEach((n, c) => {
            const R = SR[c] * kk;
            forma(circ(o.x, o.y, R), { s: '#cfe3f3', sw: 0.8, dash: [2, 3], op: 0.7 });
            for (let j = 0; j < n; j++) { const a = j * 2 * Math.PI / n + tAnim() * (0.6 - c * 0.12); forma(circ(o.x + R * Math.cos(a), o.y + R * Math.sin(a), 1.8), { f: CF.elec }); }
        });
    });
}
// Fuerzas entre los dos bloques (opción del ⚙): atracción, repulsión y resultante
function fuerzasIones(filaA, filaB, iones, I, esc, G) {
    const qc = I.estr.cat.charge, qa = I.estr.an.charge, s = I.layer.dMin * esc, f0 = Math.abs(qc * qa) / (s * s), aS = 30 * G.k / f0;
    const flecha = (x1, y1, x2, y2, col, w) => {
        const d = Math.hypot(x2 - x1, y2 - y1); if (d < 3) return;
        const ux = (x2 - x1) / d, uy = (y2 - y1) / d, h = 3 + w * 1.6;
        forma(`M${x1} ${y1} L${x2} ${y2} M${x2 - ux * h - uy * h * 0.6} ${y2 - uy * h + ux * h * 0.6} L${x2} ${y2} L${x2 - ux * h + uy * h * 0.6} ${y2 - uy * h - ux * h * 0.6}`, { s: col, sw: w, lc: 'round', lj: 'round' });
    };
    [...filaA, ...filaB].forEach(ref => {
        if (Math.abs(ref.x - G.cx) > G.r * 0.75) return;
        const q1 = ref.kind === 'cat' ? qc : qa; let rx = 0, ry = 0;
        iones.forEach(nb => {
            if (nb.arriba === ref.arriba) return;
            const dx = nb.x - ref.x, dy = nb.y - ref.y, r = Math.hypot(dx, dy); if (r < 2 || r > s * 2.2) return;
            const q2 = nb.kind === 'cat' ? qc : qa, fm = -(q1 * q2) / (r * r), fx = dx / r * fm, fy = dy / r * fm;
            rx += fx; ry += fy;
            if (r <= s * 1.3) flecha(ref.x, ref.y, ref.x + fx * aS, ref.y + fy * aS, q1 * q2 > 0 ? CF.rojo : CF.ok, 1.6);
        });
        if (Math.hypot(rx, ry) * aS > 3) flecha(ref.x, ref.y, ref.x + rx * aS, ref.y + ry * aS, CF.cam, 2.6);
    });
    // Leyenda
    const lx = G.cx - 131 * G.k, ly = G.cy + G.r - 62 * G.k;
    forma(R(lx - 10, ly - 16, 262 * G.k + 20, 26, 13), { f: THEME.pillBg, op: 0.9 });
    [[CF.ok, 'atracción'], [CF.rojo, 'repulsión'], [CF.cam, 'resultante']].forEach(([c, t], i) => {
        const x = lx + i * 90 * G.k; flecha(x, ly - 3, x + 16, ly - 3, c, 2.2); T(x + 21, ly + 1, i18n.t(t), { fs: 13.5, c: THEME.text, sys: true });
    });
}

// ── Una capa del metal: cationes en un mar de electrones ────────────
function prepararMetal(G) {
    const clave = S.metal + '|' + G.k;
    if (S.met && S.met.clave === clave) return S.met;
    const k = G.k, d = 74 * k, cols = Math.ceil(2 * G.r / d) + 3, filas = 4;
    const x0 = G.cx - d * (cols - 1) / 2, y0 = G.cy - d * (filas - 1) / 2 - 14 * k;
    const cat = [];
    for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) cat.push({ x: x0 + c * d, y: y0 + f * d, f });
    const yA = y0 - 50 * k, yB = y0 + d * (filas - 1) + 50 * k;
    semilla = 21;
    const e = [], n = METALES[S.metal].valencia * (cols - 2) * filas;
    for (let i = 0; i < n; i++) {
        let x, y, ok = false, g = 0;
        while (!ok && g++ < 40) { x = G.cx - G.r + rnd() * 2 * G.r; y = yA + 8 * k + rnd() * (yB - yA - 16 * k); ok = cat.every(c => Math.hypot(x - c.x, y - c.y) > 28 * k); }
        const a = rnd() * 2 * Math.PI; e.push({ x, y, vx: Math.cos(a) * 1.2 * k, vy: Math.sin(a) * 1.2 * k });
    }
    S.met = { clave, d, cols, filas, x0, y0, yA, yB, cat, e, def: 0, plano: y0 + d * 1.5 };
    return S.met;
}
function pasoMetal(G) {
    const M = prepararMetal(G), k = G.k;
    const antes = M.def;
    M.def += ((S.deformar ? 1 : 0) - M.def) * 0.035;
    if (Math.abs(M.def - (S.deformar ? 1 : 0)) < 0.004) M.def = S.deformar ? 1 : 0;
    const dDef = (M.def - antes) * M.d;
    const xL = G.cx - G.r, xR = G.cx + G.r;
    M.e.forEach(e => {
        e.vx += (Math.random() - 0.5) * 0.5 * k; e.vy += (Math.random() - 0.5) * 0.5 * k;
        const v = Math.hypot(e.vx, e.vy), vm = 2.2 * k;
        if (v > vm) { e.vx *= vm / v; e.vy *= vm / v; }
        if (v < 0.4 * k) { e.vx *= 1.4; e.vy *= 1.4; }
        // Deriva hacia el polo +: lenta frente al movimiento al azar, pero que se vea
        e.dx = S.conducir ? 1.8 * k : 0;
        e.x += e.vx + e.dx;
        e.y += e.vy;
        if (e.y < M.plano) e.x += dDef;                   // el mar sigue a los cationes que se deslizan
        // Corrección 6: los electrones no salen del metal (franja de la capa)
        if (e.y < M.yA + 6 * k) { e.y = M.yA + 6 * k; e.vy = Math.abs(e.vy); }
        if (e.y > M.yB - 6 * k) { e.y = M.yB - 6 * k; e.vy = -Math.abs(e.vy); }
        // El metal sigue a los lados: lo que sale por un lado entra por el otro
        if (e.x > xR) e.x -= 2 * G.r; if (e.x < xL) e.x += 2 * G.r;
        // No atraviesan los cationes
        M.cat.forEach(c => {
            const cx = c.x + (c.f < 2 ? M.def * M.d : 0), dx = e.x - cx, dy = e.y - c.y, r = Math.hypot(dx, dy);
            if (r < 25 * k && r > 0.01) { e.x = cx + dx / r * 25 * k; e.y = c.y + dy / r * 25 * k; e.vx += dx / r * 0.3 * k; e.vy += dy / r * 0.3 * k; }
        });
    });
}
function dibujarCapaMetal(G) {
    const M = prepararMetal(G), k = G.k, q = METALES[S.metal].valencia;
    forma(R(G.cx - G.r, M.yA, 2 * G.r, M.yB - M.yA, 0), { f: THEME.fun ? '#1a2a38' : THEME.hundido });
    forma(`M${G.cx - G.r} ${M.yA} H${G.cx + G.r} M${G.cx - G.r} ${M.yB} H${G.cx + G.r}`, { s: '#5d7d97', sw: 2, dash: [6, 6] });
    if (S.deformar || M.def > 0.01) forma(`M${G.cx - G.r} ${M.plano} H${G.cx + G.r}`, { s: THEME.textDim, sw: 1.2, dash: [6, 5], op: 0.55 });
    M.e.forEach(e => {
        // La estela sigue el movimiento total (al azar + deriva)
        const ux = e.vx + (e.dx || 0), L = 9 * k, v = Math.hypot(ux, e.vy) || 1;
        const ex = e.x + ux * S.fr, ey = e.y + e.vy * S.fr;      // a cámara lenta, entre dos pasos
        // Cerca del borde del círculo se desvanecen: el que sale por la derecha y
        // entra por la izquierda no aparece ni desaparece de golpe
        const dy = ey - G.cy, borde = Math.sqrt(Math.max(0, G.r * G.r - dy * dy)) - Math.abs(ex - G.cx);
        const op = Math.max(0, Math.min(1, (borde - 6 * k) / (44 * k)));
        if (op <= 0) return;
        forma(`M${ex - ux / v * L} ${ey - e.vy / v * L} L${ex} ${ey}`, { s: CF.elec, sw: 2, op: 0.35 * op, lc: 'round' });
        electron(ex, ey, 5 * Math.max(k, 0.8), false, op);
    });
    M.cat.forEach(c => cationMetal(c.x + (c.f < 2 ? M.def * M.d : 0), c.y, S.metal, q, 21 * k));
    if (S.deformar && M.def < 0.98) {
        const y = M.y0 + 0.5 * M.d, x = G.cx - 0.86 * G.r, L = 64 * k;
        [[INK, 8], [CF.cam, 4]].forEach(([c, w]) => forma(`M${x} ${y} h${L} M${x + L - 11 * k} ${y - 9 * k} l${11 * k} ${9 * k} l${-11 * k} ${9 * k}`, { s: c, sw: w, lc: 'round', lj: 'round' }));
    }
    if (S.conducir) {
        const fy = M.yB + 22 * k, w = 236 * k;
        pildora(G.cx - w / 2, fy - 15 * k, w, 30 * k, THEME.pillBg, CF.elec, 1.5);
        T(G.cx - 10 * k, fy + 4.5 * k, i18n.t('deriva lenta hacia el polo +'), { fs: 14.5 * Math.max(k, 0.85), c: THEME.fun ? CF.elec : THEME.accent, sys: true, w: 700, a: 'middle' });
        forma(`M${G.cx + 88 * k} ${fy} h${14 * k} M${G.cx + 96 * k} ${fy - 6 * k} l${7 * k} ${6 * k} l${-7 * k} ${6 * k}`, { s: CF.elec, sw: 2.4, lc: 'round' });
    }
}

// ── La celda (visor 3D) ─────────────────────────────────────────────
function escenaIonica() {
    const I = prepararIonico(); if (!I.estr) return null;
    if (I.escena) return I.escena;
    const s = I.estr, c3 = buildCrystal3D(s);
    let ext = null;
    const scene = {
        atoms: c3.ions.map(p => ({ x: p.x, y: p.y, z: p.z, sp: p.kind })),
        bonds: c3.bonds.map(([i, j]) => ({ i, j })),
        edges: c3.edges, radius: c3.radius,
        species: {
            cat: { sym: s.cat.sym, sup: supCarga(s.cat.charge).replace(/./g, ch => ({ '⁺': '+', '⁻': '−' }[ch] || String('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(ch)))), color: EL_COL[s.cat.sym][0], r: s.cat.radius * 0.55, label: 'catión' },
            an: { sym: s.an.sym, sup: supCarga(s.an.charge).replace(/./g, ch => ({ '⁺': '+', '⁻': '−' }[ch] || String('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(ch)))), color: EL_COL[s.an.sym][0], r: s.an.radius * 0.55, label: 'anión' },
        },
        legend: ['cat', 'an'], unit: 'ion', pitch: s.id === 'cdcl2' ? 0.12 : 0.38,
        ghosts(idx) {
            if (!ext) ext = buildCrystal3D(Object.assign({}, s, { range3D: s.range3D.map(r => [r[0] - 1, r[1] + 1]) }));
            const dMax = c3.dMin * 1.12;
            return sceneGhosts(scene, ext.ions.map(q => ({ x: q.x, y: q.y, z: q.z, sp: q.kind })), idx,
                (a, q) => q.sp !== a.sp && Math.hypot(q.x - a.x, q.y - a.y, q.z - a.z) <= dMax);
        },
    };
    I.escena = scene;
    return scene;
}
function escenaSolido(id) {
    const sc = buildCovalentScene(id);
    const col = { C: '#8a96a1', Si: EL_COL.Si[0], O: EL_COL.O[0] };
    Object.keys(sc.species).forEach(k => { sc.species[k].color = col[k] || sc.species[k].color; });
    return sc;
}
function asegurarEscena3D() {
    let sc = null, clave = '';
    if (S.modo === 'ionico' && Q.formado) { sc = escenaIonica(); clave = 'i' + (S.ion && S.ion.clave); }
    else if (S.modo === 'covalente' && S.solido) { clave = 's' + S.solido; if (S.clave3D !== clave) sc = escenaSolido(S.solido); }
    if (S.clave3D === clave) return;
    S.clave3D = clave;
    if (S.modo === 'covalente' && S.solido) {
        covCrystalId = S.solido;
        setCrystal3DScene(sc);
        initCovalentThermal();
        setCovalentVoltage(S.conducir);
    } else if (sc) setCrystal3DScene(sc);
    else crystal3DScene = null;
}
function dibujarCelda(G) {
    asegurarEscena3D();
    if (!crystal3DScene) return;
    VISTA3D.cx = G.cx; VISTA3D.cy = G.cy + 4 * G.k; VISTA3D.r = G.r * 1.1;
    crystal3DAutoRotate = false;      // el giro lo da escena.js en cada paso (sigue a la pausa y al ritmo)
    textFont(fuenteDib());
    limpiarP5();
    const yaw0 = crystal3DYaw;
    if (S.giro && !crystal3DDrag) crystal3DYaw += 0.0045 * S.fr;    // a cámara lenta, entre dos pasos
    drawCrystal3D();
    crystal3DYaw = yaw0;
    const k = G.k, sc = crystal3DScene;
    // Grafito con la pila: el 4.º electrón de cada C avanza por la lámina hacia el polo +
    if (S.modo === 'covalente' && S.conducir) {
        if (COVALENT_CRYSTALS[S.solido].conducts && covPhase() === 'solid') covElectrons.forEach(e => {
            if (e.to < 0) return;
            const a = crystal3DProj[e.from], b = crystal3DProj[e.to]; if (!a || !b) return;
            electron(a.sx + (b.sx - a.sx) * e.t, a.sy + (b.sy - a.sy) * e.t, 4.5 * Math.max(k, 0.85));
        });
        [['−', G.cx - G.r + 30 * k], ['+', G.cx + G.r - 30 * k]].forEach(([s, x]) => {
            forma(circ(x, G.cy, 16 * k), { f: s === '+' ? '#e5484d' : '#2c3138', s: INK, sw: 2 });
            T(x, G.cy + 6.5 * k, s, { fs: 20 * k, w: 700, a: 'middle', c: '#fff' });
        });
    }
    // Leyenda de las partículas y pista
    let x = G.cx - 120 * k; const y = G.cy - G.r + 44 * k;
    const ley = sc.legend.map(key => { const sp = sc.species[key]; return [sp.color, S.modo === 'ionico' ? ionTxt(sp.sym, key === 'cat' ? S.ion.estr.cat.charge : S.ion.estr.an.charge) : sp.sym]; });
    let w = 0; ley.forEach(([, t]) => { w += 30 * k + anchoT(t, { fs: 14 * Math.max(k, .85), w: 700 }) + 14 * k; });
    x = G.cx - w / 2;
    forma(R(x - 12 * k, y - 16 * k, w + 14 * k, 30 * k, 15 * k), { f: THEME.pillBg, op: 0.85 });
    ley.forEach(([c, t]) => { forma(circ(x + 8 * k, y - 1, 8 * k), { f: c, s: INK, sw: 1.5 }); textoFormula(x + 22 * k, y + 4.5 * k, t, { fs: 14 * Math.max(k, .85), w: 700, c: THEME.text }); x += 30 * k + anchoT(t, { fs: 14 * Math.max(k, .85), w: 700 }) + 14 * k; });
    if (!ESC_MOVIL) T(G.cx, G.cy + G.r - 84 * k, i18n.t(S.modo === 'ionico' ? 'Arrastra para girar · toca un ion para ver sus vecinos' : 'Arrastra para girar · toca un átomo para ver sus vecinos'), { fs: 12.5, a: 'middle', c: THEME.textDim, sys: true });
}
function vista3D() { return S.vista === 'celda' && ((S.modo === 'ionico' && Q.formado) || (S.modo === 'covalente' && !!S.solido)); }
