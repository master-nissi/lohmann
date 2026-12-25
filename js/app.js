import { build, LOOKS, YARNS, SIZES, DEFAULT, COLORS } from "./pattern.js";
import { makeModel, Studio, orbit } from "./model.js";

const $ = id => document.getElementById(id), de = (n, d = 0) => n.toLocaleString("de-DE", { maximumFractionDigits: d });
const store = { get(k) { try { return JSON.parse(localStorage.getItem("lohmann." + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem("lohmann." + k, JSON.stringify(v)); } catch { /* privat */ } } };
// Amazon-Partner-Tag hier eintragen, z. B. "name-21". Leer = normale Links ohne Provision.
const AMAZON_TAG = "";
const shop = q => "https://www.amazon.de/s?k=" + encodeURIComponent(q).replace(/%20/g, "+") + (AMAZON_TAG ? "&tag=" + encodeURIComponent(AMAZON_TAG) : "");
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;

// Einstellungen stehen im Link: #g19-original-farbe.echt-kind-m26-r32
const toHash = c => `g${c.h}-${c.yarn}-farbe.${c.look}${c.kid ? "-kind" : ""}${c.st ? "-m" + c.st : ""}${c.rd ? "-r" + c.rd : ""}`;
const okSt = v => v >= 6 && v <= 45 ? v : null, okRd = v => v >= 6 && v <= 55 ? v : null;
function fromHash(s) {
  const p = s.replace("#", "").split("-"), m = /^g(\d+)$/.exec(p[0]); if (!m) return null;
  const c = { ...DEFAULT, h: Math.min(45, Math.max(12, +m[1])) };
  for (const x of p.slice(1)) { if (YARNS.some(y => y.id === x)) c.yarn = x; else if (x.startsWith("farbe.") && LOOKS.some(l => l.id === x.slice(6))) c.look = x.slice(6); else if (x === "kind") c.kid = true; else if (/^m\d+$/.test(x)) c.st = okSt(+x.slice(1)); else if (/^r\d+$/.test(x)) c.rd = okRd(+x.slice(1)); }
  return c;
}
let cfg = fromHash(location.hash) || { ...DEFAULT, ...store.get("cfg") }, d, done = {}, studio = null, views = [], hero, sew, serial = 0;

// ---- 3D ----
const queue = new Set(); let frame = 0;
const paint = v => { queue.add(v); frame ||= requestAnimationFrame(() => { frame = 0; const q = [...queue]; queue.clear(); q.forEach(x => x.canvas.isConnected && studio?.draw(x)); }); };
const seen = new IntersectionObserver(es => es.forEach(e => { const v = views.find(x => x.canvas === e.target); if (v) { v.on = e.isIntersecting; if (v.on) paint(v); } }), { rootMargin: "250px" });
const sized = new ResizeObserver(es => es.forEach(e => { const v = views.find(x => x.canvas === e.target); if (v?.on) paint(v); }));
function addView(canvas, id, o = {}) { const v = { canvas, id, yaw: .35, pitch: .12, zoom: 1, upto: null, ...o }; views.push(v); orbit(v, paint); seen.observe(canvas); sized.observe(canvas); return v; }
function glide(v, to, ms = 700) { // weich zu einer Ansicht drehen
  cancelAnimationFrame(v.anim); const a = { yaw: v.yaw, pitch: v.pitch, zoom: v.zoom, lookY: v.lookY ?? .5 }, t0 = performance.now(); v.touched = false;
  if (to.yaw != null) { let dy = (to.yaw - a.yaw) % (Math.PI * 2); if (dy > Math.PI) dy -= Math.PI * 2; if (dy < -Math.PI) dy += Math.PI * 2; to = { ...to, yaw: a.yaw + dy }; }
  const step = t => { if (v.touched) return; const k = calm ? 1 : Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 3; for (const p in to) v[p] = a[p] + (to[p] - a[p]) * e; paint(v); if (k < 1) v.anim = requestAnimationFrame(step); };
  v.anim = requestAnimationFrame(step);
}
async function remodel() {
  if (!studio) return; const my = ++serial, m = await makeModel(d); if (my !== serial) return;
  studio.rimAt = d.P.rim; studio.setModel(m); $("wait").hidden = true; views.forEach(v => v.on && paint(v));
}

// ---- Anleitung ----
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const ball = c => { const h = COLORS[c].hex, l = c === "schwarz" ? "#555a66" : c === "weiss" ? "#b9c0ca" : c === "dunkelbraun" ? "#a0725f" : "#0004"; return `<svg viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="20" fill="${h}" stroke="${c === "weiss" ? "#9aa3b0" : "none"}"/><g fill="none" stroke="${l}" stroke-width="1.6"><path d="M6 17Q22 8 39 14M4 23Q22 13 42 21M5 29Q22 20 42 28M9 36Q22 27 39 34"/><path d="M15 5Q27 20 24 43M23 3Q36 19 33 40"/></g></svg>`; };
const key = (p, s, i) => `${p.id}:${s.type === "rd" ? s.a + "-" + s.b : "r" + i}`;

function row(p, s, i) {
  if (s.type === "note") return `<p class="note">${esc(s.text)}</p>`;
  const k = key(p, s, i), rd = s.type === "rd", c = COLORS[s.c] || { hex: s.hex }, n = rd ? s.b - s.a + 1 : 0;
  return `<label class="rd" data-i="${rd ? s.idx[1] : ""}"><input type="checkbox" data-k="${k}"${done[k] ? " checked" : ""}><i style="background:${c.hex}"></i><b>${rd ? `Rd ${s.a}${n > 1 ? "–" + s.b : ""}` : esc(s.label)}${n > 1 ? `<small>${n} Runden</small>` : ""}</b><span>${s.swap ? `<u>Jetzt in ${c.name}</u>` : ""}${esc(s.text)}</span><em>${s.n ? `[${s.n}]` : ""}</em></label>`;
}

function render() {
  d = build(cfg); done = store.get("done." + toHash(cfg)) || {}; store.set("cfg", cfg);
  const y = d.yarnDef;
  $("facts").innerHTML = [["Höhe mit Hörnern", `${de(d.heightCm, 1)} cm`], ["Nadel", `${de(y.hook, 1)} mm`], ["Maschen", `rund ${de(Math.round(d.total / 100) * 100)}`], ["Zeit", `etwa ${d.hours} Std.`]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("");
  $("bom").innerHTML = d.bom.map(o => `<li><span class="ic">${o.c ? ball(o.c) : ""}</span><strong>${o.n}</strong><div><b>${esc(o.t)}</b><span>${esc(o.d)}</span></div><a class="btn" href="${esc(shop(o.q))}" target="_blank" rel="noopener nofollow${AMAZON_TAG ? " sponsored" : ""}" aria-label="${esc(o.t)} bei Amazon suchen">Amazon${AMAZON_TAG ? "*" : ""}</a></li>`).join("");
  $("bomhint").textContent = `Für „${d.look.name}“ in ${cfg.h} cm, Garn mit ${y.ll} m auf 50 g. Garnmengen mit 15 % Reserve. ` + (AMAZON_TAG ? "* Werbung: Bei einem Kauf über diese Links erhalten wir eine Provision, für dich bleibt der Preis gleich." : "Die Links öffnen eine passende Amazon-Suche. Es sind keine Werbelinks.");
  const st = Math.round(100 / d.w), rd = Math.round(100 / d.h);
  $("probe").textContent = `${st} M × ${rd} Rd`;
  $("probetext").textContent = `ergeben 10 × 10 cm mit Nadel ${de(y.hook, 1)}. Weicht deine Probe ab, trag sie oben ein, dann stimmt die Größe wieder.`;
  views.filter(v => v.part).forEach(v => { seen.unobserve(v.canvas); sized.unobserve(v.canvas); }); views = views.filter(v => !v.part);
  $("parts").innerHTML = d.parts.map((p, i) => `<section class="band torn part${i % 2 ? "" : " blue"}${i % 4 > 1 ? " v2" : ""}${p.rows && p.id !== "koerper" && p.id !== "kopf" && p.rows.filter(r => r.c === "weiss" || r.c === "sand").length > p.rows.length / 2 ? " dark" : ""}" id="${p.id}"><div class="fig"><canvas role="img" aria-label="${p.name} im 3D-Modell, drehbar"></canvas><p class="hint">${p.rows ? "Hake Runden ab und sieh zu, wie das Teil wächst." : "Zum Drehen ziehen."}</p></div><div><header><h2 class="ban"><span class="a">${p.name} </span><span class="b">${p.make} Stück</span></h2><p>${esc(p.intro)}</p></header>${p.steps.map((s, j) => row(p, s, j)).join("")}${p.rows ? `<div class="tools"><button class="btn" data-next>Nächste Runde</button><button class="btn alt" data-full>Ganzes Teil zeigen</button></div>` : ""}</div></section>`).join("");
  d.parts.forEach(p => { const el = $(p.id), a = { schwanz: 3, schal: 2.6, ohren: .4, schnauze: .3, hoerner: 0, arme: 0 }[p.id]; const v = addView(el.querySelector("canvas"), p.id, { part: p, yaw: a ?? .35, pitch: { ohren: -.5, schnauze: .15 }[p.id] ?? .12 }); progress(p, v); });
  $("sewlist").innerHTML = d.sew.map((s, i) => `<li><button data-s="${i}"><b>${s.t}</b><span>${esc(s.d)}</span></button></li>`).join("");
  $("toc").innerHTML = [["material", "Stückliste"], ["grundlagen", "Grundlagen"], ...d.parts.map(p => [p.id, p.name]), ["naehen", "Zusammennähen"], ["original", "Vorlage"]].map(([a, b]) => `<a href="#${a}" data-to="${a}">${b}</a>`).join("");
  marks(); spy();
}
const boxes = p => [...$(p.id).querySelectorAll("input[data-k]")];
function progress(p, v = views.find(x => x.part?.id === p.id)) { // Modell wächst bis zur letzten abgehakten Runde
  const b = boxes(p); b.forEach(x => x.closest(".rd").classList.remove("now")); if (!p.rows) return;
  const n = b.findLastIndex(x => x.checked), at = n < 0 ? null : +b[n].closest(".rd").dataset.i;
  if (n >= 0 && b[n + 1]) b[n + 1].closest(".rd").classList.add("now"); v.upto = n === b.length - 1 ? null : at; if (v.on) paint(v);
}
function marks() {
  let all = 0, ok = 0; for (const p of d.parts) { const b = boxes(p), k = b.filter(x => x.checked).length; all += b.length; ok += k; $("toc").querySelector(`[data-to=${p.id}]`)?.classList.toggle("done", k === b.length); }
  $("scarfbar").firstElementChild.style.width = ok / all * 100 + "%";
}
$("parts").addEventListener("change", e => { const k = e.target.dataset.k; if (!k) return; const p = d.parts.find(x => x.id === k.split(":")[0]);
  if (e.target.checked) done[k] = 1; else delete done[k]; store.set("done." + toHash(cfg), done); progress(p); marks(); });
$("parts").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const p = d.parts.find(x => x.id === b.closest("section").id), v = views.find(x => x.part === p);
  if ("full" in b.dataset) { v.upto = null; paint(v); } else { const n = boxes(p).find(x => !x.checked); if (n) n.click(); } });

// ---- Nähansichten ----
const LOOK = { streifen: [.45, .05, 1.7], schnauze: [0, .05, 1.9], augen: [.15, .1, 2.1], brauen: [0, .25, 2.1], hoerner: [0, .15, 1.5], ohren: [.5, -.25, 1.7], arme: [0, .08, 1.15], schwanz: [2.8, .1, 1.3], locken: [.2, .5, 1.7], schal: [2.3, .15, 1.5] };
$("sewlist").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; $("sewlist").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); const [yaw, pitch, zoom] = LOOK[d.sew[b.dataset.s].id];
  const y = { streifen: .46, schnauze: .66, augen: .74, brauen: .78, hoerner: .85, ohren: .76, arme: .5, schwanz: .35, locken: .85, schal: .52 }[d.sew[b.dataset.s].id]; sew.lookY = sew.lookY ?? .5; glide(sew, { yaw, pitch, zoom, lookY: y }); });

