// ============================================================
// VISOR 3D DE CRISTALES
// ------------------------------------------------------------
// Proyección en perspectiva dibujada sobre el canvas 2D de p5
// (sin WEBGL): esferas sombreadas ordenadas por profundidad,
// enlaces y aristas de la celda. Se gira arrastrando; un clic
// en una partícula resalta su entorno.
//
// El visor dibuja una "escena" genérica:
//   atoms   [{ x, y, z, sp, ox?, oy?, oz?, hidden? }]  (Å; z vertical;
//           o* = desplazamiento opcional, p. ej. vibración térmica;
//           hidden: no se dibuja, p. ej. una partícula de gas que se aleja)
//   bonds   [{ i, j, d0, weak? }]   weak: unión débil (discontinua)
//   edges   [[p, q]]                aristas de la celda
//   species { clave: { sym, sup, color, r, label } }  r: radio dibujado (Å)
//   legend  [claves]   unit: 'ion' | 'átomo'   pitch: inclinación inicial
//   radius  radio de la región   ghosts(i): vecinos fuera de la región
// Lo usan el enlace iónico (red cristalina) y el covalente
// (cristales covalentes y moleculares).
// ============================================================

let crystal3DScene      = null;
let crystal3DYaw        = -0.55;
let crystal3DPitch      = 0.38;
let crystal3DAutoRotate = true;
let crystal3DDrag       = null;   // { x, y, moved } mientras se arrastra
let crystal3DSelected   = -1;     // partícula resaltada (-1: ninguna)
let crystal3DGhosts     = [];     // vecinos de la resaltada fuera de la región
let crystal3DProj       = [];     // proyección del último fotograma (para clics)
let crystal3DCam        = null;   // cámara del último fotograma
let elChkAutoRotate     = null;

function setCrystal3DScene(scene) {
    crystal3DScene    = scene;
    crystal3DYaw      = -0.55;
    crystal3DPitch    = scene.pitch !== undefined ? scene.pitch : 0.38;
    crystal3DSelected = -1;
    crystal3DGhosts   = [];
    crystal3DProj     = [];
    crystal3DDrag     = null;
}

// Carga como superíndice Unicode: 2 → ²⁺, -1 → ⁻
function chargeSuperscript(q) {
    const abs = Math.abs(q);
    return (abs > 1 ? '⁰¹²³⁴⁵⁶⁷⁸⁹'[abs] : '') + (q > 0 ? '⁺' : '⁻');
}

// ── Proyección ────────────────────────────────────────────────
function _crystal3DCamera() {
    const sc = crystal3DScene;
    let rMax = 0;
    for (const k in sc.species) rMax = Math.max(rMax, sc.species[k].r);
    const ext   = sc.radius + rMax;
    const D     = ext * 4;                       // distancia de la cámara
    const V     = VISTA3D;                       // círculo del modelo (escena.js)
    const avail = V.r * 1.62;
    return {
        cx: V.cx,
        cy: V.cy,
        scale: (avail / (2 * ext)) * (D - ext) / D, // el punto más cercano cabe
        D,
        cy_: cos(crystal3DYaw), sy_: sin(crystal3DYaw),
        cp: cos(crystal3DPitch), sp: sin(crystal3DPitch),
    };
}
// Círculo del modelo donde se dibuja la celda (lo fija escena.js)
let VISTA3D = { cx: 0, cy: 0, r: 200 };
// Colores de las líneas según el fondo del modelo (claro u oscuro)
function _lineas3D() { return THEME.fun === true && THEME.modelBg === '#111e2a' || THEME.modelBg === '#000000' ? [203, 213, 225] : [60, 80, 100]; }

// x, y, z (Å; z vertical) → { sx, sy, depth, f }
function _crystal3DProject(x, y, z, cam) {
    const x1 = x * cam.cy_ - y * cam.sy_;
    const y1 = x * cam.sy_ + y * cam.cy_;
    const depth = y1 * cam.cp + z * cam.sp;     // > 0: más lejos
    const up    = z * cam.cp - y1 * cam.sp;
    const f     = cam.D / (cam.D + depth);
    return { sx: cam.cx + x1 * cam.scale * f, sy: cam.cy - up * cam.scale * f, depth, f };
}

