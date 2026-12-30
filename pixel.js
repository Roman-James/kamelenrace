// Alles op het scherm wordt klein getekend, met reliëf en rasterpatroon, en daarna 2x grof vergroot.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - .47);
export const doek = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
import { ZWAAR } from './spel.js';
const klem = v => v < 0 ? 0 : v > 1 ? 1 : v;

// Kleurverlopen van boven naar beneden: [plek, kleur]
const V = {
  goud: [[0, '#ffffff'], [.28, '#fff0a0'], [.48, '#ffb822'], [.53, '#8a2c06'], [.68, '#e87a18'], [.88, '#ffe070'], [1, '#fff8d0']],
  zilver: [[0, '#ffffff'], [.3, '#d8e4ff'], [.48, '#8ea2d8'], [.53, '#2c3468'], [.7, '#7f92cc'], [.9, '#e4ecff'], [1, '#ffffff']],
  wit: [[0, '#ffffff'], [.6, '#fff3cf'], [1, '#ffcf70']],
  0: [[0, '#8aa8ff'], [.4, '#2f55ff'], [.6, '#1430c0'], [1, '#3f66ff']],
  1: [[0, '#ff9080'], [.4, '#f0142a'], [.6, '#a80014'], [1, '#ff3a3a']],
  2: [[0, '#ffe060'], [.4, '#ff9c08'], [.6, '#d06000'], [1, '#ffb020']],
  3: [[0, '#80f088'], [.4, '#14a438'], [.6, '#046420'], [1, '#30c850']],
  d0: [[0, '#3a5cff'], [1, '#10289c']], d1: [[0, '#ff2438'], [1, '#a0000e']], d2: [[0, '#ff9c10'], [1, '#c85800']], d3: [[0, '#18b040'], [1, '#04601c']],
  grijs: [[0, '#c8ccd8'], [.45, '#777d90'], [.55, '#444858'], [1, '#8a90a4']],
  oranje: [[0, '#ffe890'], [.4, '#ff9a18'], [.6, '#c85a00'], [1, '#ffb030']],
};
export const KLEUR = ['#2447e8', '#e01024', '#f08200', '#0f9434'];
function kleurOp(verloop, t) {
  for (let i = 1; i < verloop.length; i++) if (t <= verloop[i][0]) {
    const [a, ca] = verloop[i - 1], [b, cb] = verloop[i], f = klem((t - a) / (b - a)), x = hex(ca), y = hex(cb); return x.map((v, k) => v + (y[k] - v) * f);
  } return hex(verloop.at(-1)[1]);
}

// Maakt van een zwart-wit vorm een glimmend stuk gegoten plastic.
export function relief(bron, { verloop = 'goud', bol = 3, rand = 2, diep = 2, randKleur = '#2a0510', zijKleur = '#7a3008', glans = .8, boven = 0, onder } = {}) {
  const w = bron.width, h = bron.height, A = bron.getContext('2d').getImageData(0, 0, w, h).data, uit = doek(w, h), g = uit.getContext('2d'), im = g.createImageData(w, h), D = im.data;
  const m = new Float32Array(w * h), B = bol + 1; let y0 = h, y1 = 0;
  for (let i = 0; i < w * h; i++) if (A[i * 4 + 3] > 115) { m[i] = B; const y = i / w | 0; y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (onder) { y0 = boven; y1 = onder; }
  const at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : m[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y * w + x]) m[y * w + x] = Math.min(m[y * w + x], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.4, at(x + 1, y - 1) + 1.4);
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) if (m[y * w + x]) m[y * w + x] = Math.min(m[y * w + x], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.4, at(x - 1, y + 1) + 1.4);
  const H = (x, y) => { const t = Math.min(1, at(x, y) / B); return Math.sqrt(1 - (1 - t) ** 2) * bol; };
  const vl = Array.isArray(verloop) ? verloop : V[verloop], rij = []; for (let y = 0; y < h; y++) rij.push(kleurOp(vl, klem((y - y0) / Math.max(1, y1 - y0))));
  const rk = hex(randKleur), zk = hex(zijKleur), zet = (i, c) => { D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255; };
  const inRand = (x, y) => { for (let b = -rand; b <= rand; b++) for (let a = -rand; a <= rand; a++) if (a * a + b * b <= rand * rand + 1 && at(x + a, y + b)) return true; return false; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (m[y * w + x]) {
      const nx = H(x - 1, y) - H(x + 1, y), ny = H(x, y - 1) - H(x, y + 1), l = Math.hypot(nx, ny, 1.6), li = (-.5 * nx - .72 * ny) / l;
      const sp = Math.max(0, li * .8 + .5 / l * 1.6 - .62) * glans * 2.2, d = BAYER[(y & 3) * 4 + (x & 3)];
      zet(i, rij[y].map(v => { let c = v / 255 * (1 + li * .75) + sp; return Math.round(klem(c) * 11 + d * .95) / 11 * 255; }));
    } else if (rand && inRand(x, y)) zet(i, rk);
    else if (diep) { let z = 0; for (let q = 1; q <= diep + 1 && !z; q++) if (inRand(x, y - q)) z = q; if (z) zet(i, z > diep ? rk : zk); }
  }
  g.putImageData(im, 0, 0); return uit;
}

