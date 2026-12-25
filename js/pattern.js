// Muster-Rechner: aus Größe und Maschenprobe entstehen alle Runden.
// Keine Abhängigkeiten, läuft im Browser und in Node.

export const YARNS = [
  { id: "fein", name: "Fein", ll: 170, hook: 2.0, st: 30, rd: 37, info: "Baumwolle, 170 m / 50 g" },
  { id: "original", name: "Mittel", ll: 125, hook: 2.5, st: 26, rd: 32, info: "Baumwolle, 125 m / 50 g" },
  { id: "kraeftig", name: "Kräftig", ll: 85, hook: 3.5, st: 21, rd: 25, info: "Baumwolle, 85 m / 50 g" },
  { id: "dick", name: "Dick", ll: 50, hook: 5.0, st: 15, rd: 18, info: "Baumwolle, 50 m / 50 g" },
];
export const SIZES = [
  { h: 14, name: "Mini" }, { h: 19, name: "Normal" }, { h: 28, name: "Groß" }, { h: 40, name: "Riesig" },
];
export const DEFAULT = { h: 19, yarn: "original", look: "echt", kid: false, st: null, rd: null };
export const COLORS = {
  braun: { name: "Braun", hex: "#8c5b45", q: "braun" }, dunkelbraun: { name: "Dunkelbraun", hex: "#623322", q: "dunkelbraun" }, karamell: { name: "Karamell", hex: "#b98252", q: "karamell hellbraun" },
  blau: { name: "Königsblau", hex: "#3b6cb6", q: "königsblau" }, royal: { name: "Royalblau", hex: "#2f55bd", q: "royalblau" },
  weiss: { name: "Weiß", hex: "#fbfbf9", q: "weiß" }, sand: { name: "Sand", hex: "#d3ba8c", q: "sand beige" }, schwarz: { name: "Schwarz", hex: "#1b1c20", q: "schwarz" },
  kobalt: { name: "Kobaltblau", hex: "#123f84", q: "kobaltblau" }, hellblau: { name: "Hellblau", hex: "#c1d2f3", q: "hellblau" }, rot: { name: "Rot", hex: "#d3201f", q: "rot" },
  gelb: { name: "Gelb", hex: "#f3dc56", q: "gelb" }, anthrazit: { name: "Anthrazit", hex: "#565d66", q: "anthrazit" },
};
// Farbvarianten. „echt“ ist am Maskottchen auf arminia.de abgelesen, „foto“ an den Bildern des gehäkelten Lohmanns.
const LOOK = { ring: "weiss", huf: "schwarz", horn: "weiss", nase: "weiss", ohr: "weiss", quaste: "weiss", schal: "blau", draht: ["hellbraun", "#ab7452"] };
const ECHT = { ...LOOK, fell: "dunkelbraun", horn: "sand", nase: "sand", ohr: "sand", quaste: "schwarz", locke: "schwarz", draht: ["grau", "#8d8981"] };
const KIT = { ...ECHT, kit: true, schal: null, sbund: null }; // Trikot mit kurzen Ärmeln, ohne Schal, sonst wäre der Kragen verdeckt
export const LOOKS = [
  { ...ECHT, id: "echt", name: "Original Lohmann", info: "wie im Stadion", hose: "schwarz", pulli: "royal", bein: "dunkelbraun", schal: "royal",
    stick: { id: "streifen", t: "Trikotstreifen", d: "Vorn auf dem Pulli, von dir aus rechts, vom Hosenbund bis zum Hals: eine Linie Km in Schwarz auf die Maschen häkeln, außen direkt daneben eine in Weiß.", wide: 3.4, lines: [["schwarz", [[13.5, 0], [13.5, 1]]], ["weiss", [[17, 0], [17, 1]]]] } },
  { ...LOOK, id: "foto", name: "Häkel-Lohmann", info: "wie auf den Fotos", fell: "braun", hose: "braun", pulli: "blau", bein: "blau", locke: "braun" },
  // Trikots 2026/27 und Pokalfinale 2025: kragen/buend/sbund je eine Runde pro Farbe, stick = aufgehäkelte Linien [Farbe, [[mm seitlich, Höhe 0–1], …]]
  { ...KIT, id: "heim", name: "Heim", info: "Saison 26/27", pulli: "kobalt", hose: "schwarz", bein: "weiss", sbund: "kobalt", kragen: ["weiss"], buend: ["weiss"],
    stick: { t: "V-Ausschnitt", d: "Vorn unter dem Kragen ein V in Weiß aufhäkeln, die Spitze sitzt mittig.", lines: [["weiss", [[-10, .98], [0, .68], [10, .98]]]] } },
  { ...KIT, id: "auswaerts", name: "Auswärts", info: "Saison 26/27", pulli: "schwarz", hose: "schwarz", bein: "schwarz", sbund: "rot", kragen: ["rot", "weiss"], buend: ["rot", "weiss"],
    stick: { t: "Sparren", d: "Vorn drei Winkel in Anthrazit übereinander aufhäkeln, die Spitzen zeigen nach oben.", lines: [.12, .34, .56].map(z => ["anthrazit", [[-19, z - .08], [0, z + .24], [19, z - .08]]]) } },
  { ...KIT, id: "ausweich", name: "Ausweich", info: "Saison 26/27", pulli: "hellblau", hose: "hellblau", bein: "hellblau", sbund: "schwarz", kragen: ["schwarz"], buend: ["schwarz"] },
  { ...KIT, id: "frauen", name: "Heim Frauen", info: "Saison 26/27", pulli: "kobalt", hose: "schwarz", bein: "weiss", sbund: "kobalt", kragen: ["weiss"], buend: ["weiss"], aermel: ["schwarz", "kobalt", "weiss", "kobalt"] },
  { ...KIT, id: "twrot", name: "Torwart rot", info: "Saison 26/27", pulli: "rot", hose: "rot", bein: "rot", kragen: ["rot"], buend: ["rot"],
    stick: { t: "Trikotmuster", d: "Vorn geschwungene Linien kreuz und quer aufhäkeln, vier in Kobaltblau und zwei in Gelb. Das 3D-Modell zeigt einen Vorschlag.", lines: [["kobalt", [[-20, .05], [-8, .3], [-12, .6], [-2, .92]]], ["kobalt", [[20, .1], [10, .38], [14, .66], [4, .92]]], ["kobalt", [[-22, .55], [-6, .46], [6, .2], [12, .02]]], ["kobalt", [[22, .5], [6, .56], [-6, .78], [-14, .9]]], ["gelb", [[-14, .02], [0, .34], [6, .7], [14, .92]]], ["gelb", [[-22, .3], [-14, .44], [-18, .8]]]] } },
  { ...KIT, id: "twgelb", name: "Torwart gelb", info: "Saison 26/27", pulli: "gelb", hose: "gelb", bein: "gelb", kragen: ["gelb"], buend: ["gelb"],
    stick: { t: "Trikotmuster", d: "Vorn fünf geschwungene Linien in Hellblau kreuz und quer aufhäkeln. Das 3D-Modell zeigt einen Vorschlag.", lines: [[[-20, .05], [-8, .3], [-12, .6], [-2, .92]], [[20, .1], [10, .38], [14, .66], [4, .92]], [[-22, .55], [-6, .46], [6, .2], [12, .02]], [[22, .5], [6, .56], [-6, .78], [-14, .9]], [[-14, .02], [0, .34], [6, .7], [14, .92]]].map(l => ["hellblau", l]) } },
  { ...KIT, id: "finale", name: "Pokalfinale", info: "Berlin, 24. Mai 2025", pulli: "kobalt", hose: "kobalt", bein: "kobalt", kragen: ["hellblau"], buend: ["hellblau"] },
];

