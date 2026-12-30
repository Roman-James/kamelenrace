// Tekent de kermisbaan op halve grootte, daarna grof opgeblazen naar het hele venster.
import { doek, relief, vormPad, tekst, symbool, strafVoor, strafRug, zetBeelden } from './pixel.js';
const scherm = document.getElementById('baan'), g = scherm.getContext('2d');
const laad = n => { const i = new Image(); i.src = `img/${n}.png`; return i; }, vier4 = n => [0, 1, 2, 3].map(i => laad(n + i));
const lucht = laad('lucht'), hout = laad('hout'), papier = laad('papier'), paal = [laad('paal0'), laad('paal1')], plafond = laad('plafond'), luifel = laad('luifel'), zand = vier4('zand'), streep = vier4('streep'), kameel = vier4('kameel'), blij = vier4('blij'), sip = vier4('sip'), groot = vier4('groot');
export const klaar = Promise.all([lucht, hout, papier, plafond, luifel, ...paal, ...zand, ...streep, ...blij, ...sip, ...kameel, ...groot].map(i => i.decode())).then(() => zetBeelden(papier, groot));

const BAAN = [226, 277, 330, 385], NEUS0 = 142;
let FINISH = 706, B = 960, dy = 0, zicht = 758; // breedte, extra hoogte en zichtbare breedte naast het bord
export function maat(w, h) { scherm.width = w; scherm.height = h; B = w / 2; dy = h / 2 - 540; zicht = B - 202; FINISH = 706 + Math.floor((zicht - 758) / 58) * 58; }
let vakken = 10;
const neusX = v => NEUS0 + (FINISH + 6 - NEUS0) / vakken * v;
const k = [0, 1, 2, 3].map(() => ({ x: 0, van: 0, naar: 0, t0: 0, duur: 0, fase: Math.random() }));
let straf = [], stof = [], snippers = [], vuur = [], alarm = 0, feest = 0, cam = { z: 1, van: 1, naar: 1, t0: 0, duur: 1, s: 0 }, flits = 0, demo = false, demoT = 0;
const soepel = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;

export function zetRace(r, n = 10, metStraf = true) {
  vakken = r ? r.vakken : n; demo = false;
  k.forEach((c, s) => { c.x = c.van = c.naar = r ? r.pos[s] : 0; c.duur = 0; c.pose = null; c.traag = 1; }); cam = { z: 1, van: 1, naar: 1, t0: 0, duur: 1, s: 0 }; flits = 0;
  straf = r ? r.straf.map((kaart, i) => ({ kaart, open: i < r.om ? 1 : 0, t0: 0 })) : Array.from({ length: metStraf ? n - 1 : 0 }, () => ({ kaart: null, open: 0, t0: 0 }));
  snippers = []; feest = 0; alarm = 0;
}
export function zetDemo(n, metStraf) { zetRace(null, n, false); demo = true; demoT = performance.now() + 900; }
export function loop(s, naar, duur) { Object.assign(k[s], { van: k[s].x, naar, t0: performance.now(), duur }); }
// Slowmotion: de camera kruipt naar de finish terwijl deze kameel eroverheen galoppeert.
export function finale(s, duur) { loop(s, vakken + 26 / ((FINISH + 6 - NEUS0) / vakken), duur); k[s].traag = .42; zoom(1.75, s, 700); }
export function zoom(naar, s = cam.s, duur = 700) { cam = { z: cam.z, van: cam.z, naar, t0: performance.now(), duur, s }; }
export function draaiStraf(i) { straf[i].t0 = performance.now(); alarm = performance.now() + 2000; }
export function vier(s) {
  feest = flits = performance.now(); k.forEach((c, i) => { c.pose = i === s ? 'blij' : 'sip'; c.p0 = performance.now() + (i === s ? 0 : 350 + i * 130); });
  for (let i = 0; i < 260; i++) snippers.push({ x: Math.random() * zicht, y: -Math.random() * 320, vx: Math.random() - .5, vy: 1 + Math.random() * 1.6, r: Math.random() * 7, c: ['#ff2a3c', '#ffd21a', '#2fe05a', '#3aa0ff', '#ff5ad2', '#fff'][i % 6] });
}
function pijl() {
  const x = 60 + Math.random() * (B - 120), y = 65 + Math.random() * 80, c = [['#fff6c0', '#ffc020', '#e05a00'], ['#ffd0ff', '#ff50c8', '#8a1080'], ['#d0ffff', '#40c8ff', '#2040c0'], ['#e0ffd0', '#50f060', '#108030']][Math.random() * 4 | 0];
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283, v = (i % 2 ? 1.5 : .85) * (.9 + Math.random() * .2); vuur.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c }); }
}