const meet = doek(1, 1).getContext('2d');
export function tekstVorm(t, px, font = 'Chango', marge = 6) {
  t = t.replace(/f(?=[il])/g, 'f\u200c'); // geen aan elkaar geplakte fi en fl
  const f = `${font === 'Verdana' ? 'bold ' : ''}${px}px ${font}${font === 'Verdana' ? ',Tahoma,"DejaVu Sans",sans-serif' : ''}`; meet.font = f;
  const w = Math.ceil(meet.measureText(t).width), c = doek(w + marge * 2, Math.ceil(px * 1.12) + marge * 2), g = c.getContext('2d');
  g.font = f; g.letterSpacing = '0.02px'; g.textBaseline = 'alphabetic'; g.fillText(t, marge, marge + Math.round(px * .86)); return c;
}
export function plat(vorm, kleur) { // scherpe letters zonder grijstinten, zoals vroeger
  const g = vorm.getContext('2d'), im = g.getImageData(0, 0, vorm.width, vorm.height), k = hex(kleur);
  for (let i = 0; i < im.data.length; i += 4) { const a = im.data[i + 3] > 105; im.data[i] = k[0]; im.data[i + 1] = k[1]; im.data[i + 2] = k[2]; im.data[i + 3] = a ? 255 : 0; }
  g.putImageData(im, 0, 0); return vorm;
}
export function groter(c, k = 2) { const u = doek(c.width * k, c.height * k), g = u.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, u.width, u.height); u.style.width = u.width + 'px'; u.style.height = u.height + 'px'; return u; }

const kast = new Map();
const onthoud = (sleutel, maak) => { if (!kast.has(sleutel)) { if (kast.size > 400) kast.clear(); kast.set(sleutel, maak()); } return kast.get(sleutel); };
export const tekst = (t, px, opt = {}) => onthoud('t' + t + px + JSON.stringify(opt), () => opt.plat ? plat(tekstVorm(t, px, opt.font, 1), opt.plat) : relief(tekstVorm(t, px, opt.font, opt.marge ?? 6), opt));

// Zet een pixeltekst in een element, met gewone tekst ernaast voor voorleessoftware.
export const KLEIN = { font: 'Verdana', verloop: 'wit', bol: 1, rand: 1, diep: 1, marge: 3, glans: .3, zijKleur: '#200408' };
export function schrijf(el, t, px, opt) {
  const s = document.createElement('span'); s.className = 'sr'; s.textContent = t;
  const c = groter(tekst(t, px, opt)); c.setAttribute('aria-hidden', 'true'); el.replaceChildren(s, c); return el;
}
export function vormPad(w, h, r, marge = 0) { const c = doek(w, h), g = c.getContext('2d'); g.beginPath(); if (r === 'ovaal') g.ellipse(w / 2, h / 2, w / 2 - marge, h / 2 - marge, 0, 0, 7); else g.roundRect(marge, marge, w - marge * 2, h - marge * 2, Math.max(0, r - marge)); g.fill(); return c; }

