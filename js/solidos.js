// ═══════════════════════════════════════════════════════════════════
//  SÓLIDOS COVALENTES: CALENTAR Y CONDUCIR (la física de la versión anterior)
//  Criterio de Lindemann: un sólido funde cuando la vibración llega a ~10 %
//  de la distancia entre vecinas: amplitud = 0,1·d·√(T / T_cambio) (en K).
//  Por encima, las partículas se mueven al azar: en una red covalente se
//  estiran y rompen enlaces; en el cristal molecular se mueve la molécula
//  entera y sus enlaces no se rompen. Conduce solo el grafito: el 4.º
//  electrón de cada C avanza por los enlaces de la lámina hacia el polo +.
// ═══════════════════════════════════════════════════════════════════
let covCrystalId = 'diamond';
const COV_T_MIN = -200, COV_T_MAX = 4000;   // °C
let covTemp = 25, covThermal = null;
function covSliderToT(v) { return COV_T_MIN + (COV_T_MAX - COV_T_MIN) * (v / 1000) ** 2; }
function covTToSlider(T) { return 1000 * Math.sqrt((T - COV_T_MIN) / (COV_T_MAX - COV_T_MIN)); }
function fmtT(T) { return String(T).replace('-', '−') + ' °C'; }
function covInitialTemp(d) { return d.kind === 'molecular' ? -100 : 25; }

function initCovalentThermal() {
    const sc = crystal3DScene, d = COVALENT_CRYSTALS[covCrystalId];
    // Unidad que se mueve: la molécula (cristal molecular) o el átomo
    const groups = new Map();
    sc.atoms.forEach((p, i) => {
        const key = d.kind === 'molecular' ? 'm' + p.mol : 'a' + i;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(i);
        p.ox = p.oy = p.oz = 0;
    });
    const units = [...groups.values()].map(members => ({
        members,
        dx: 0, dy: 0, dz: 0, vx: 0, vy: 0, vz: 0,
        ph: [0, 1, 2].map(() => Math.random() * Math.PI * 2),
        w:  [0, 1, 2].map(() => 0.9 + Math.random() * 0.5),
    }));
    // Distancia de referencia: enlace covalente (red) o entre moléculas
    const ref = sc.bonds.filter(b => d.kind === 'molecular' ? b.weak : !b.weak);
    const dRef = Math.min(...ref.map(b => b.d0));
    covThermal = { units, dRef, t: 0 };
}

function covPhase() {
    const tr = COVALENT_CRYSTALS[covCrystalId].transition;
    if (covTemp < tr.T) return 'solid';
    return tr.verb === 'sublima' ? 'gas' : 'liquid';
}