// ---- lampjes
const LK = [['#dfe6ff', '#5a7cff', '#1a35c8'], ['#ffe0dc', '#ff3a44', '#a80818'], ['#fff4c0', '#ffb020', '#c06000'], ['#e0ffd8', '#38e058', '#08762a']];
const bol = (kern, rand, mat = 9, glim = '#fff') => {
  const c = doek(mat, mat), h = c.getContext('2d'), m = (mat - 1) / 2;
  for (let y = 0; y < mat; y++) for (let x = 0; x < mat; x++) { const d = Math.hypot(x - m, y - m) / m; if (d > 1.08) continue; h.fillStyle = Math.hypot(x - m * .7, y - m * .7) / m < .34 ? glim : d < .72 ? kern : rand; h.fillRect(x, y, 1, 1); }
  return c;
};
const AAN = bol('#ffe58a', '#e88a1c'), UITL = bol('#8a4a18', '#4a1c0c', 9, '#c8843c'), ROOD = bol('#ff6a50', '#c00818');
const vakAan = LK.map(c => bol(c[1], c[2], 11, c[0])), vakUit = [['#34448a', '#182150', '#8496e0'], ['#7c262c', '#460e14', '#d8787c'], ['#8a5c20', '#4c2e0c', '#e0b060'], ['#24683a', '#0e3818', '#78c88a']].map(c => bol(c[0], c[1], 11, c[2]));
const gloed = kleur => { const c = doek(40, 40), h = c.getContext('2d'), q = h.createRadialGradient(20, 20, 1, 20, 20, 20); q.addColorStop(0, kleur); q.addColorStop(1, 'transparent'); h.fillStyle = q; h.fillRect(0, 0, 40, 40); return c; };
const GEEL = gloed('rgba(255,170,50,.42)'), RGL = gloed('rgba(255,30,30,.5)'), vakGl = ['rgba(80,120,255,.75)', 'rgba(255,40,50,.7)', 'rgba(255,170,30,.65)', 'rgba(60,255,90,.6)'].map(gloed);
const bij = f => { g.globalCompositeOperation = 'lighter'; f(); g.globalCompositeOperation = 'source-over'; };

function lampen(nu) {
  const tik = Math.floor(nu / (feest ? 90 : 260)), rood = nu < alarm;
  [[7, 24, .7], [22, 30, .85], [39, 38, 1]].forEach(([y, stap, sc], rij) => {
    let i = 0;
    for (let x = 380 - Math.ceil(380 / stap) * stap; x < B + 20; x += stap, i++) {
      const aan = rood ? (Math.floor(nu / 140) + i) % 2 : (i + tik + rij) % 4 !== 0, w = 9 * sc;
      if (aan) bij(() => g.drawImage(rood ? RGL : GEEL, x - 20 * sc, y - 20 * sc, 40 * sc, 40 * sc));
      g.drawImage(aan ? (rood ? ROOD : AAN) : UITL, Math.round(x - w / 2), Math.round(y - w / 2), w, w);
    }
  });
}
function kaartje(i, nu) {
  const c = straf[i], x = neusX(i + 1), dt = nu - c.t0;
  if (c.t0) { c.open = klem((dt - 350) / 420); if (dt > 2500) c.t0 = 0; }
  const hoek = Math.sin(nu / 700 + i * 1.3) * .025 + (c.t0 ? Math.sin(dt / 55) * .22 * Math.exp(-dt / 800) : 0);
  g.save(); g.translate(x, 51); g.rotate(hoek); g.fillStyle = '#caa24a'; g.fillRect(-9, 0, 1, 9); g.fillRect(8, 0, 1, 9);
  g.translate(0, 32); g.scale(Math.max(.04, Math.abs(Math.cos(c.open * Math.PI))), 1);
  g.fillStyle = 'rgba(20,0,30,.4)'; g.fillRect(-14, -21, 34, 48);
  g.drawImage(c.open < .5 || !c.kaart ? strafRug(i + 1) : strafVoor(c.kaart.s), -17, -24); g.restore();
}
const klem = v => Math.max(0, Math.min(1, v));