// Bolle kermisknop met een ring van goud of chroom.
export function knop(el, regels, { w, h, kleur = 3, r = 99, px = 22, ring = 'goud', sub } = {}) {
  regels = [].concat(regels);
  const c = onthoud('k' + JSON.stringify([regels, w, h, kleur, r, px, ring, sub]), () => {
    const c = doek(w, h + 4), g = c.getContext('2d'), R = r === 'ovaal' ? r : Math.min(r, h / 2);
    g.drawImage(relief(vormPad(w, h + 4, R, 0), { verloop: [[0, '#1a0306'], [1, '#1a0306']], rand: 0, diep: 0, bol: 1, glans: 0 }), 0, 0);
    g.drawImage(relief(vormPad(w, h, R, 1), { verloop: ring, bol: 3, rand: 0, diep: 0 }), 0, 0);
    g.drawImage(relief(vormPad(w, h, R, 5), { verloop: [[0, '#1a0306'], [1, '#1a0306']], rand: 0, diep: 0, bol: 1, glans: 0 }), 0, 0);
    g.drawImage(relief(vormPad(w, h, R, 6), { verloop: kleur, bol: Math.min(13, h / 4 | 0), rand: 0, diep: 0, glans: .55 }), 0, 0);
    // glansvlek
    const gl = doek(w, h), q = gl.getContext('2d'); q.beginPath(); if (R === 'ovaal') q.ellipse(w / 2, h * .25, w * .3, h * .13, 0, 0, 7); else q.roundRect(Math.max(10, h * .24), 8, w - 2 * Math.max(10, h * .24), h * .24, h * .12); q.fill();
    const a = q.getImageData(0, 0, w, h); for (let i = 0; i < a.data.length; i += 4) { const x = i / 4 % w, y = i / 4 / w | 0; const v = a.data[i + 3] > 120 && .62 - (y / h) * 1.5 > BAYER[(y & 3) * 4 + (x & 3)] + .47 - .12; a.data[i] = a.data[i + 1] = a.data[i + 2] = 255; a.data[i + 3] = v ? 190 : 0; } q.putImageData(a, 0, 0); g.drawImage(gl, 0, 0);
    const lh = px * 1.0, tot = lh * regels.length + (sub ? 12 : 0); let y = (h - tot) / 2 - 6 - px * .02;
    for (const t of regels) { const tt = tekst(t, px, px < 17 ? KLEIN : { verloop: 'wit', rand: 1, diep: 2, bol: 2, zijKleur: '#4a0a08' }); g.drawImage(tt, Math.round((w - tt.width) / 2), Math.round(y) + (px < 17 ? 4 : 0)); y += lh; }
    if (sub) { const s = tekst(sub, 16, { font: 'VT323', plat: '#ffe9a8' }); g.drawImage(s, Math.round((w - s.width) / 2), Math.round(y + 7)); }
    return c;
  });
  const s = document.createElement('span'); s.className = 'sr'; s.textContent = regels.join(' ');
  const k = groter(c); k.setAttribute('aria-hidden', 'true'); el.classList.add('pk'); el.style.width = k.style.width; el.style.height = k.style.height; el.replaceChildren(s, k); return el;
}

export function balk(el, w, h, verloop) { const c = groter(onthoud('b' + w + h + verloop, () => relief(vormPad(w, h, 0), { verloop, bol: 3, rand: 0, diep: 0 }))); el.style.background = `url(${c.toDataURL()}) 0 0/100% 100%`; }
export const VORM = [
  'M50 3C40 24 8 40 8 62c0 20 24 27 37 11-1 12-6 18-14 25h38c-8-7-13-13-14-25 13 16 37 9 37-11C92 40 60 24 50 3Z',
  'M50 96C40 76 5 57 5 30 5 5 38 0 50 25 62 0 95 5 95 30c0 27-35 46-45 66Z',
  'M50 2 86 50 50 98 14 50Z',
  'M50 3c-17 0-25 15-19 29 2 4 4 7 6 9C22 35 4 43 4 61c0 21 27 26 39 9-1 13-6 20-14 28h42c-8-8-13-15-14-28 12 17 39 12 39-9 0-18-18-26-33-20 2-2 4-5 6-9C75 18 67 3 50 3Z'];