function _atomPos(p) {
    return [p.x + (p.ox || 0), p.y + (p.oy || 0), p.z + (p.oz || 0)];
}

// ── Bucle de dibujo ───────────────────────────────────────────
function drawCrystal3D() {
    const sc = crystal3DScene;
    if (!sc) return;
    if (crystal3DAutoRotate && !crystal3DDrag) crystal3DYaw += 0.0045;

    const cam   = crystal3DCam = _crystal3DCamera();
    const atoms = sc.atoms;
    const ext   = sc.radius;
    crystal3DProj = atoms.map(p => { const [x, y, z] = _atomPos(p); return _crystal3DProject(x, y, z, cam); });

    // Entorno resaltado: la partícula elegida y sus vecinas (enlaces fuertes)
    const hasSel = crystal3DSelected >= 0;
    const inEnv  = new Set();
    if (hasSel) {
        inEnv.add(crystal3DSelected);
        for (const b of sc.bonds) {
            if (b.weak) continue;
            if (b.i === crystal3DSelected) inEnv.add(b.j);
            if (b.j === crystal3DSelected) inEnv.add(b.i);
        }
    }
    // Atenuación por profundidad (las partículas del fondo se ven más apagadas)
    const shade = d => map(d, -ext, ext, 1, 0.45, true);

    // Aristas de la celda (detrás de todo, discontinuas)
    const LC = _lineas3D(), ctx = drawingContext;
    ctx.save();
    ctx.strokeStyle = _rgba(LC, 70 / 255); ctx.lineWidth = 1.2; ctx.lineCap = 'round';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    for (const [a, b] of sc.edges) {
        const pa = _crystal3DProject(a[0], a[1], a[2], cam);
        const pb = _crystal3DProject(b[0], b[1], b[2], cam);
        ctx.moveTo(pa.sx, pa.sy); ctx.lineTo(pb.sx, pb.sy);
    }
    ctx.stroke();
    ctx.restore();

    // Enlaces y esferas, del fondo hacia delante
    const items = [];
    // Visible: no oculta y delante de la cámara
    const vis = i => !atoms[i].hidden && crystal3DProj[i].f > 0.2;
    for (const b of sc.bonds) {
        if (!vis(b.i) || !vis(b.j)) continue;
        // Un enlace estirado se debilita y acaba desapareciendo (se rompe)
        let k = 1;
        if (b.d0 && (atoms[b.i].ox !== undefined || atoms[b.j].ox !== undefined)) {
            const pa = _atomPos(atoms[b.i]), pb = _atomPos(atoms[b.j]);
            const s = Math.hypot(pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2]) / b.d0;
            k = constrain(map(s, 1.12, 1.4, 1, 0), 0, 1);
        }
        if (k <= 0) continue;
        items.push({ type: 'bond', b, k, depth: (crystal3DProj[b.i].depth + crystal3DProj[b.j].depth) / 2 + 0.01 });
    }
    for (let i = 0; i < atoms.length; i++) if (vis(i)) items.push({ type: 'atom', i, depth: crystal3DProj[i].depth });
    for (const g of crystal3DGhosts) {
        items.push({ type: 'ghost', g, p: _crystal3DProject(g.x, g.y, g.z, cam), depth: 0 });
        items[items.length - 1].depth = items[items.length - 1].p.depth;
    }
    items.sort((a, b) => b.depth - a.depth);

    const selP = hasSel ? crystal3DProj[crystal3DSelected] : null;
    ctx.save();
    ctx.lineCap = 'round';
    for (const it of items) {
        if (it.type === 'bond') {
            const { b } = it;
            const pa = crystal3DProj[b.i], pb = crystal3DProj[b.j];
            const lit = hasSel && !b.weak && (b.i === crystal3DSelected || b.j === crystal3DSelected);
            const k = shade(it.depth) * it.k;
            if (b.weak) {
                _lin3D(pa, pb, LC, (hasSel ? 25 : 90) * k, 1.2 * pa.f, [3, 4]);
            } else if (lit) {
                _bondLine(pa, pb, b.double, [251, 191, 36], 230 * it.k, 3.2 * pa.f);
            } else {
                _bondLine(pa, pb, b.double, LC, (hasSel ? 40 : 150) * k, 2.4 * pa.f);
            }
        } else if (it.type === 'ghost') {
            _lin3D(selP, it.p, [251, 191, 36], 200, 3.2 * it.p.f);
            _drawCrystal3DSphere(it.p, it.g.sp, 0.9, 0.35, true);
        } else {
            const dim = hasSel && !inEnv.has(it.i) ? 0.18 : 1;
            _drawCrystal3DSphere(crystal3DProj[it.i], atoms[it.i].sp, shade(it.depth), dim, false);
        }
    }
    ctx.restore();

    // Anillo sobre la partícula elegida
    if (hasSel) {
        const r = sc.species[atoms[crystal3DSelected].sp].r * cam.scale * selP.f;
        ctx.save();
        ctx.strokeStyle = 'rgba(251,191,36,' + (220 / 255).toFixed(3) + ')'; ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.arc(selP.sx, selP.sy, r + 6, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
    }
    // Lo dibujado con el contexto 2D directamente: p5 debe volver a poner sus colores
    if (typeof limpiarP5 === 'function') limpiarP5();
}

