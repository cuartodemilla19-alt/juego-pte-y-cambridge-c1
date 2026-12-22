{
// Motor común de los juegos de inglés. El contenido (CFG, TAREAS, BANCO, VOCAB, dibujos) llega en contenido.js.
const $ = s => document.querySelector(s), vista = $("#vista"), ses = $("#sesion"), dlg = $("#dlg");
const VMAX = 5, REGEN = 20 * 60e3, CLAVE = CFG.clave, DIAMS = 864e5;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt() + ";");
const mezcla = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const f2 = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const dia = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return f2(d); };
const fechaN = s => { const [a, m, d] = s.split("-").map(Number); return Math.round(Date.UTC(a, m - 1, d) / DIAMS); };
const mmss = s => (s = Math.max(0, Math.round(s)), Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"));
const media = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
let tAv; const avisa = t => { const a = $("#aviso"); a.textContent = t; clearTimeout(tAv); tAv = setTimeout(() => a.textContent = "", 3200); };
const mascota = (h = "normal", c = "") => `<svg class="mascota ${c}" viewBox="0 0 160 192" aria-hidden="true">${MASCOTA(h)}</svg>`;

// ---------- Índices. Un ejercicio se llama "tarea-n"; los creados con Claude, "tarea-gxxxx" ----------
const ITEM = {}, HAB = CFG.habilidades, tarea = id => TAREAS[id.slice(0, id.indexOf("-"))];
for (const k in TAREAS) { TAREAS[k].id = k; (BANCO[k] || []).forEach((x, i) => ITEM[k + "-" + i] = { ...x, id: k + "-" + i }); }
VOCAB.forEach((v, i) => { const [w, es, fr] = v.split("|"); ITEM["voc-" + i] = { id: "voc-" + i, w, qs: [{ q: fr, sub: es, voc: 1, o: [w], a: 0, x: `${w}: ${es}.` }] }; });
const idsDe = k => Object.keys(ITEM).filter(x => tarea(x)?.id === k), fijos = k => idsDe(k).filter(x => !x.includes("-g"));
const NIV = k => { const a = fijos(k), n = TAREAS[k].lote || 2, r = []; for (let i = 0; i < a.length; i += n) r.push(a.slice(i, i + n)); return r; };

// ---------- Estado de cada usuario ----------
// ev: [minuto, ejercicio, nota 0-100, repetido 0/1] · vistas[id] = [mejor nota, intentos, última vez superado 0/1] · fallos[id] = {c: caja, d: día}
const COL = ["#1f55d6", "#c22560", "#00756f", "#b8480c", "#23262f", "#7a5200"], FECHA = /^\d{4}-\d\d-\d\d$/;
const vacio = () => ({ v: 1, epoca: 0, t: 0, xp: 0, dias: {}, racha: 0, ult: "", vidas: VMAX, tv: 0, hechas: {}, vistas: {}, fallos: {}, exs: [], meta: 40, obj: CFG.objetivo, fecha: "", sinVidas: false, sonido: true, combo: 0, logros: [], ev: [], est: {} });
const limpia = x => {
  const e = vacio(), n = (v, d = 0) => Number.isFinite(+v) ? Math.max(0, +v) : d; x = x || {};
  for (const k of ["epoca", "t", "xp", "racha", "tv", "combo"]) e[k] = n(x[k]);
  e.vidas = Math.min(VMAX, n(x.vidas ?? VMAX, VMAX)); e.meta = n(x.meta, 40) || 40; if (CFG.objetivos.some(o => o[0] === +x.obj)) e.obj = +x.obj;
  for (const k of ["ult", "fecha"]) if (FECHA.test(x[k])) e[k] = x[k];
  e.sinVidas = !!x.sinVidas; e.sonido = x.sonido !== false;
  for (const c of ["dias", "est"]) for (const k in x[c]) if (FECHA.test(k)) e[c][k] = n(x[c][k]);
  for (const k in x.hechas) if (/^\w+-\d+$/.test(k) && tarea(k)) e.hechas[k] = Math.min(3, n(x.hechas[k]));
  for (const k in x.vistas) if (tarea(k) && Array.isArray(x.vistas[k])) e.vistas[k] = [Math.min(100, n(x.vistas[k][0])), n(x.vistas[k][1]), x.vistas[k][2] ? 1 : 0];
  for (const k in x.fallos) if (tarea(k) && x.fallos[k]) e.fallos[k] = { c: Math.min(3, n(x.fallos[k].c)), d: String(x.fallos[k].d).slice(0, 10) };
  if (Array.isArray(x.exs)) e.exs = x.exs.slice(-20).map(r => ({ f: String(r.f).slice(0, 10), m: String(r.m).slice(0, 40), pts: n(r.pts), full: r.full ? 1 : 0, h: Object.fromEntries(Object.keys(HAB).filter(h => r.h?.[h]).map(h => [h, n(r.h[h])])) }));
  if (Array.isArray(x.ev)) e.ev = x.ev.filter(v => typeof v === "string" && tarea(v.split("|")[1] || "")).slice(-700);
  if (Array.isArray(x.logros)) e.logros = LOGROS.map(l => l[0]).filter(k => x.logros.includes(k));
  return e;
};
const une = (a, b) => { // junta lo de este navegador con lo de la nube sin perder avance
  if (a.epoca !== b.epoca) return a.epoca > b.epoca ? a : b;
  const [n, o] = a.t >= b.t ? [a, b] : [b, a], r = structuredClone(n);
  r.xp = Math.max(a.xp, b.xp); r.combo = Math.max(a.combo, b.combo);
  for (const c of ["hechas", "dias"]) for (const k in o[c]) r[c][k] = Math.max(r[c][k] || 0, o[c][k]);
  for (const k in o.vistas) if (!r.vistas[k] || r.vistas[k][1] < o.vistas[k][1]) r.vistas[k] = o.vistas[k];
  r.ev = [...new Set([...a.ev, ...b.ev])].sort((x, y) => parseInt(x) - parseInt(y)).slice(-700); for (const k in o.est) r.est[k] ??= o.est[k];
  if (o.exs.length > r.exs.length) r.exs = o.exs;
  r.logros = [...new Set([...a.logros, ...b.logros])];
  return r;
};
const dominados = () => Object.values(E.vistas).filter(v => v[2]).length, tocadas = () => new Set(E.ev.map(v => tarea(v.split("|")[1]).id));
const LOGROS = [
  ["paso", "Primer paso", "Completa un nivel", () => Object.keys(E.hechas).length],
  ["r3", "Constante", "Racha de 3 días", () => racha() >= 3],
  ["r7", "Imparable", "Racha de 7 días", () => racha() >= 7],
  ["r30", "Hábito de hierro", "Racha de 30 días", () => racha() >= 30],
  ["c10", "En llamas", "10 ejercicios seguidos bien", () => E.combo >= 10],
  ["todo", "Sin sorpresas", "Prueba todas las tareas del examen", () => Object.keys(TAREAS).filter(k => k !== "voc").every(k => tocadas().has(k))],
  ["voz", "Pierde el miedo", "Haz 20 ejercicios de Speaking", () => E.ev.filter(v => TAREAS[v.split("|")[1].split("-")[0]].h.S).length >= 20],
  ["pluma", "Buena pluma", "80 o más en un texto escrito", () => E.ev.some(v => { const [, id, n] = v.split("|"); return tarea(id).tipo === "open" && tarea(id).h.W && n >= 80; })],
  ["v30", "Vocabulario vivo", "Domina 30 expresiones", () => Object.keys(E.vistas).filter(k => k.startsWith("voc-") && E.vistas[k][2]).length >= 30],
  ["sim", "Ensayo general", "Termina un simulacro completo", () => E.exs.some(x => x.full)],
  ["obj", "Meta tocada", "Tu estimación llega a tu objetivo", () => { const e = estima(); return e.hay && e.pts >= E.obj; }],
  ["d100", "Centenario", "Domina 100 ejercicios", () => dominados() >= 100]
];