let bord, plaat;
function maakBorden() {
  bord = doek(76, 30); const h = bord.getContext('2d');
  h.drawImage(relief(vormPad(76, 30, 4), { verloop: 'goud', bol: 3, rand: 0, diep: 0 }), 0, 0); h.drawImage(relief(vormPad(76, 30, 3, 4), { verloop: 1, bol: 2, rand: 0, diep: 0 }), 0, 0);
  const t = tekst('FINISH', 14, { verloop: 'wit', bol: 2, rand: 1, diep: 1, marge: 3, zijKleur: '#5a0008' }); h.drawImage(t, Math.round(38 - t.width / 2), 5);
  plaat = [0, 1, 2, 3].map(s => { const c = doek(32, 34), q = c.getContext('2d'); q.drawImage(relief(vormPad(32, 34, 'ovaal', 0), { verloop: [[0, '#1a0608'], [1, '#1a0608']], bol: 1, rand: 0, diep: 0, glans: 0 }), 0, 0); q.drawImage(relief(vormPad(32, 32, 'ovaal', 1), { verloop: 'goud', bol: 3, rand: 0, diep: 0 }), 0, 0); q.drawImage(relief(vormPad(32, 32, 'ovaal', 4), { verloop: 'wit', bol: 3, rand: 0, diep: 0, glans: .3 }), 0, 0); q.drawImage(symbool(s, 20), 6, 6); return c; });
}

