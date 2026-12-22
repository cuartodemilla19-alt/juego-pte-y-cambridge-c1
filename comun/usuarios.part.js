// ---------- Usuarios: cada uno con su estado, en este navegador y en la cuenta de Claude ----------
const MEM = {}, LS = {
  lee(k) { try { return JSON.parse(localStorage.getItem(k)) ?? MEM[k] ?? null; } catch { return MEM[k] ?? null; } },
  pon(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { MEM[k] = structuredClone(v); } },
  quita(k) { delete MEM[k]; try { localStorage.removeItem(k); } catch {} }
};
const idOk = x => typeof x === "string" && /^[\w-]{1,40}$/.test(x), KS = id => CLAVE + "-u-" + id;
const ficha = (id, x) => ({ id, n: String(x.n || "Mi perfil").trim().slice(0, 20) || "Mi perfil", c: COL[x.c] ? +x.c : 0, pin: /^[0-9a-f]{1,8}$/.test(x.pin) ? x.pin : "", t: +x.t || 0 });
const U = { lista: [], cur: "", borr: [] };
{ const g = LS.lee(CLAVE + "-usuarios"); if (g) { U.lista = (g.lista || []).filter(u => idOk(u?.id)).map(u => ficha(u.id, u)); U.cur = g.cur || ""; U.borr = (g.borr || []).filter(idOk); } }
const guardaU = () => LS.pon(CLAVE + "-usuarios", U), estado = id => id === U.cur ? E : limpia(LS.lee(KS(id))), yo = () => U.lista.find(u => u.id === U.cur);
let E = vacio(); if (yo()) E = limpia(LS.lee(KS(U.cur))); else U.cur = ""; guardaU();
let S = null, nube = null, primera = true, enviando = false, tS = 0, estadoNube = "Guardado solo en este navegador.";
const cola = new Set(), dice = t => { estadoNube = t; const n = $("#nube"); if (n) n.textContent = t; };
const guarda = () => { if (!yo()) return; E.t = Date.now(); LS.pon(KS(U.cur), E); sube(U.cur); };
const sube = (id, ya) => { cola.add(id); if (!nube || primera) return; clearTimeout(tS); ya ? envia() : tS = setTimeout(envia, 700); };
async function envia() { // un envío cada vez
  if (enviando || !nube) return; enviando = true;
  while (cola.size) {
    const id = [...cola][0], u = U.lista.find(x => x.id === id); cola.delete(id);
    try { await nube.doc(id).set(u ? { v: 2, pid: id, n: u.n, c: u.c, pin: u.pin, t: u.t, e: structuredClone(estado(id)) } : { v: 2, pid: id, borrado: true, t: Date.now() }); dice("Guardado en tu cuenta de Claude."); }
    catch { cola.add(id); dice("No se pudo guardar en tu cuenta. Queda en este navegador y se reintenta con tu próximo avance."); break; }
  }
  enviando = false;
}
document.addEventListener("visibilitychange", () => { if (document.hidden && cola.size && !primera) envia(); });
function llega(snap) {
  if (snap.metadata?.fromCache) return;
  const vistos = new Set(); let cambio = false;
  for (const d of snap.docs) {
    const x = d.data() || {}, id = d.id || x.pid || "progreso"; if (!idOk(id)) continue; vistos.add(id);
    const i = U.lista.findIndex(u => u.id === id);
    if (x.borrado) { U.borr = U.borr.filter(b => b !== id); if (i >= 0) { U.lista.splice(i, 1); LS.quita(KS(id)); cambio = true; if (U.cur === id) { U.cur = ""; E = vacio(); if (S) cierra(); quien("lista"); } } continue; }
    if (U.borr.includes(id)) { sube(id); continue; }
    const r = ficha(id, x), re = limpia(x.e || x);
    if (i < 0) { U.lista.push(r); LS.pon(KS(id), re); cambio = true; if (!x.e) sube(id); continue; }
    const l = U.lista[i], le = estado(id), m = limpia(une(le, re));
    if (r.t > l.t) { Object.assign(l, r); cambio = true; }
    if (JSON.stringify(m) !== JSON.stringify(le)) { if (id === U.cur) E = m; LS.pon(KS(id), m); cambio = true; }
    if (!x.e || l.t > r.t || le.t > re.t) sube(id);
  }
  U.lista.forEach(u => { if (!vistos.has(u.id)) sube(u.id); }); U.borr.forEach(id => { if (!vistos.has(id)) U.borr = U.borr.filter(b => b !== id); });
  guardaU(); const p1 = primera; primera = false; dice("Guardado en tu cuenta de Claude."); if (cola.size) sube([...cola][0]);
  if (!U.cur && p1 && U.lista.length === 1 && !U.lista[0].pin && !$("#qNom")?.value) return entra(U.lista[0].id);
  if (!$("#quien").hidden && (p1 || cambio) && vQ !== "pin" && !$("#qNom")?.value) quien(U.lista.length ? "lista" : "nuevo");
  if (cambio && !S && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)) pinta();
}
async function conecta() {
  try {
    const [db, user] = await Promise.all([claude.use("db"), claude.use("user")]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    nube = db.collection("data/users/" + id); if (!nube.doc) { const c = nube; nube = { doc: k => db.doc("data/users/" + id + "/" + k), onSnapshot: (a, b) => c.onSnapshot(a, b) }; }
    nube.onSnapshot(llega, () => dice("No se pudo conectar con tu cuenta. Queda en este navegador."));
  } catch {}
}
const pinH = p => { let h = 2166136261; for (const c of CLAVE + ":" + p) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); };
const avatar = (u, c = "") => `<span class="av ${c}" style="background:${COL[u.c]}">${esc([...u.n][0].toUpperCase())}</span>`;
let seguidas = 0, vQ = "", pinDe = null, colN = 0;
const cierraQ = () => { $("#quien").hidden = true; $("#barra").inert = vista.inert = false; document.body.style.overflow = ""; };
function entra(id) { seguidas = 0; U.cur = id; guardaU(); E = limpia(LS.lee(KS(id))); cierraQ(); pinta(); scrollTo(0, 0); avisa("Hola, " + yo().n + "."); }
const paleta = c => `<div class="fila" role="group" aria-label="Color">${COL.map((x, i) => `<button type="button" class="pal" data-c="${i}" style="background:${x}" aria-pressed="${i === c}" aria-label="Color ${i + 1}"></button>`).join("")}</div>`;
function quien(v) {
  vQ = v; const q = $("#quien"); q.hidden = false; $("#barra").inert = vista.inert = true; document.body.style.overflow = "hidden";
  if (v === "lista") q.innerHTML = `<div>${mascota()}<h1>¿Quién va a estudiar?</h1><div class="ops">${U.lista.map(u => { const e = estado(u.id); return `<button class="op" data-u="${u.id}">${avatar(u)}<span><b>${esc(u.n)}</b><small>${e.xp} puntos, ${Object.values(e.vistas).filter(x => x[2]).length} dominadas${u.pin ? ", con PIN" : ""}</small></span></button>`; }).join("")}<button class="op" id="qNew"><span class="av mas">+</span><span><b>Nuevo usuario</b><small>Empieza desde cero</small></span></button></div>${U.cur ? `<button class="btn b2" id="qVol">Volver</button>` : ""}</div>`;
  else if (v === "nuevo") { colN = U.lista.length % COL.length; q.innerHTML = `<div>${mascota("bien")}<h1>${U.lista.length ? "Nuevo usuario" : "¿Cómo te llamas?"}</h1><p>Cada usuario guarda su propio avance, racha y resultados.</p><form class="col" id="qF"><label>Nombre<input type="text" id="qNom" maxlength="20" autocomplete="off" required></label>${paleta(colN)}<label>PIN de 4 cifras, opcional<input type="text" id="qPin" inputmode="numeric" pattern="\\d{4}" maxlength="4" autocomplete="off"></label><p class="sua">El PIN evita entrar por error en el perfil de otra persona. No cifra los datos.</p><button class="btn">Crear y empezar</button>${U.lista.length ? `<button type="button" class="btn b2" id="qLis">Volver</button>` : ""}</form></div>`; $("#qNom").focus(); }
  else { const u = pinDe; q.innerHTML = `<div>${avatar(u, "gr")}<h1>Hola, ${esc(u.n)}</h1><form class="col" id="qF"><label>Tu PIN<input type="text" id="qP" inputmode="numeric" maxlength="4" autocomplete="off"></label><button class="btn">Entrar</button><button type="button" class="btn b2" id="qLis">Volver</button></form></div>`; $("#qP").focus(); }
}
$("#quien").addEventListener("click", ev => {
  const b = ev.target.closest("button"); if (!b) return;
  if (b.dataset.u) { const u = U.lista.find(x => x.id === b.dataset.u); if (u.pin && u.id !== U.cur) { pinDe = u; quien("pin"); } else entra(u.id); }
  else if (b.dataset.c) { colN = +b.dataset.c; $("#quien").querySelectorAll(".pal").forEach((x, i) => x.setAttribute("aria-pressed", i === colN)); }
  else if (b.id === "qNew") quien("nuevo"); else if (b.id === "qLis") quien("lista"); else if (b.id === "qVol") cierraQ();
});
const repetido = (n, ex) => U.lista.some(u => u !== ex && u.n.toLowerCase() === n.toLowerCase());
$("#quien").addEventListener("submit", ev => {
  ev.preventDefault();
  if (vQ === "pin") { if (pinH($("#qP").value.trim()) === pinDe.pin) return entra(pinDe.id); $("#qP").value = ""; $("#qP").focus(); return avisa("Ese PIN no es correcto."); }
  const n = $("#qNom").value.trim(), p = $("#qPin").value.trim(); if (!n) return avisa("Escribe un nombre."); if (repetido(n)) return avisa("Ya hay un usuario con ese nombre.");
  const id = "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), e = vacio(); e.t = Date.now();
  U.lista.push(ficha(id, { n, c: colN, pin: /^\d{4}$/.test(p) ? pinH(p) : "", t: Date.now() })); LS.pon(KS(id), e); entra(id); sube(id, 1);
});