// Colores y anchos de texto que no cambian entre fotogramas
const _COLORES3D = new Map();
function _rgba(c, a) { return `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`; }
function _colorEsp(css) {
    let c = _COLORES3D.get(css);
    if (!c) { const col = color(css); c = [red(col), green(col), blue(col)]; _COLORES3D.set(css, c); }
    return c;
}
// Línea con el contexto 2D (alfa en 0..255, como en p5)
function _lin3D(pa, pb, c, a255, w, dash, dx = 0, dy = 0) {
    const ctx = drawingContext;
    ctx.strokeStyle = _rgba(c, Math.max(0, Math.min(1, a255 / 255))); ctx.lineWidth = w;
    ctx.setLineDash(dash || []);
    ctx.beginPath(); ctx.moveTo(pa.sx + dx, pa.sy + dy); ctx.lineTo(pb.sx + dx, pb.sy + dy); ctx.stroke();
}

// Enlace simple o doble (dos líneas paralelas en pantalla)
function _bondLine(pa, pb, double, c, a255, w) {
    if (!double) { _lin3D(pa, pb, c, a255, w); return; }
    const dx = pb.sx - pa.sx, dy = pb.sy - pa.sy, L = Math.hypot(dx, dy) || 1;
    const o = 2.6 * pa.f, nx = -dy / L * o, ny = dx / L * o;
    const ctx = drawingContext;
    ctx.strokeStyle = _rgba(c, Math.max(0, Math.min(1, a255 / 255))); ctx.lineWidth = w; ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(pa.sx + nx, pa.sy + ny); ctx.lineTo(pb.sx + nx, pb.sy + ny);
    ctx.moveTo(pa.sx - nx, pa.sy - ny); ctx.lineTo(pb.sx - nx, pb.sy - ny);
    ctx.stroke();
}