// Referenzmaße in mm, am A4-Blatt aus den Fotos abgenommen (perspektivisch korrigiert).
const REF = {
  leg: { per: 66, len: 24, black: 9, white: 3, brown: 3.2, gap: 14 },
  // Höhe ab Schritt, Umfang
  body: [[0, 150], [4, 172], [12, 198], [25, 206], [40, 206], [50, 200], [60, 188], [72, 164], [80, 144], [89, 137]],
  rim: 50, neck: 89,
  head: [[92, 146], [96, 168], [102, 190], [110, 206], [118, 208], [126, 200], [133, 183], [139, 158], [144, 126], [147.5, 88], [149.3, 45], [150, 0]],
  arm: { hand: 48, shoulder: 38, len: 56, brown: 12 },
  horn: { tip: 25, base: 55, len: 43, z: 52 },
  ear: 9.6, muzzle: { per: 95, depth: 7 }, eye: 11.5, eyeZ: 38, eyeGap: 21, muzzleZ: 17,
  tail: 48, tassel: 26, scarfEnd: 58,
};
export { REF };

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const quant = (x, q, min) => Math.max(min, Math.round(x / q) * q);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// monotone kubische Interpolation, schwingt nicht über
function pchip(pts) {
  const n = pts.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
  for (let i = 0; i < n; i++) {
    if (i === 0) m.push(d[0]); else if (i === n - 1) m.push(d[n - 2]);
    else m.push(d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  }
  return x => {
    let i = 0; while (i < n - 2 && x > pts[i + 1][0]) i++;
    const h = pts[i + 1][0] - pts[i][0], t = clamp((x - pts[i][0]) / h, 0, 1), a = 1 - t;
    return pts[i][1] * (1 + 2 * t) * a * a + m[i] * h * t * a * a + pts[i + 1][1] * t * t * (3 - 2 * t) - m[i + 1] * h * t * t * a;
  };
}

// Text für eine Runde von n auf m Maschen, plus Zählprobe
export function round(n, m, shift = false) {
  if (n === m) return { text: `${n} fM`, uses: n, makes: n };
  const g = gcd(n, m), k = n / g, d = Math.abs(m / g - k), up = m > n;
  const plain = up ? k - d : k - 2 * d;
  if (plain < 0) throw new Error(`Runde ${n}→${m} nicht häkelbar`);
  const word = up ? "zun" : "abn", uses = g * (plain + d * (up ? 1 : 2)), makes = g * (plain + d * (up ? 2 : 1));
  if (plain === 0) return { text: up ? "jede M verdoppeln" : `${g * d} × abn`, uses, makes };
  const seq = [];
  if (d === 1 && shift && plain >= 2) {
    const a = Math.floor(plain / 2); seq.push(`${a} fM`, word, `${plain - a} fM`);
  } else for (let i = 0; i < d; i++) {
    const p = Math.floor((i + 1) * plain / d) - Math.floor(i * plain / d);
    if (p) seq.push(`${p} fM`); seq.push(word);
  }
  return { text: g > 1 ? `(${seq.join(", ")}) × ${g}` : seq.join(", "), uses, makes };
}

// Rundenfolge → Radien und Höhen (gefüllte Form, leicht geglättet)
export function profile(ns, w, h, closed, soft = closed ? 3 : 2, puff = .2) {
  let r = ns.map(n => n * w / (2 * Math.PI));
  for (let k = 0; k < soft; k++) r = r.map((x, i) => (i === 0 || i === r.length - 1) ? x : (r[i - 1] + 2 * x + r[i + 1]) / 4);
  if (closed) r[0] *= .66;
  if (ns.at(-1) === 6 && ns.length > 20) r[r.length - 1] *= .66;
  if (closed) for (let i = 1; i < r.length; i++) r[i] = Math.min(r[i], r[i - 1] + h * .97);
  let z = closed ? 0.3 * h : 0; const out = [{ r: r[0], z }];
  for (let i = 1; i < r.length; i++) {
    const dr = r[i] - r[i - 1]; z += Math.sqrt(Math.max(h * h - dr * dr, puff * h * h)); out.push({ r: r[i], z });
  }
  return out;
}

export function hornHeight(len) { // senkrechter Anteil des gebogenen Horns
  let y = 0; for (let i = 0; i < 40; i++) y += Math.sin((20 + 32 * (i + .5) / 40) * Math.PI / 180) * len / 40; return y;
}

function follow(targets, start, q, maxStep = 6) {
  const out = []; let n = start;
  targets.forEach((t, i) => {
    if (i) { const d = clamp(quant(t, q, 6) - n, -Math.min(maxStep, Math.floor(n / 2)), Math.min(maxStep, n)); n += Math.trunc(d / q) * q; }
    out.push(n);
  });
  return out;
}

function plan(s, w, h, F) {
  const st = mm => mm * s / w, rd = mm => mm * s / h, P = {};
  // Bein
  const L = REF.leg, ln = quant(st(L.per), 6, 12), inc = ln / 6;
  const cap = inc * h * 0.45, straight = Math.max(3, Math.round((L.len * s - cap) / h));
  const legN = [...Array(inc)].map((_, i) => 6 * (i + 1)).concat(Array(straight).fill(ln));
  const nW = Math.max(1, Math.round(rd(L.white))), nBr = Math.max(1, Math.round(rd(L.brown)));
  const nBl = clamp(Math.round(rd(8.5)), 1, Math.max(1, straight - nW - nBr - inc * 0));
  const blackN = Math.max(inc, legN.length - nW - nBr - nBl);
  P.leg = legN.map((n, i) => ({ n, c: i < blackN ? F.huf : i >= legN.length - nBr ? F.hose : F.kit ? (F.sbund && i >= legN.length - nBr - nW ? F.sbund : F.bein) : i < blackN + nW ? F.ring : F.bein }));
  // Körper und Kopf am Stück
  const bridge = quant(st(L.gap), 3, 3), pts = REF.body.concat(REF.head), f = pchip(pts), zMax = REF.head.at(-1)[0];
  const S = 1500, arc = [0], zs = [0]; let pr = f(0);
  for (let i = 1; i <= S; i++) {
    const z = zMax * i / S, p = f(z);
    arc.push(arc[i - 1] + Math.hypot(zMax / S, (p - pr) / (2 * Math.PI))); zs.push(z); pr = p;
  }
  const N = Math.round(arc[S] * s / h), zAt = i => { const a = arc[S] * i / N; let j = 0; while (arc[j] < a) j++; return zs[j]; };
  const zi = [...Array(N)].map((_, i) => zAt(i));
  let ns = follow(zi.map(z => st(f(z))), 2 * ln + 2 * bridge, 6);
  ns = ns.map((n, i) => Math.min(n, 6 * (N - i)));
  while (ns.at(-2) === 6) ns.pop();
  P.body = ns.map((n, i) => ({ n, c: zi[i] < REF.rim ? F.hose : zi[i] < REF.neck ? F.pulli : F.fell }));
  P.rim = zi.findIndex(z => z >= REF.rim); P.neck = zi.findIndex(z => z >= REF.neck);
  (F.kragen || []).forEach((c, i, a) => { P.body[P.neck - a.length + i].c = c; });
  P.bridge = bridge; P.legN = ln;
  // Arm
  const A = REF.arm, hand = quant(st(A.hand), 6, 6), sh = Math.min(hand, quant(st(A.shoulder), 6, 6));
  const aN = Math.max(hand / 6 + 4, Math.round(rd(A.len) + hand / 6 * 0.5));
  const armN = follow([...Array(aN)].map((_, i) => i < hand / 6 ? 6 * (i + 1) : i < aN * 0.6 ? hand : hand + (sh - hand) * (i / aN - .6) / .3), 6, 6)
    .map(n => Math.max(n, 6));
  const hb = Math.max(hand / 6 + 1, Math.round(rd(A.brown) + hand / 12));
  P.arm = armN.map((n, i) => ({ n, c: i < hb ? F.fell : F.pulli }));
  if (F.kit) { const b = F.buend, a0 = Math.max(hand / 6 + 1, Math.min(Math.round(aN * .52), aN - b.length - 2));
    P.arm.forEach((r, i) => { r.c = i < a0 ? F.fell : i < a0 + b.length ? b[i - a0] : F.aermel ? F.aermel[(i - a0 - b.length) % F.aermel.length] : F.pulli; }); }
  // Horn, Ohr, Schnauze
  const Hn = Math.max(5, Math.round(rd(REF.horn.len)) + 1);
  P.horn = follow([...Array(Hn)].map((_, i) => st(REF.horn.tip + (REF.horn.base - REF.horn.tip) * i / (Hn - 1))), 6, 3).map(n => ({ n, c: F.horn }));
  const e = Math.max(2, Math.round(rd(REF.ear))), ew = Math.max(1, Math.round(e / 3));
  P.ear = [...Array(e)].map((_, i) => ({ n: 6 * (i + 1), c: i < ew ? F.ohr : F.fell }));
  const mn = quant(st(REF.muzzle.per), 6, 12);
  P.muzzle = [...Array(mn / 6)].map((_, i) => 6 * (i + 1)).concat(Array(Math.max(1, Math.round(rd(REF.muzzle.depth)))).fill(mn)).map(n => ({ n, c: F.nase }));
  // Maße des Ergebnisses
  const lp = profile(P.leg.map(r => r.n), w, h, true), bp = profile(P.body.map(r => r.n), w, h, false, 2 + Math.round(8 * s * 3.1 / h)), hp = profile(P.horn.map(r => r.n), w, h, true);
  P.legH = lp.at(-1).z; P.bodyZ = bp; P.neckZ = bp[P.neck].z; P.topZ = bp.at(-1).z;
  const headH = P.topZ - P.neckZ;
  P.at = mm => P.neckZ + headH * mm / 60; // Höhe am Kopf, Referenz 60 mm
  P.hornLen = hp.at(-1).z;
  P.height = P.legH + P.at(REF.horn.z) + hornHeight(P.hornLen);
  P.headTop = P.legH + P.topZ;
  return P;
}

const EYES = [5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24, 28, 30, 35, 40];
const near = (list, x) => list.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a);
const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;

