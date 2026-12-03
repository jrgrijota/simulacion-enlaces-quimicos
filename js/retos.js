// RETOS Y ÁLBUM DE COMPUESTOS de la escena. Lo común está en js/retos-comun.js.
// Cada compuesto del álbum se gana al formar su enlace en el círculo.
const ALBUM_IONICOS = ['NaCl', 'KCl', 'LiF', 'NaF', 'MgCl₂', 'CaCl₂', 'CaF₂', 'Na₂O', 'K₂O', 'CaO', 'MgO', 'LiH'];
const ALBUM_COVALENTES = ['HCl', 'HF', 'H₂O', 'H₂S', 'CO₂', 'CO', 'SO₂', 'HCN', 'OF₂', 'OCl₂', 'CS₂', 'N₂O'];
const fHTML = (f) => f.replace(/[₀-₉]/g, d => `<sub>${'₀₁₂₃₄₅₆₇₈₉'.indexOf(d)}</sub>`);
const RETOS = crearRetos({
    clave: 'simulaciencia-enlaces-retos',
    retos: [
        { id: 'sal',     txt: 'Forma la sal común: el cloruro de sodio, NaCl.' },
        { id: 'tres',    txt: 'Forma un compuesto iónico de tres iones.', pista: 'Prueba con MgCl₂ o con Na₂O.' },
        { id: 'so2',     txt: 'Monta el SO₂ con un enlace dativo.', pista: 'O, S, O: «Compartir» dos veces en O=S y «Dativo» en S→O.' },
        { id: 'romper',  txt: 'Rompe un cristal iónico y dobla un metal.', n: 2 },
        { id: 'grafito', txt: 'Enciende la bombilla con un no metal.', pista: 'Mira los sólidos covalentes.' },
    ],
    progreso: (r, d) => r.id === 'romper' ? ((d.hechos.romperSal ? 1 : 0) + (d.hechos.doblarMetal ? 1 : 0)) / 2 : (d.hechos[r.id] ? 1 : 0),
    album: {
        ids: [...ALBUM_IONICOS, ...ALBUM_COVALENTES],
        mini: (k, ok) => ({ txt: k, col: ALBUM_IONICOS.includes(k) ? '#ffd2bf' : '#c4ecd9', titulo: ok ? k : i18n.t('Sin conseguir') }),
        celda: (k, ok) => {
            const ion = ALBUM_IONICOS.includes(k);
            return { txt: ok ? k : '?', col: ion ? '#ffd2bf' : '#c4ecd9', nombre: ok ? fHTML(k) : '?', detalle: ion ? i18n.t('iónico') : i18n.t('covalente') };
        },
        nota: (nuevo) => nuevo ? i18n.t('¡Nuevo en el álbum: {f}!', { f: nuevo }) : i18n.t('Cada compuesto se gana al formar su enlace.'),
    },
});