// Esfera sombreada: gradiente radial y contorno
function _pintarEsfera(ctx, x, y, r, c, light, alphaK, lw) {
    const [cR, cG, cB] = c;
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r);
    const L = (v, k) => Math.round(Math.min(255, v * k));
    g.addColorStop(0,    `rgba(${L(cR + 90, light)},${L(cG + 90, light)},${L(cB + 90, light)},${alphaK})`);
    g.addColorStop(0.55, `rgba(${L(cR, light)},${L(cG, light)},${L(cB, light)},${alphaK})`);
    g.addColorStop(1,    `rgba(${L(cR * 0.45, light)},${L(cG * 0.45, light)},${L(cB * 0.45, light)},${alphaK})`);
    ctx.setLineDash([]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(7,26,43,${0.85 * alphaK})`; ctx.lineWidth = lw; ctx.stroke();
}
// Imágenes de esfera por especie, radio (en escalones, en píxeles del dispositivo), luz (en
// pasos de 1/32) y opacidad: pintar un gradiente por esfera y fotograma era lo más caro de la celda
const _ESFERAS = new Map(), _ESCALONES = [6, 9, 13, 18, 26, 36, 50, 64];
let _densEsferas = 0;
function _spriteEsfera(css, c, light, alphaK, rd) {
    const d = pixelDensity();
    if (d !== _densEsferas) { _ESFERAS.clear(); _densEsferas = d; }
    const b = _ESCALONES.find(v => v >= rd - 0.5);
    if (!b) return null;
    const lq = Math.round(light * 32) / 32, aq = Math.round(alphaK * 100) / 100, clave = css + '|' + b + '|' + lq + '|' + aq;
    let sp = _ESFERAS.get(clave);
    if (!sp) {
        if (_ESFERAS.size > 800) _ESFERAS.clear();
        const N = 2 * (b + 2), cv = document.createElement('canvas');
        cv.width = cv.height = N;
        const g = cv.getContext('2d');
        _pintarEsfera(g, N / 2, N / 2, b, c, lq, aq, Math.max(1, b * 0.09));
        sp = { cv, b };
        _ESFERAS.set(clave, sp);
    }
    return sp;
}

function _drawCrystal3DSphere(p, spKey, light, alphaK, ghost) {
    const sp  = crystal3DScene.species[spKey];
    const [cR, cG, cB] = _colorEsp(sp.color);
    const r  = sp.r * crystal3DCam.scale * p.f;
    const a  = 255 * alphaK;

    if (ghost) {
        // Vecino fuera de la región: esfera translúcida con borde discontinuo
        const cg = drawingContext;
        cg.fillStyle = `rgba(${cR},${cG},${cB},${(70 / 255).toFixed(3)})`;
        cg.strokeStyle = `rgba(${cR},${cG},${cB},${(200 / 255).toFixed(3)})`;
        cg.lineWidth = 1.2; cg.setLineDash([3, 3]);
        cg.beginPath(); cg.arc(p.sx, p.sy, r, 0, Math.PI * 2); cg.fill(); cg.stroke();
        cg.setLineDash([]);
        return;
    }

    // Esfera con brillo (gradiente radial): se dibuja como una imagen ya preparada
    const ctx = drawingContext;
    const sprite = _spriteEsfera(sp.color, [cR, cG, cB], light, alphaK, r * pixelDensity());
    if (sprite) {
        const q = sprite.cv.width / 2 * r / sprite.b;
        ctx.drawImage(sprite.cv, p.sx - q, p.sy - q, 2 * q, 2 * q);
    } else {
        _pintarEsfera(ctx, p.sx, p.sy, r, [cR, cG, cB], light, alphaK, Math.max(1, r * 0.09));
    }

    // Símbolo (y carga) si la esfera es suficientemente grande
    if (r >= 11 && alphaK > 0.5) {
        const symSz = Math.round(constrain(r * 0.62, 9, 16) * 2) / 2, aF = a * min(1, light + 0.2) / 255;
        const tx = _spriteTexto(sp, symSz, aF);
        ctx.drawImage(tx.cv, p.sx - tx.w / 2, p.sy - tx.h / 2, tx.w, tx.h);
    }
}
// Símbolo (con su carga en superíndice) ya dibujado, por especie, tamaño (de medio en medio) y opacidad
function _spriteTexto(sp, symSz, aF) {
    const d = pixelDensity();
    if (d !== _densEsferas) { _ESFERAS.clear(); _densEsferas = d; }
    const aq = Math.round(aF * 32) / 32, clave = 'T|' + sp.sym + '|' + (sp.sup || '') + '|' + symSz + '|' + aq + '|' + fuenteDib();
    let t = _ESFERAS.get(clave);
    if (!t) {
        if (_ESFERAS.size > 800) _ESFERAS.clear();
        const supSz = symSz * 0.68, fam = fuenteDib(), cv = document.createElement('canvas');
        let g = cv.getContext('2d');
        g.font = `bold ${symSz}px ${fam}`; const symW = g.measureText(sp.sym).width;
        let supW = 0;
        if (sp.sup) { g.font = `bold ${supSz}px ${fam}`; supW = g.measureText(sp.sup).width; }
        const w = Math.ceil(symW + supW + (sp.sup ? 1 : 0)) + 4, h = Math.ceil(symSz * 1.8);
        cv.width = Math.ceil(w * d); cv.height = Math.ceil(h * d);
        g = cv.getContext('2d');
        g.scale(d, d);
        g.fillStyle = `rgba(15,23,42,${aq})`; g.textBaseline = 'middle'; g.textAlign = 'left';
        const x0 = (w - (symW + supW + (sp.sup ? 1 : 0))) / 2;
        g.font = `bold ${symSz}px ${fam}`; g.fillText(sp.sym, x0, h / 2);
        if (sp.sup) { g.font = `bold ${supSz}px ${fam}`; g.fillText(sp.sup, x0 + symW + 1, h / 2 - symSz * 0.32); }
        t = { cv, w: cv.width / d, h: cv.height / d };
        _ESFERAS.set(clave, t);
    }
    return t;
}

// ── Selección del entorno ─────────────────────────────────────
function _crystal3DPick(mx, my) {
    const sc = crystal3DScene;
    const cam = crystal3DCam || _crystal3DCamera();
    let best = -1, bestDepth = Infinity;
    for (let i = 0; i < crystal3DProj.length; i++) {
        const p = crystal3DProj[i];
        const r = sc.species[sc.atoms[i].sp].r * cam.scale * p.f;
        if (dist(mx, my, p.sx, p.sy) <= max(r, 6) && p.depth < bestDepth) { best = i; bestDepth = p.depth; }
    }
    return best;
}

function selectCrystal3DAtom(idx) {
    crystal3DSelected = idx;
    crystal3DGhosts   = [];
    if (idx < 0 || !crystal3DScene || !crystal3DScene.ghosts) return;
    crystal3DGhosts = crystal3DScene.ghosts(idx);
}

// Vecinos de atoms[idx] que no están en la región dibujada, buscados en una
// versión ampliada de la red (para ver el índice de coordinación completo)
function sceneGhosts(scene, extAtoms, idx, isNeighbor) {
    const sel = scene.atoms[idx];
    const out = [];
    for (const q of extAtoms) {
        if (!isNeighbor(sel, q)) continue;
        const shown = scene.atoms.some(p => Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) < 1e-3);
        if (!shown) out.push(q);
    }
    return out;
}

// ── Interacción (la llama escena.js con las coordenadas del lienzo) ──
function crystal3DActive() { return !!crystal3DScene && typeof vista3D === 'function' && vista3D(); }
function crystal3DMousePressed(x, y) {
    if (!crystal3DActive()) return false;
    const V = VISTA3D;
    if (Math.hypot(x - V.cx, y - V.cy) > V.r) return false;
    crystal3DDrag = { x, y, moved: false };
    return true;
}
function crystal3DMouseDragged(x, y) {
    if (!crystal3DDrag) return false;
    const dx = x - crystal3DDrag.x, dy = y - crystal3DDrag.y;
    if (!crystal3DDrag.moved && abs(dx) + abs(dy) < 4) return true;
    crystal3DDrag.moved = true;
    crystal3DYaw  += dx * 0.01;
    crystal3DPitch = constrain(crystal3DPitch + dy * 0.01, -1.45, 1.45);
    crystal3DDrag.x = x; crystal3DDrag.y = y;
    crystal3DAutoRotate = false;
    return true;
}
function crystal3DMouseReleased(x, y) {
    if (!crystal3DDrag) return;
    const wasClick = !crystal3DDrag.moved;
    crystal3DDrag = null;
    if (wasClick) selectCrystal3DAtom(_crystal3DPick(x, y));
}