export function build(cfg) {
  const y = YARNS.find(o => o.id === cfg.yarn) || YARNS[1];
  const F = LOOKS.find(o => o.id === cfg.look) || LOOKS[0], N = k => COLORS[F[k] || k].name;
  const w = 100 / (cfg.st || y.st), h = 100 / (cfg.rd || y.rd), goal = cfg.h * 10;
  let s = goal / 190, best = null;
  for (let i = 0; i < 24; i++) { // Maßstab nachführen, bis die Höhe stimmt
    const P = plan(s, w, h, F), err = Math.abs(P.height - goal);
    if (!best || err < best.err) best = { P, s, err };
    s *= 1 + (goal / P.height - 1) * (i < 8 ? 1 : .4) + (i > 8 ? (i % 2 ? .006 : -.006) : 0);
  }
  const P = best.P; s = best.s;
  const mm = x => x * s, kid = !!cfg.kid;
  const zIdx = z => { let i = P.neck; while (i < P.bodyZ.length - 2 && P.bodyZ[i + 1].z < z) i++; return i; };
  const eyeI = zIdx(P.at(REF.eyeZ)), eyeMm = near(EYES, mm(REF.eye));
  const eyeSt = Math.max(3, Math.round(mm(REF.eyeGap) / w));
  const muzTop = zIdx(P.at(REF.muzzleZ + 14));

  // Runden → lesbare Schritte, gleiche Runden zusammengefasst
  const steps = (rows, { notes = {}, first, offset = 0, from = 0, to = rows.length } = {}) => {
    const out = []; let flip = false;
    for (let i = from; i < to; i++) {
      const r = rows[i], p = rows[i - 1];
      let t;
      if (i === 0) t = first || { text: `${r.n} fM in einen Fadenring`, uses: 0, makes: r.n };
      else { if (r.n !== p.n) flip = !flip; t = round(p.n, r.n, flip && Math.min(r.n, p.n) >= 18); }
      const swap = i > 0 && p.c !== r.c, last = out.at(-1);
      if (last && last.type === "rd" && !swap && !notes[i - 1] && last.n === r.n && p.n === r.n && i > from && last.same)
        { last.b = i + 1 + offset; last.idx[1] = i; }
      else out.push({ type: "rd", a: i + 1 + offset, b: i + 1 + offset, n: r.n, c: r.c, swap, same: i > 0 && p.n === r.n, text: t.text, uses: t.uses, makes: t.makes, prev: i ? p.n : 0, idx: [i, i] });
      if (notes[i]) out.push({ type: "note", text: notes[i], idx: [i, i] });
    }
    return out;
  };

  const legLast = P.leg.length - 1, bl = P.body.length, c = P.bridge, ln = P.legN, n0 = P.body[0].n;
  const scarfCh = Math.round((P.body[P.neck].n * w * 1.12 + mm(REF.scarfEnd) * 2) / w);
  const scarfRows = Math.max(1, Math.round(mm(3.4) / h));
  const tailCh = Math.max(8, Math.round(mm(REF.tail) / w)), curlCh = Math.max(8, Math.round(mm(26) / w));
  const cm = x => (mm(x) / 10).toFixed(1).replace(".", ",").replace(",0", "");
  const decStart = P.body.findIndex((r, i) => i > eyeI && r.n < P.body[i - 1].n);
  const eyeNote = Math.min(bl - 4, Math.max(eyeI + 2, decStart));
  const stuffHead = Math.max(eyeNote + 1, P.body.findIndex((r, i) => i > eyeI && r.n <= 24));
  const headNotes = {};
  headNotes[P.neck + 2] = "Bauch und Hals jetzt fest ausstopfen. Der Hals trägt den Kopf, hier darf es ruhig stramm sein.";
  headNotes[eyeNote] = kid
    ? `Augen und Schnauze jetzt anbringen, solange der Kopf offen ist. Die Augen sitzen auf Höhe von Rd ${eyeI + 1}, die Maße stehen unter „Zusammennähen“.`
    : `Sicherheitsaugen (${eyeMm} mm) zwischen Rd ${eyeI + 1} und ${eyeI + 2} einsetzen, mit ${eyeSt} M Abstand von Mitte zu Mitte. Erst ausrichten, dann die Scheibe aufdrücken.`;
  if (stuffHead < bl - 1) headNotes[stuffHead] = "Kopf fest ausstopfen, zuerst die Wangen, dann den Hinterkopf. In den letzten Runden nachfüllen.";

  const armStuff = Math.floor(P.arm.length * .7);
  const parts = [
    { id: "beine", name: "Beine", make: 2, key: "leg", rows: P.leg,
      intro: `Du beginnst an den Hufen in ${N("huf")} und häkelst nach oben. Beide Beine sind gleich.`,
      steps: steps(P.leg, { notes: { [legLast]: "1. Bein: Faden abschneiden und sichern. 2. Bein: Faden nicht abschneiden, hier geht es mit dem Körper weiter." } }) },
    { id: "koerper", name: "Körper", make: 1, key: "body", rows: P.body, view: [0, P.neck],
      intro: "Die Beine werden mit einer kleinen Luftmaschenbrücke verbunden. Danach wächst der Körper in einem Stück bis zum Hals.",
      steps: [{ type: "note", idx: [-1, -1], text: `Am 2. Bein ${c} LM anschlagen. Mit der nächsten fM ins 1. Bein stechen, so sind beide verbunden.` }]
        .concat(steps(P.body, { to: P.neck, first: { text: `${ln} fM um das 1. Bein, ${c} fM in die LM, ${ln} fM um das 2. Bein, ${c} fM in die Rückseite der LM`, uses: 0, makes: n0 },
          notes: { [Math.min(3, P.rim - 2)]: "Beine ausstopfen. Die Hufe fest, zum Schritt hin etwas lockerer.",
            [P.rim - 1]: `Die nächste Runde, die erste in ${N("pulli")}, nur ins hintere Maschenglied häkeln. Die ${P.body[P.rim - 1].n} freien vorderen Maschenglieder brauchst du gleich für den Hosenbund.`,
            [Math.min(P.rim + 3, P.neck - 1)]: `Hosenbund: ${N("hose")} an der Rückseite anschlingen und je 1 Km in die ${P.body[P.rim - 1].n} freien vorderen Maschenglieder häkeln. Faden sichern.` } })) },
    { id: "kopf", name: "Kopf", make: 1, key: "body", rows: P.body, view: [P.neck, bl],
      intro: "Der Kopf wächst direkt aus dem Hals weiter. Du musst ihn nicht annähen, und er wackelt nicht.",
      steps: steps(P.body, { from: P.neck, notes: headNotes })
        .concat([{ type: "note", idx: [bl - 1, bl - 1], text: "Faden abschneiden, durch die letzten 6 M ziehen, die Öffnung schließen und das Ende im Kopf verstecken." }]) },
    { id: "schnauze", name: "Schnauze", make: 1, key: "muzzle", rows: P.muzzle, intro: `Eine flache Schale in ${N("nase")}, die später auf das Gesicht genäht wird.`,
      steps: steps(P.muzzle, { notes: { [P.muzzle.length - 1]: `Mit 1 Km enden, langen Faden zum Annähen lassen. Zwei Nasenlöcher in Schwarz aufsticken: kurze Bögen im oberen Drittel, ${pl(Math.max(2, Math.round(mm(9) / w)), "M", "M")} Abstand.` } }) },
    { id: "hoerner", name: "Hörner", make: 2, key: "horn", rows: P.horn, intro: "Von der Spitze zum Ansatz. Die Zunahmen immer übereinander setzen, dann biegt sich das Horn von selbst leicht.",
      steps: steps(P.horn, { notes: { [P.horn.length - 1]: "Mit 1 Km enden, langen Faden lassen. Locker ausstopfen. Für den Schwung den Faden an einer Seite innen durch 3 bis 4 Runden ziehen und leicht anspannen." } }) },
    { id: "ohren", name: "Ohren", make: 2, key: "ear", rows: P.ear, intro: `Kleine Kreise, die Mitte in ${N("ohr")}. Gefaltet werden daraus Kuhohren.`,
      steps: steps(P.ear, { notes: { [P.ear.length - 1]: "Mit 1 Km enden, langen Faden lassen. Nicht ausstopfen. Den Kreis unten zur Hälfte falten, die helle Mitte liegt innen, und den Knick mit 2 Stichen fixieren." } }) },
    { id: "arme", name: "Arme", make: 2, key: "arm", rows: P.arm, intro: F.aermel ? `Von der Hand in ${N("fell")} zum kurzen Ärmel. Das bunte Ärmelmuster ist hier als Ringel umgesetzt.` : `Von der Hand in ${N("fell")} zum ${F.kit ? "kurzen " : ""}Ärmel in ${N("pulli")}.`,
      steps: steps(P.arm, { notes: { [armStuff]: "Nur die Hand und den unteren Arm ausstopfen. Oben bleibt der Arm leer, damit er locker hängt.",
        [P.arm.length - 1]: `Öffnung flach legen und mit ${P.arm.at(-1).n / 2} fM durch beide Lagen schließen. Langen Faden lassen.` } }) },
    { id: "schwanz", name: "Schwanz", make: 1, key: "tail", rows: null, intro: `Eine Kordel mit Quaste in ${N("quaste")}.`,
      steps: [{ type: "row", c: F.fell, label: "Kordel", text: `${tailCh + 1} LM anschlagen. Ab der 2. LM zurück: ${tailCh} Km`, n: tailCh },
        { type: "row", c: F.quaste, label: "Quaste", text: `8 Fäden in ${N("quaste")}, je ${Math.ceil(mm(REF.tassel * 2 + 8) / 10)} cm, durch das Ende ziehen, mittig knoten und auf ${cm(REF.tassel)} cm kürzen` }] },
    ...(!F.schal ? [] : [{ id: "schal", name: "Schal", make: 1, key: "scarf", rows: null, intro: "Drei Streifen, der Länge nach gehäkelt. An jedem Ende 5 cm Faden hängen lassen, das werden die Fransen.",
      steps: [{ type: "row", c: F.schal, label: "Anschlag", text: `${scarfCh + 1} LM, nicht zu fest`, n: scarfCh + 1 },
        ...[F.schal, "weiss", "schwarz"].map((k, i) => ({ type: "row", c: k, swap: i > 0, label: scarfRows > 1 ? `${COLORS[k].name}, ${scarfRows} R` : COLORS[k].name, n: scarfCh,
          text: (i ? `Neu anschlingen, ` : `Ab der 2. LM `) + `${scarfCh} fM${i ? " ins hintere Maschenglied" : ""}` + (scarfRows > 1 ? `, ${scarfRows} Reihen` : "") }))] }]),
    { id: "locken", name: "Locken", make: 3, key: "curls", rows: null,
      intro: kid ? "Gehäkelte Spirallocken statt Pfeifenputzer, ohne Draht." : `Aus Pfeifenputzer in ${F.draht[0][0].toUpperCase() + F.draht[0].slice(1)} gedreht.`,
      steps: kid ? [{ type: "row", c: F.locke, label: "Locke", text: `${curlCh + 1} LM. Ab der 2. LM in jede LM 2 fM. Die Locke dreht sich von selbst ein`, n: curlCh * 2 }]
        : [{ type: "row", c: null, hex: F.draht[1], label: "Zuschnitt", text: `3 Stücke Pfeifenputzer, je ${Math.ceil(mm(75) / 10)} cm` },
          { type: "row", c: null, hex: F.draht[1], label: "Drehen", text: "Beide Enden um einen Stift zu kleinen Kringeln wickeln und das Stück in der Mitte knicken. Die Drahtspitzen umbiegen" }] },
  ];

  // Mengen
  const count = { weiss: 0, schwarz: 0 }, need = (c, n) => count[c] = (count[c] || 0) + n;
  const add = (rows, k) => rows.forEach(r => need(r.c, r.n * k));
  add(P.leg, 2); add(P.body, 1); add(P.arm, 2); add(P.horn, 2); add(P.ear, 2); add(P.muzzle, 1);
  need(F.hose, P.body[P.rim].n); need(F.fell, tailCh * 2); if (kid) need(F.locke, curlCh * 6);
  if (F.schal) { for (const k of [F.schal, "weiss", "schwarz"]) need(k, scarfCh * scarfRows); need(F.schal, scarfCh); }
  const lines = (F.stick?.lines || []).map(([c, p]) => { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(mm(p[i][0] - p[i - 1][0]), (p[i][1] - p[i - 1][1]) * (P.neck - P.rim) * h); const n = Math.max(2, Math.round(L / w)); need(c, n); return n; });
  const lo = Math.min(...lines), hi = Math.max(...lines);
  const total = Object.values(count).reduce((a, b) => a + b);
  const yarn = Object.keys(count).map(k => {
    const m = count[k] * w * 6.7 / 1000 * 1.15 + (k === F.quaste ? 16 * mm(60) / 1000 : 0) + 1.5, g = m / y.ll * 50;
    return { c: k, m: Math.ceil(m), g: Math.max(1, Math.ceil(g)), balls: Math.ceil(g / 50) };
  }).sort((a, b) => b.g - a.g);
  let vol = 0; for (let i = 1; i < P.bodyZ.length; i++) vol += Math.PI * P.bodyZ[i].r ** 2 * (P.bodyZ[i].z - P.bodyZ[i - 1].z);
  const fill = Math.max(5, Math.round(vol * 1.12 / 1000 * .04 / 5) * 5);

  const hornIn = Math.max(4, Math.round(mm(22) / w));
  const sew = [
    ...(F.stick ? [{ id: F.stick.id || "trikot", t: F.stick.t, d: `${F.stick.d} ${lines.length > 1 ? "Je etwa" : "Etwa"} ${lo === hi ? lo : `${lo} bis ${hi}`} Km.` }] : []),
    { id: "schnauze", t: "Schnauze", d: `Mittig aufs Gesicht, von Rd ${P.neck + 1} bis Rd ${muzTop + 1}. Rundherum annähen und kurz vor Schluss etwas Füllwatte hineingeben.` },
    { id: "augen", t: "Augen", d: kid ? `Zwei schwarze Kreise mit etwa ${eyeMm} mm Durchmesser aufsticken, auf Höhe von Rd ${eyeI + 1}, ${eyeSt} M von Mitte zu Mitte. Je einen weißen Lichtpunkt setzen.`
      : `Sitzen schon. Außen neben jedes Auge einen weißen Bogen sticken, das macht den Blick lebendig.` },
    { id: "brauen", t: "Augenbrauen", d: `In Schwarz, ${pl(Math.max(1, Math.round(mm(6) / h)), "Rd", "Rd")} über den Augen. Außen tiefer als innen, das gibt Lohmanns treuen Blick.` },
    { id: "hoerner", t: "Hörner", d: `Seitlich oben auf den Kopf, mit etwa ${hornIn} M Platz dazwischen. Die Spitzen zeigen nach außen und oben.` },
    { id: "ohren", t: "Ohren", d: `Direkt unter die Hörner, auf Höhe der Augen. Die Öffnung zeigt nach unten.` },
    { id: "arme", t: "Arme", d: `Links und rechts, ${pl(Math.max(1, Math.round(mm(8) / h)), "Rd", "Rd")} unter dem Hals. Einen Arm nach oben annähen, dann winkt er.` },
    { id: "schwanz", t: "Schwanz", d: "Hinten mittig direkt an den Hosenbund." },
    { id: "locken", t: "Locken", d: kid ? "Zwischen die Hörner nähen, jede mit mehreren Stichen." : "Zwischen den Hörnern durch die Maschen ziehen und innen im Kopf umbiegen, damit kein Draht heraussteht." },
    ...(!F.schal ? [] : [{ id: "schal", t: "Schal", d: "Um den Hals legen, den blauen Streifen nach oben, und seitlich hinten knoten." + (kid ? " Den Knoten festnähen und die Fransen kurz schneiden." : "") }]),
  ];
  // Stückliste: q = Suchwort für den Einkaufslink
  const num = x => String(x).replace(".", ","), use = {};
  for (const [c, t] of [[F.fell, "Kopf, Hände, Ohren, Schwanz"], [F.pulli, F.kit ? "Trikot" : "Pulli"], [F.hose, "Hose"], [F.bein, F.kit ? "Stutzen" : "Beine"], [F.huf, "Hufe"], ...(F.kit ? [[F.sbund, "Stutzenrand"], ...F.kragen.map(c => [c, "Kragen"]), ...F.buend.map(c => [c, "Bündchen"]), ...(F.aermel || []).map(c => [c, "Ärmel"])].filter(([c, t]) => c && !(c === F.pulli && t !== "Stutzenrand")) : [[F.ring, "Beinstreifen"]]), [F.horn, "Hörner"], [F.nase, "Schnauze"], [F.ohr, "Ohrmitte"], [F.quaste, "Quaste"], ...(F.schal ? [[F.schal, "Schal"], ["weiss", "Schal"], ["schwarz", "Schal"]] : []), ["weiss", "Stiche am Auge"], ["schwarz", "gestickte Linien"], ...(F.stick?.lines || []).map(([c]) => [c, F.stick.t]), ...(kid ? [[F.locke, "Locken"]] : [])]) (use[c] ||= []).includes(t) || use[c].push(t);
  const cmUp = x => Math.ceil(mm(x) / 10), box = Math.max(100, Math.ceil(fill * 1.2 / 100) * 100);
  const bom = [
    ...yarn.map(o => ({ c: o.c, n: `${o.g} g`, t: `Baumwollgarn ${COLORS[o.c].name}`, d: `${use[o.c].join(", ")}. Etwa ${o.m} m, ${pl(o.balls, "Knäuel", "Knäuel")} zu 50 g.`, q: `Baumwolle Häkelgarn ${y.ll}m 50g ${COLORS[o.c].q}` })),
    { n: `${fill} g`, t: "Füllwatte", d: `Waschbar, aus Polyester. Ein Beutel mit ${box} g reicht sicher.`, q: "Füllwatte Polyester waschbar Kuscheltiere" },
    ...(kid ? [] : [{ n: "2 Stück", t: `Sicherheitsaugen, ${eyeMm} mm`, d: "Schwarz mit klarem Rand, mit Sicherungsscheiben.", q: `Sicherheitsaugen ${eyeMm} mm schwarz Amigurumi` },
      { n: `${cmUp(225)} cm`, t: `Pfeifenputzer, ${F.draht[0]}`, d: "Für die drei Locken, auch Chenilledraht genannt.", q: `Pfeifenputzer ${F.draht[0]} Chenilledraht` }]),
    { n: "1 Stück", t: `Häkelnadel, ${num(y.hook)} mm`, d: "Im Zweifel eine Nummer kleiner. Die Füllung darf nicht durchscheinen.", q: `Häkelnadel ${num(y.hook)} mm ergonomisch` },
    { n: "1 Stück", t: "Wollnadel, stumpf", d: "Zum Annähen, Sticken und Vernähen.", q: "Wollnadel stumpf Set" },
    { n: "2 Stück", t: "Maschenmarkierer", d: "Einer für den Rundenanfang, einer zum Merken der Augenrunde.", q: "Maschenmarkierer Häkeln" },
    { n: "10 Stück", t: "Stecknadeln", d: "Zum Ausrichten von Schnauze, Ohren und Hörnern vor dem Nähen. Danach nachzählen.", q: "Stecknadeln Glaskopf" },
    { n: "1 Stück", t: "Kleine Schere", d: "Eine spitze Fadenschere ist am besten.", q: "Fadenschere spitz" },
  ];
  return { cfg, look: F, yarnDef: y, w, h, s, P, parts, sew, bom, yarn, fill, total, kid,
    eye: { mm: eyeMm, i: eyeI, st: eyeSt }, scarfCh, tailCh,
    heightCm: P.height / 10, bodyCm: P.headTop / 10, hours: Math.max(3, Math.round(total / 420 + 3)),
    maxN: Math.max(...P.body.map(r => r.n)) };
}