// ---- Konfigurator ----
$("sizes").innerHTML = SIZES.map(s => `<button type="button" data-h="${s.h}">${s.name}<small>${s.h} cm</small></button>`).join("");
$("yarns").innerHTML = YARNS.map(y => `<label><input type="radio" name="yarn" id="yarn-${y.id}" value="${y.id}">${y.name}<small>${y.ll} m / 50 g<br>Nadel ${de(y.hook, 1)}</small></label>`).join("");
$("looks").innerHTML = LOOKS.map(l => `<label><input type="radio" name="look" id="look-${l.id}" value="${l.id}"><i class="sw">${["fell", "pulli", "hose", "nase"].map(k => `<i style="background:${COLORS[l[k]].hex}"></i>`).join("")}</i>${l.name}<small>${l.info}</small></label>`).join("");
function sync() {
  const y = YARNS.find(o => o.id === cfg.yarn) || YARNS[1];
  $("h").value = cfg.h; $("hout").textContent = cfg.h + " cm"; $("kid").checked = cfg.kid; $("yarn-" + y.id).checked = true; if (!LOOKS.some(l => l.id === cfg.look)) cfg.look = LOOKS[0].id; $("look-" + cfg.look).checked = true;
  $("st").placeholder = y.st; $("rd").placeholder = y.rd; if (document.activeElement !== $("st")) $("st").value = cfg.st || ""; if (document.activeElement !== $("rd")) $("rd").value = cfg.rd || ""; if (cfg.st || cfg.rd) $("gauge").open = true;
  document.querySelectorAll("#sizes button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.h === cfg.h));
}
let timer;
function change(o, wait = 0) { cfg = { ...cfg, ...o }; sync(); clearTimeout(timer); timer = setTimeout(() => { render(); remodel(); try { history.replaceState(null, "", "#" + toHash(cfg)); } catch { /* eingebettet */ } }, wait); }
$("h").addEventListener("input", e => change({ h: +e.target.value }, 160));
$("sizes").addEventListener("click", e => e.target.dataset.h && change({ h: +e.target.dataset.h }));
$("yarns").addEventListener("change", e => change({ yarn: e.target.value, st: null, rd: null }));
$("looks").addEventListener("change", e => change({ look: e.target.value }));
$("kid").addEventListener("change", e => change({ kid: e.target.checked }));
$("st").addEventListener("input", e => change({ st: okSt(+e.target.value) }, 500)); $("rd").addEventListener("input", e => change({ rd: okRd(+e.target.value) }, 500));
addEventListener("hashchange", () => { const c = fromHash(location.hash); if (c && toHash(c) !== toHash(cfg)) change(c); });

// ---- Teilen, Drucken, Navigation ----
$("copy").addEventListener("click", async () => { const u = location.href.split("#")[0] + "#" + toHash(cfg); try { await navigator.clipboard.writeText(u); $("copied").textContent = "Link ist kopiert."; } catch { $("copied").textContent = u; } });
$("copybom").addEventListener("click", async () => { const t = `${d.look.name}, ${cfg.h} cm\n` + d.bom.map(o => `${o.n} ${o.t}`).join("\n"); try { await navigator.clipboard.writeText(t); $("bomcopied").textContent = "Liste ist kopiert."; } catch { $("bomcopied").textContent = "Kopieren ist hier gesperrt."; } });
if (self === top) { $("print").hidden = false; $("print").addEventListener("click", () => print()); addEventListener("beforeprint", () => views.forEach(v => studio?.draw(v))); }
const spy = () => { let cur = ""; for (const a of $("toc").children) if ($(a.dataset.to).getBoundingClientRect().top < 140) cur = a.dataset.to; for (const a of $("toc").children) { const on = a.dataset.to === cur; if (on && !a.classList.contains("on")) $("toc").scrollTo({ left: a.offsetLeft - 60, behavior: calm ? "auto" : "smooth" }); a.classList.toggle("on", on); } };
let tick; addEventListener("scroll", () => { tick ||= requestAnimationFrame(() => { tick = 0; spy(); }); }, { passive: true });
$("toc").addEventListener("click", e => { const t = e.target.dataset.to; if (t) { e.preventDefault(); $(t).scrollIntoView(); } }); // Link mit Größe bleibt erhalten
const cut = () => { const s = document.querySelector(".stage"), y = innerWidth > 900 ? $("facts").offsetTop - 14 : s.offsetTop + s.offsetHeight - 152; document.querySelector(".hero").style.setProperty("--cut", y + "px"); }; new ResizeObserver(cut).observe(document.querySelector(".hero"));
// Schriftblöcke: jede Zeile auf volle Breite ziehen
const fit = () => document.querySelectorAll(".lock").forEach(l => { const W = l.clientWidth; for (const x of l.children) { x.style.fontSize = "100px"; x.style.fontSize = W / x.getBoundingClientRect().width * 100 + "px"; } });
fit(); document.fonts.ready.then(fit); let lastW = innerWidth; addEventListener("resize", () => { if (innerWidth !== lastW) { lastW = innerWidth; fit(); } });

// ---- Geräteansicht: zeigt die Seite in einem Rahmen mit der Größe des Geräts ----
const DEV = { handy: [390, 844], hoch: [820, 1180], quer: [1180, 820], laptop: [1440, 900] }, framed = self !== top && new URLSearchParams(location.search).has("ansicht");
document.documentElement.classList.toggle("framed", framed);
let sim = null;
const own = () => innerWidth < 600 ? "handy" : innerWidth <= 1000 ? "hoch" : innerWidth <= 1200 && matchMedia("(pointer:coarse)").matches ? "quer" : "laptop";
function fitSim() {
  document.querySelectorAll(".dev button").forEach(b => b.setAttribute("aria-pressed", b.dataset.dev === (sim || own())));
  const f = $("sim").firstElementChild; if (!f) return; const [w, h] = DEV[sim], k = Math.min(1, (innerWidth - 16) / (w + 28), (innerHeight - 84) / (h + 28));
  f.style.cssText = `width:${w}px;height:${h}px;transform:translate(-50%,-50%) scale(${k})`;
}
function device(id) {
  const box = $("sim");
  if (id === own() || id === sim) { // zurück zur normalen Seite, Auswahl und Haken mitnehmen
    if (sim) { let c = null; try { c = fromHash(box.firstElementChild.contentWindow.location.hash); } catch { /* noch nicht geladen */ } sim = null; box.replaceChildren(); box.hidden = true; document.documentElement.classList.remove("simon"); change(c || {}); }
  } else {
    if (!sim) { const f = document.createElement("iframe"); f.title = "Vorschau"; f.src = location.pathname + "?ansicht#" + toHash(cfg); box.replaceChildren(f); }
    sim = id; box.hidden = false; document.documentElement.classList.add("simon"); box.firstElementChild.title = "Vorschau " + document.querySelector(`[data-dev=${id}]`).title;
  }
  fitSim();
}
document.querySelector(".dev").addEventListener("click", e => { const b = e.target.closest("button"); if (b) device(b.dataset.dev); });
addEventListener("resize", fitSim); addEventListener("keydown", e => { if (e.key === "Escape" && sim) device(sim); }); fitSim();

sync(); render();
try {
  studio = new Studio(); hero = addView($("hero"), "alles", { yaw: calm ? .2 : -1.1, pitch: .08, pad: 1.1 }); sew = addView($("sewfig"), "alles", { yaw: .3, pitch: .08 });
  document.querySelector(".views").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.view) { const [yaw, pitch] = b.dataset.view.split(",").map(Number); glide(hero, { yaw, pitch, zoom: 1 }); } else glide(hero, { zoom: Math.min(5, Math.max(.7, hero.zoom * (b.id === "zin" ? 1.35 : 1 / 1.35))) }, 250); });
  await new Promise(r => setTimeout(r, 30)); await remodel(); if (!calm) glide(hero, { yaw: .2 }, 2200);
} catch (e) { console.error(e); studio = null; $("wait").hidden = false; $("wait").textContent = "Dein Browser zeigt kein 3D an. Die Anleitung funktioniert trotzdem."; }