let vorige = 0;
function teken(nu) {
  requestAnimationFrame(teken);
  const dt = Math.min(50, nu - vorige); vorige = nu;
  g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false;
  if (cam.z !== cam.naar) cam.z = cam.van + (cam.naar - cam.van) * soepel(klem((nu - cam.t0) / cam.duur));
  if (cam.z > 1.001) { const vw = zicht / cam.z, vh = (418 + dy) / cam.z, ox = Math.max(0, Math.min(zicht - vw, FINISH - vw * .62)), oy = Math.max(0, Math.min(418 + dy - vh, BAAN[cam.s] + dy - vh * .76)); g.scale(cam.z, cam.z); g.translate(-ox, -oy); }
  g.drawImage(lucht, 0, dy - 130); g.save(); g.translate(0, dy);
  if ((demo || feest) && Math.random() < dt / (feest ? 420 : 1100)) pijl();
  vuur = vuur.filter(p => { p.x += p.vx * dt / 17; p.y += p.vy * dt / 17; p.vy += .018 * dt / 17; p.vx *= .985; p.l -= dt / 1500; if (p.l <= 0) return false; if (p.l > .25 || Math.random() < .5) { const z = p.l > .6 ? 3 : 2; g.fillStyle = p.c[p.l > .75 ? 0 : p.l > .4 ? 1 : 2]; g.fillRect(p.x | 0, p.y | 0, z, z); } return true; });
  g.restore(); g.drawImage(plafond, 0, 6); g.drawImage(plafond, 0, 0);
  lampen(nu);
  if (demo && nu > demoT) {
    demoT = nu + 420;
    if (k.some(c => c.naar >= vakken)) { if (k.every(c => !c.duur)) { k.forEach((c, s) => loop(s, 0, 2200)); demoT = nu + 3000; } }
    else { const vrij = [0, 1, 2, 3].filter(s => !k[s].duur), s = vrij[Math.random() * vrij.length | 0]; if (s !== undefined) loop(s, k[s].x + 1, 850); }
  }
  for (let i = 0; i < straf.length; i++) kaartje(i, nu);
  g.drawImage(luifel, 0, 36);
  g.drawImage(paal[0], 0, 0, 22, 124, FINISH + 1, 84, 22, 124); for (let y = 208; y < 124 + dy; y += 88) g.drawImage(paal[0], 0, 32, 22, 88, FINISH + 1, y, 22, 88); g.drawImage(paal[0], 0, 40, 22, 110, FINISH + 1, 124 + dy, 22, 110); g.fillStyle = '#caa24a'; g.fillRect(FINISH - 14, 50, 1, 8); g.fillRect(FINISH + 38, 50, 1, 8); g.drawImage(bord, FINISH + 12 - 38, 57);
  g.save(); g.translate(0, dy);
  for (let s = 0; s < 4; s++) {
    const c = k[s], im = kameel[s], w = im.width / 12, h = im.height, y = BAAN[s]; let rent = false;
    if (c.duur) {
      const t = klem((nu - c.t0) / c.duur); c.x = c.van + (c.naar - c.van) * soepel(t); rent = true; c.fase += (c.naar < c.van ? -1 : 1) * dt / 520 * c.traag;
      if (Math.random() < dt / 34) stof.push({ x: neusX(c.x) - w * .75 + Math.random() * w * .5, y: y - 2, vx: -Math.random() * .8 * Math.sign(c.naar - c.van), vy: -Math.random() * .9, l: 1, s });
      if (t >= 1) { c.duur = 0; c.traag = 1; }
    }
    const f = ((Math.floor(c.fase * 12) % 12) + 12) % 12, wieg = rent ? 0 : Math.sin(nu / 420 + s * 1.7) * 1.2;
    if (c.pose && nu > c.p0) dierOp(g, c.pose, s, neusX(c.x) - w * .95 - w / 3.8 * (c.pose === 'blij' ? .5 : .2) + (c.pose === 'blij' ? 34 : 0), y + (c.pose === 'blij' ? 17 : 4), nu - c.p0);
    else g.drawImage(im, f * w, 0, w, h, neusX(c.x) - w * .95, y - h + 13 + wieg, w, h);
    stof = stof.filter(p => { if (p.s !== s) return true; p.x += p.vx; p.y += p.vy; p.l -= dt / 650; if (p.l <= 0) return false; const z = p.l > .5 ? 4 : 2; g.fillStyle = p.l > .6 ? '#f0c078' : '#b87c3c'; g.fillRect(p.x | 0, p.y | 0, z, z); return true; });
    g.drawImage(zand[s], 0, y - 7); g.drawImage(streep[s], FINISH - 2, y - 7);
    // lampjes in de baan: brandend tot waar de kameel is
    for (let v = 1; v < vakken; v++) {
      const x = Math.round(neusX(v)), aan = c.x > v - .08, yy = y + 7;
      g.fillStyle = 'rgba(20,4,4,.55)'; g.fillRect(x - 7, yy - 4, 15, 13); g.fillRect(x - 5, yy - 6, 11, 17);
      if (aan) { g.drawImage(vakAan[s], x - 5, yy - 4); bij(() => g.drawImage(vakGl[s], x - 19, yy - 18, 38, 38)); } else g.drawImage(vakUit[s], x - 5, yy - 4);
    }
    g.drawImage(plaat[s], 8, y - 1);
  }
  g.drawImage(paal[1], FINISH + 1, 356);
  // toonbank onderaan
  for (let x = 0; x < B; x += 256) g.drawImage(hout, 0, 0, 256, 100, x, 440, 256, 100);
  g.fillStyle = '#2a0608'; g.fillRect(0, 437, B, 7); g.fillStyle = '#ffd860'; g.fillRect(0, 438, B, 2); g.fillStyle = '#b8701c'; g.fillRect(0, 440, B, 3); g.restore();
  if (nu < alarm && Math.floor(nu / 160) % 2) { g.fillStyle = 'rgba(255,0,20,.13)'; g.fillRect(0, 0, B, 540 + dy); }
  if (feest) for (const p of snippers) { p.x += p.vx + Math.sin(nu / 300 + p.r) * .4; p.y += p.vy; if (p.y > 420 + dy) p.y = -8; g.fillStyle = p.c; g.fillRect(p.x | 0, p.y | 0, 4, 2 + Math.abs(Math.sin(nu / 110 + p.r)) * 4); }
  // filmbalken en flits
  g.setTransform(2, 0, 0, 2, 0, 0); const b = Math.round((cam.z - 1) / .75 * 30);
  if (b > 0) { g.fillStyle = '#0a0406'; g.fillRect(0, 0, B, b); g.fillRect(0, 418 + dy - b, B, b); }
  if (flits && nu - flits < 420) { g.fillStyle = `rgba(255,255,255,${Math.ceil((1 - (nu - flits) / 420) * 6) / 6})`; g.fillRect(0, 0, B, 540 + dy); }
  for (const d of dieren) { const q = d.doek.getContext('2d'); q.setTransform(d.schaal, 0, 0, d.schaal, 0, 0); q.imageSmoothingEnabled = false; q.clearRect(0, 0, 999, 999); dierOp(q, d.pose, d.s, 0, d.doek.height / d.schaal, nu + d.s * 170); }
}
function dierOp(q, pose, s, x, y, t) { const im = (pose === 'blij' ? blij : sip)[s], w = im.width / 12, f = Math.floor(t / (pose === 'blij' ? 75 : 130)) % 12; q.drawImage(im, f * w, 0, w, im.height, x, y - im.height, w, im.height); }
// Bewegende kamelen voor op het uitslagscherm
let dieren = [];
export function toonDieren(lijst) {
  dieren = lijst.map(({ s, pose, schaal }) => { const im = (pose === 'blij' ? blij : sip)[s], c = doek(im.width / 12 * schaal, im.height * schaal); c.setAttribute('aria-hidden', 'true'); return { s, pose, schaal, doek: c }; });
  return dieren.map(d => d.doek);
}
export function begin() { maakBorden(); requestAnimationFrame(teken); }