export const symbool = (s, maat, opt = {}) => onthoud('s' + s + maat + JSON.stringify(opt), () => {
  const mg = opt.marge ?? 0, c = doek(maat + mg * 2, maat + mg * 2), g = c.getContext('2d'); g.translate(mg, mg); g.scale(maat / 100, maat / 100); g.fill(new Path2D(VORM[s]));
  return relief(c, { bol: maat > 20 ? 4 : 1, rand: 0, diep: 0, glans: .5, ...opt, verloop: opt.verloop ?? (maat < 20 ? 'd' + s : s) });
});

// ---- speelkaarten, 72x101
export const RANG = { 11: 'B', 12: 'V', 13: 'H', 14: 'A' };
let papier, ruiters; export const zetBeelden = (p, r) => { papier = p; ruiters = r; };
function vel(w, h, r, maak) {
  const c = doek(w, h), g = c.getContext('2d'); g.drawImage(vormPad(w, h, r), 0, 0); plat(c, '#241008');
  const b = doek(w, h), q = b.getContext('2d'); q.drawImage(plat(vormPad(w, h, r, 1), '#ffffff'), 0, 0); q.globalCompositeOperation = 'source-in'; q.drawImage(papier, (w * 7) % 90, 20, w, h, 0, 0, w, h); q.globalCompositeOperation = 'source-atop'; q.imageSmoothingEnabled = false;
  maak(q); q.fillStyle = 'rgba(255,255,255,.75)'; q.fillRect(2, 1, w - 4, 1); q.fillRect(1, 2, 1, h - 4); q.fillStyle = 'rgba(110,60,20,.55)'; q.fillRect(2, h - 2, w - 4, 1); q.fillRect(w - 2, 2, 1, h - 4); q.fillStyle = 'rgba(110,60,20,.25)'; q.fillRect(2, h - 3, w - 4, 1); q.fillRect(w - 3, 2, 1, h - 4);
  g.drawImage(b, 0, 0); return c;
}
const PIPS = { 2: [[50, 0], [50, 100]], 3: [[50, 0], [50, 50], [50, 100]], 4: [[0, 0], [100, 0], [0, 100], [100, 100]] };
PIPS[5] = [...PIPS[4], [50, 50]]; PIPS[6] = [...PIPS[4], [0, 50], [100, 50]]; PIPS[7] = [...PIPS[6], [50, 25]]; PIPS[8] = [...PIPS[7], [50, 75]];
const acht = [0, 33.3, 66.6, 100].flatMap(y => [[0, y], [100, y]]); PIPS[9] = [...acht, [50, 50]]; PIPS[10] = [...acht, [50, 16.6], [50, 83.3]];
const label = r => RANG[r] || String(r);
const keerOm = (g, w, h, f) => { f(); g.save(); g.translate(w, h); g.scale(-1, -1); f(); g.restore(); };
export const kaart = (s, r) => onthoud(`c${s}-${r}`, () => vel(72, 101, 5, g => {
  const hoek = () => { const t = tekst(label(r), r === 10 ? 12 : 15, { verloop: 'd' + s, bol: 1, glans: .3, rand: 0, diep: 0, marge: 0 }); g.drawImage(t, Math.round(9.5 - t.width / 2), r === 10 ? 4 : 2); g.drawImage(symbool(s, 11), 4, 18); };
  if (r === 14) { g.drawImage(symbool(s, 40), 16, 30); keerOm(g, 72, 101, hoek); } else if (r > 10) {
    const b = { 11: ['#ffd890', '#e89040'], 12: ['#ffc0d8', '#c84890'], 13: ['#c8b0ff', '#5a38b8'] }[r];
    g.drawImage(relief(vormPad(44, 85, 0), { verloop: 'goud', bol: 2, rand: 0, diep: 0 }), 14, 8);
    g.drawImage(relief(vormPad(38, 79, 0), { verloop: [[0, b[0]], [.5, b[1]], [1, b[0]]], bol: 1, rand: 0, diep: 0, glans: 0 }), 17, 11);
    keerOm(g, 72, 101, () => { g.save(); g.beginPath(); g.rect(17, 11, 38, 39.5); g.clip(); g.drawImage(ruiters[s], 128, 58, 118, 122, 17, 11, 38, 39.5); g.restore(); hoek(); });
    g.drawImage(relief(vormPad(38, 3, 0), { verloop: 'goud', bol: 1, rand: 0, diep: 0 }), 17, 49);
  } else {
    for (const [x, y] of PIPS[r]) { const p = symbool(s, 14), a = Math.round(19 + x * .2), b = Math.round(10 + y * .67); if (y > 50) { g.save(); g.translate(a + 14, b + 14); g.scale(-1, -1); g.drawImage(p, 0, 0); g.restore(); } else g.drawImage(p, a, b); }
    keerOm(g, 72, 101, hoek);
  }
}));
export const rug = (w = 72, h = 101) => onthoud(`r${w}`, () => vel(w, h, w > 50 ? 5 : 3, g => {
  const m = w > 50 ? 5 : 3, v = doek(w, h), q = v.getContext('2d'); q.fillRect(m, m, w - 2 * m, h - 2 * m);
  g.drawImage(relief(v, { verloop: [[0, '#c01428'], [.5, '#8a0818'], [1, '#c01428']], bol: 2, rand: 0, diep: 0, glans: .3 }), 0, 0);
  const l = doek(w, h), z = l.getContext('2d'); z.beginPath(); z.rect(m + 2, m + 2, w - 2 * m - 4, h - 2 * m - 4); z.clip(); z.lineWidth = 2; for (let i = -h; i < w + h; i += 12) { z.moveTo(i, 0); z.lineTo(i + h, h); z.moveTo(i, 0); z.lineTo(i - h, h); } z.stroke();
  g.drawImage(relief(l, { verloop: 'goud', bol: 1, rand: 0, diep: 0, glans: .4 }), 0, 0);
}));
export const mini = (s, r) => onthoud(`m${s}-${r}`, () => vel(28, 38, 3, g => { const t = tekst(label(r), r === 10 ? 13 : 16, { verloop: 'd' + s, bol: 1, glans: .3, rand: 0, diep: 0, marge: 0 }); g.drawImage(t, Math.round(14 - t.width / 2), 2); g.drawImage(symbool(s, 14), 7, 20); }));
export const strafVoor = s => onthoud('sv' + s, () => vel(34, 48, 3, g => g.drawImage(symbool(s, 26), 4, 11)));
export const strafRug = n => onthoud('sr' + n, () => { const c = doek(34, 48), g = c.getContext('2d'); g.drawImage(rug(34, 48), 0, 0); if (ZWAAR.includes(n)) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(16,0,24,.72)'; g.fillRect(3, 3, 28, 42); g.globalCompositeOperation = 'source-over'; for (const [kl, d] of [['#3a0408', 1], ['#ff6a30', 0]]) { g.fillStyle = kl; for (const x of [10, 16, 22]) for (let i = 0; i < 4; i++) { g.fillRect(x + i - 2 + d, 38 - i + d, 2, 1); g.fillRect(x + i - 2 + d, 38 + i + d, 2, 1); } } } const t = tekst(String(n), n > 9 ? 17 : 21, { verloop: ZWAAR.includes(n) ? 'wit' : 'goud', bol: 2, rand: 2, diep: 1, marge: 4 }); g.drawImage(t, Math.round(17 - t.width / 2), Math.round(24 - t.height / 2)); return c; });
// Speelvilt met langzaam schuivende symbolen
export function vilt() {
  const c = doek(192, 192), g = c.getContext('2d'); g.globalAlpha = .34;
  [[0, 22, 20], [1, 118, 20], [2, 22, 116], [3, 118, 116]].forEach(([s, x, y]) => g.drawImage(symbool(s, 50, { verloop: [[0, '#0a5a36'], [1, '#063a22']], bol: 3, glans: .2 }), x, y));
  document.documentElement.style.setProperty('--symbolen', `url(${groter(c).toDataURL()})`);
}