function updateCovalentThermal() {
    if (!covThermal || !crystal3DScene) return;
    const sc = crystal3DScene;
    const tr = COVALENT_CRYSTALS[covCrystalId].transition;
    const ratio = (covTemp + 273.15) / (tr.T + 273.15);
    const amp   = 0.1 * covThermal.dRef * Math.sqrt(Math.max(ratio, 0));
    const phase = covPhase();
    const wall  = sc.radius * 1.05;
    covThermal.t += 0.12;
    const t = covThermal.t;

    for (const u of covThermal.units) {
        if (phase === 'solid') {
            // Vuelve a su posición en la red (recristaliza) y vibra
            u.vx = u.vy = u.vz = 0;
            u.dx *= 0.94; u.dy *= 0.94; u.dz *= 0.94;
        } else {
            // Movimiento al azar, más rápido cuanto más caliente
            const s = 0.035 * covThermal.dRef * Math.sqrt(ratio);
            u.vx = u.vx * 0.96 + (Math.random() - 0.5) * s;
            u.vy = u.vy * 0.96 + (Math.random() - 0.5) * s;
            u.vz = u.vz * 0.96 + (Math.random() - 0.5) * s;
            const pa = sc.atoms[u.members[0]];
            if (phase === 'gas') {
                // Gas: las partículas escapan hacia fuera
                const r = Math.hypot(pa.x, pa.y, pa.z) || 1;
                const k = 0.0012 * covThermal.dRef;
                u.vx += pa.x / r * k; u.vy += pa.y / r * k; u.vz += pa.z / r * k;
            }
            u.dx += u.vx; u.dy += u.vy; u.dz += u.vz;
            if (phase === 'liquid') {
                // Líquido: siguen juntas (pared blanda)
                const x = pa.x + u.dx, y = pa.y + u.dy, z = pa.z + u.dz;
                const r = Math.hypot(x, y, z);
                if (r > wall) {
                    const k = (r - wall) / r * 0.2;
                    u.dx -= x * k; u.dy -= y * k; u.dz -= z * k;
                    u.vx *= 0.5; u.vy *= 0.5; u.vz *= 0.5;
                }
            }
        }
        // Las partículas de gas que se alejan mucho dejan de dibujarse
        const p0 = sc.atoms[u.members[0]];
        const far = phase === 'gas' &&
            Math.hypot(p0.x + u.dx, p0.y + u.dy, p0.z + u.dz) > sc.radius * 2.6;
        const vx = amp * Math.sin(t * u.w[0] + u.ph[0]);
        const vy = amp * Math.sin(t * u.w[1] + u.ph[1]);
        const vz = amp * Math.sin(t * u.w[2] + u.ph[2]);
        for (const i of u.members) {
            const p = sc.atoms[i];
            p.ox = u.dx + vx; p.oy = u.dy + vy; p.oz = u.dz + vz;
            p.hidden = far;
        }
    }
}

let covVoltage = false, covElectrons = [], covAdj = null;
const COV_E_COUNT = 28;

function _covBuildAdj() {
    const sc = crystal3DScene;
    covAdj = sc.atoms.map(() => []);
    for (const b of sc.bonds) {
        if (b.weak) continue;
        covAdj[b.i].push(b.j);
        covAdj[b.j].push(b.i);
    }
}

function _covSpawnElectron() {
    const sc = crystal3DScene;
    const xs = sc.atoms.map(p => p.x);
    const xMin = Math.min(...xs), xMax = Math.max(...xs);
    const cands = sc.atoms.map((p, i) => i)
        .filter(i => covAdj[i].length && sc.atoms[i].x < xMin + (xMax - xMin) * 0.3);
    const from = cands[Math.floor(Math.random() * cands.length)];
    return { from, to: _covNextAtom(from, -1), t: Math.random() };
}

function _covNextAtom(at, prev) {
    const sc = crystal3DScene;
    const opts = covAdj[at].filter(j => j !== prev);
    if (!opts.length) return -1;
    const w = opts.map(j => Math.max(0, sc.atoms[j].x - sc.atoms[at].x) + 0.15);
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let k = 0; k < opts.length; k++) { r -= w[k]; if (r <= 0) return opts[k]; }
    return opts[opts.length - 1];
}

function updateCovalentElectrons() {
    if (!covVoltage || !covElectrons.length || covPhase() !== 'solid') return;
    for (let k = 0; k < covElectrons.length; k++) {
        const e = covElectrons[k];
        if (e.to < 0) { covElectrons[k] = _covSpawnElectron(); continue; }
        e.t += 0.05;
        if (e.t >= 1) {
            const next = _covNextAtom(e.to, e.from);
            // Llega al borde de la región (polo +): vuelve a entrar por el −
            if (next < 0) { covElectrons[k] = _covSpawnElectron(); continue; }
            e.from = e.to; e.to = next; e.t -= 1;
        }
    }
}

function setCovalentVoltage(on) {
    covVoltage = on;
    covElectrons = [];
    if (on && COVALENT_CRYSTALS[covCrystalId].conducts) {
        _covBuildAdj();
        for (let k = 0; k < COV_E_COUNT; k++) covElectrons.push(_covSpawnElectron());
    }
}
