// Tekent de kermisbaan op halve grootte, daarna grof opgeblazen naar het hele venster.
import { doek, relief, vormPad, tekst, symbool, strafVoor, strafRug, kaart, rug, zetBeelden } from './pixel.js';
const scherm = document.getElementById('baan'), g = scherm.getContext('2d');
const laad = n => { const i = new Image(); i.src = `img/${n}.png`; return i; }, vier4 = n => [0, 1, 2, 3].map(i => laad(n + i));
const lucht = laad('lucht'), hout = laad('hout'), papier = laad('papier'), paal = [laad('paal0'), laad('paal1')], karavaan = laad('karavaan'), palmen = [0, 1, 2].map(i => laad('palm' + i)), wolken = vier4('wolk'), zand = vier4('zand'), streep = vier4('streep'), kameel = vier4('kameel'), blij = vier4('blij'), sip = vier4('sip'), groot = vier4('groot');
export const klaar = Promise.all([lucht, hout, papier, karavaan, ...palmen, ...wolken, ...paal, ...zand, ...streep, ...blij, ...sip, ...kameel, ...groot].map(i => i.decode())).then(() => zetBeelden(papier, groot));

const BAAN = [226, 277, 330, 385];
let NEUS0 = 142, FINISH = 706, B = 960, dy = 0, zicht = 758; // breedte, extra hoogte en zichtbare breedte naast het bord
// w en h zijn de hele speelruimte; onder en rechts zijn de stroken waar het paneel en het bord overheen liggen
export function maat(w, h, onder, rechts, kijk) {
  if (scherm.width !== w || scherm.height !== h) { scherm.width = w; scherm.height = h; }
  B = w / 2; dy = Math.round((h - onder) / 2) - 418; zicht = B - rechts / 2; NEUS0 = zicht < 600 ? 112 : 142; FINISH = 706 + Math.floor((zicht - 758) / 58) * 58; aan = kijk;
}
let aan = true;
let vakken = 10;
const neusX = v => NEUS0 + (FINISH + 6 - NEUS0) / vakken * v;
const k = [0, 1, 2, 3].map(() => ({ x: 0, van: 0, naar: 0, t0: 0, duur: 0, fase: Math.random() }));
let straf = [], stof = [], snippers = [], vuur = [], alarm = 0, feest = 0, cam = { z: 1, van: 1, naar: 1, t0: 0, duur: 1, s: 0 }, flits = 0, demo = false, demoT = 0;
const soepel = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;

export function zetRace(r, n = 10, metStraf = true) {
  vakken = r ? r.vakken : n; demo = false;
  k.forEach((c, s) => { c.x = c.van = c.naar = r ? r.pos[s] : 0; c.duur = 0; c.pose = null; c.traag = 1; c.combo = 0; }); deel = null; wegDeel(); schok = 0; cam = { z: 1, van: 1, naar: 1, t0: 0, duur: 1, s: 0 }; flits = 0;
  straf = r ? r.straf.map((kaart, i) => ({ kaart, open: i < r.om ? 1 : 0, t0: 0 })) : Array.from({ length: metStraf ? n - 1 : 0 }, () => ({ kaart: null, open: 0, t0: 0 }));
  snippers = []; feest = 0; alarm = 0;
}
export function zetDemo(n, metStraf) { zetRace(null, n, false); demo = true; demoT = performance.now() + 900; }
export function loop(s, naar, duur, combo = 0) { Object.assign(k[s], { van: k[s].x, naar, t0: performance.now(), duur, combo }); if (combo > 1) knal(s, combo); }
// Combo: nabeelden, vlammen en looplichten; bij drie of meer schudt de hele baan.
let vlam = [], schok = 0;
const spook = [];
function spookVan(s) { return spook[s] ||= (() => { const im = kameel[s], c = doek(im.width, im.height), q = c.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = LK[s][1]; q.fillRect(0, 0, c.width, c.height); return c; })(); }
function knal(s, n) {
  const x = neusX(k[s].x) - 40, y = BAAN[s] - 34, m = 34 + 16 * Math.min(n, 6); if (n > 2) schok = performance.now() + 220 + 60 * Math.min(n, 6);
  for (let i = 0; i < m; i++) { const a = i / m * 6.283, v = (1.3 + .45 * Math.min(n, 6)) * (i % 2 ? 1 : .6); vuur.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c: n > 2 && i % 3 === 0 ? ['#fff6c0', '#ffc020', '#e05a00'] : LK[s] }); }
}
// Slowmotion: de camera kruipt naar de finish terwijl deze kameel eroverheen galoppeert.
export function finale(s, duur, combo) { loop(s, vakken + 26 / ((FINISH + 6 - NEUS0) / vakken), duur, combo); k[s].traag = .42; zoom(1.75, s, 700); }
export function zoom(naar, s = cam.s, duur = 700) { cam = { z: cam.z, van: cam.z, naar, t0: performance.now(), duur, s }; }
export function draaiStraf(i) { straf[i].t0 = performance.now(); alarm = performance.now() + 2000; }
export function vier(s) {
  feest = flits = performance.now(); k.forEach((c, i) => { c.pose = i === s ? 'blij' : 'sip'; c.p0 = performance.now() + (i === s ? 0 : 350 + i * 130); });
  for (let i = 0; i < 260; i++) snippers.push({ x: Math.random() * zicht, y: -Math.random() * 320, vx: Math.random() - .5, vy: 1 + Math.random() * 1.6, r: Math.random() * 7, c: ['#ff2a3c', '#ffd21a', '#2fe05a', '#3aa0ff', '#ff5ad2', '#fff'][i % 6] });
}
function pijl() {
  const x = 60 + Math.random() * (B - 120), y = 40 - dy + Math.random() * (dy + 110), c = [['#fff6c0', '#ffc020', '#e05a00'], ['#ffd0ff', '#ff50c8', '#8a1080'], ['#d0ffff', '#40c8ff', '#2040c0'], ['#e0ffd0', '#50f060', '#108030']][Math.random() * 4 | 0];
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283, v = (i % 2 ? 1.5 : .85) * (.9 + Math.random() * .2); vuur.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c }); }
}

// ---- lampjes
const LK = [['#dfe6ff', '#5a7cff', '#1a35c8'], ['#ffe0dc', '#ff3a44', '#a80818'], ['#fff4c0', '#ffb020', '#c06000'], ['#e0ffd8', '#38e058', '#08762a']];
const bol = (kern, rand, mat = 9, glim = '#fff') => {
  const c = doek(mat, mat), h = c.getContext('2d'), m = (mat - 1) / 2;
  for (let y = 0; y < mat; y++) for (let x = 0; x < mat; x++) { const d = Math.hypot(x - m, y - m) / m; if (d > 1.08) continue; h.fillStyle = Math.hypot(x - m * .7, y - m * .7) / m < .34 ? glim : d < .72 ? kern : rand; h.fillRect(x, y, 1, 1); }
  return c;
};
const vakAan = LK.map(c => bol(c[1], c[2], 11, c[0])), vakUit = [['#34448a', '#182150', '#8496e0'], ['#7c262c', '#460e14', '#d8787c'], ['#8a5c20', '#4c2e0c', '#e0b060'], ['#24683a', '#0e3818', '#78c88a']].map(c => bol(c[0], c[1], 11, c[2]));
const gloed = kleur => { const c = doek(40, 40), h = c.getContext('2d'), q = h.createRadialGradient(20, 20, 1, 20, 20, 20); q.addColorStop(0, kleur); q.addColorStop(1, 'transparent'); h.fillStyle = q; h.fillRect(0, 0, 40, 40); return c; };
const vakGl = ['rgba(80,120,255,.75)', 'rgba(255,40,50,.7)', 'rgba(255,170,30,.65)', 'rgba(60,255,90,.6)'].map(gloed);
const bij = f => { g.globalCompositeOperation = 'lighter'; f(); g.globalCompositeOperation = 'source-over'; };

function kaartje(i, nu) {
  const c = straf[i], x = neusX(i + 1), dt = nu - c.t0; if (c.komt) { if (nu < c.komt) return; if (nu - c.komt > 2500) c.komt = 0; }
  if (c.t0) { c.open = klem((dt - 350) / 420); if (dt > 2500) c.t0 = 0; }
  const hoek = Math.sin(nu / 700 + i * 1.3) * .025 + (c.t0 ? Math.sin(dt / 55) * .22 * Math.exp(-dt / 800) : 0) + (c.komt ? Math.sin((nu - c.komt) / 60) * .3 * Math.exp(-(nu - c.komt) / 500) : 0);
  const kl = Math.min(1, (neusX(1) - NEUS0 - 1) / 36); // op een telefoon hangen de kaarten dichter op elkaar
  g.save(); g.translate(x, touwY(x, nu)); g.rotate(hoek); g.scale(kl, kl); g.fillStyle = '#5a3414'; g.fillRect(-10, -2, 2, 11); g.fillRect(8, -2, 2, 11); g.fillStyle = '#e8b050'; g.fillRect(-10, -2, 1, 11); g.fillRect(8, -2, 1, 11);
  g.translate(0, 32); g.scale(Math.max(.04, Math.abs(Math.cos(c.open * Math.PI))), 1);
  g.fillStyle = 'rgba(20,0,30,.4)'; g.fillRect(-14, -21, 34, 48);
  g.drawImage(c.open < .5 || !c.kaart ? strafRug(i + 1) : strafVoor(c.kaart.s), -17, -24); g.restore();
}
const klem = v => Math.max(0, Math.min(1, v));

const touwY = (x, nu) => 12 + 9 * Math.sin(Math.PI * klem(x / (FINISH + 12))) + Math.sin(nu / 900 + x / 90) * 1.2;
let plaat;
function maakBorden() {
  plaat = [0, 1, 2, 3].map(s => { const c = doek(32, 34), q = c.getContext('2d'); q.drawImage(relief(vormPad(32, 34, 'ovaal', 0), { verloop: [[0, '#1a0608'], [1, '#1a0608']], bol: 1, rand: 0, diep: 0, glans: 0 }), 0, 0); q.drawImage(relief(vormPad(32, 32, 'ovaal', 1), { verloop: 'goud', bol: 3, rand: 0, diep: 0 }), 0, 0); q.drawImage(relief(vormPad(32, 32, 'ovaal', 4), { verloop: 'wit', bol: 3, rand: 0, diep: 0, glans: .3 }), 0, 0); q.drawImage(symbool(s, 20), 6, 6); return c; });
}

// ---- alles wat op de achtergrond leeft
const PALM = [[0, 48, 262], [1, 134, 262], [1, 670, 262], [0, 706, 265], [2, 474, 250], [1, 893, 262], [0, 1012, 264], [2, 1120, 252], [1, 1196, 262], [0, 1440, 264], [1, 1530, 262], [2, 1640, 250], [0, 1720, 265], [1, 1880, 262]], VOET = [84, 82, 46];
const duinY = x => 218 + 9 * (Math.sin(x / 110 + 1) + .5 * Math.sin(x / 47 + 2.3));
function natuur(nu) {
  // wolken op drie dieptes
  const rond = B + 340;
  for (let i = 0; i < Math.ceil(rond / 210) + (dy > 60 ? 4 : 0); i++) { const im = wolken[i % 4], v = [.0052, .0085, .0034][i % 3], hoog = i * 53 % (95 + dy); g.drawImage(im, Math.round((i * 263 + nu * v) % rond) - 310, Math.round(100 - hoog)); }
  // karavaan over het verre duin
  const kx = nu * .011 % (B + 500) - 200;
  for (let i = 0; i < 5; i++) { const x = Math.round(kx - i * 33), w = karavaan.width / 12, f = Math.floor(nu / 95 + i * 5) % 12; if (x > -w && x < B) g.drawImage(karavaan, f * w, 0, w, karavaan.height, x, Math.round(duinY(x + 14) - karavaan.height + 5), w, karavaan.height); }
  // vogels
  for (let z = 0; z < 2; z++) { const bx = B + 120 - (nu * (.026 + z * .009) + z * 700) % (B + 400), by = 62 + z * 34 - dy * .4 + Math.sin(nu / 1700 + z) * 12; for (let i = 0; i < 5; i++) { const x = Math.round(bx + Math.abs(i - 2) * 13), y = Math.round(by + (i - 2) * 8), op = Math.sin(nu / 120 + i * 1.4) > 0; g.fillStyle = '#17233f'; g.fillRect(x, y, 2, 2); for (const q of [-1, 1]) { g.fillRect(x + q * 2, y + (op ? -1 : 1), 2, 1); g.fillRect(x + q * 4, y + (op ? -2 : 2), 2, 1); } } }
  // wuivende palmen
  PALM.forEach(([t, x, y], i) => { const im = palmen[t], w = im.width / 12, f = Math.floor(nu / 170 + i * 4.7) % 12; if (x < B + 90) g.drawImage(im, f * w, 0, w, im.height, x - VOET[t], y - im.height, w, im.height); });
}
// zand dat over de baan waait
const korrels = Array.from({ length: 70 }, (_, i) => ({ x: Math.random() * 2000, y: 222 + Math.random() * 200, v: .05 + Math.random() * .09, l: 3 + i % 8 }));
function waai(nu, dt) { for (const p of korrels) { p.x += p.v * dt * (1 + .6 * Math.sin(nu / 2300)); if (p.x > B + 20) p.x = -20; g.fillStyle = p.l > 7 ? 'rgba(255,236,180,.55)' : 'rgba(255,220,140,.4)'; g.fillRect(p.x | 0, (p.y + Math.sin(p.x / 40) * 4) | 0, p.l, 1); } }

let vorige = 0;
function teken(nu) {
  requestAnimationFrame(teken);
  const dt = Math.min(50, nu - vorige); vorige = nu;
  g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false;
  if (aan) baan(nu, dt);
  if (deel) deelTeken(nu);
  for (const d of dieren) { const q = d.doek.getContext('2d'); q.setTransform(d.schaal, 0, 0, d.schaal, 0, 0); q.imageSmoothingEnabled = false; q.clearRect(0, 0, 999, 999); dierOp(q, d.pose, d.s, 0, d.doek.height / d.schaal, nu + d.s * 170); }
}
function baan(nu, dt) {
  if (nu < schok) g.translate(Math.round(Math.random() * 6 - 3), Math.round(Math.random() * 4 - 2));
  if (cam.z !== cam.naar) cam.z = cam.van + (cam.naar - cam.van) * soepel(klem((nu - cam.t0) / cam.duur));
  if (cam.z > 1.001) { const vw = zicht / cam.z, vh = (418 + dy) / cam.z, ox = Math.max(0, Math.min(zicht - vw, FINISH - vw * .62)), oy = Math.max(0, Math.min(418 + dy - vh, BAAN[cam.s] + dy - vh * .76)); g.scale(cam.z, cam.z); g.translate(-ox, -oy); }
  // op een smal scherm schuift de verte op, zodat de piramides in beeld blijven
  const sx = B < 700 ? 230 : 0, echt = B; g.save(); g.translate(-sx, 0); B += sx;
  for (let y = dy - 138; y > -8; y -= 8) g.drawImage(lucht, 0, 0, 2000, 8, 0, y, 2000, 8);
  g.drawImage(lucht, 0, dy - 130); g.translate(0, dy); natuur(nu); g.restore(); B = echt; g.save(); g.translate(0, dy);
  if ((demo || feest) && Math.random() < dt / (feest ? 420 : 1100)) pijl();
  vuur = vuur.filter(p => { p.x += p.vx * dt / 17; p.y += p.vy * dt / 17; p.vy += .018 * dt / 17; p.vx *= .985; p.l -= dt / 1500; if (p.l <= 0) return false; if (p.l > .25 || Math.random() < .5) { const z = p.l > .6 ? 3 : 2; g.fillStyle = p.c[p.l > .75 ? 0 : p.l > .4 ? 1 : 2]; g.fillRect(p.x | 0, p.y | 0, z, z); } return true; });
  g.restore();
  if (demo && nu > demoT) {
    demoT = nu + 420;
    if (k.some(c => c.naar >= vakken)) { if (k.every(c => !c.duur)) { k.forEach((c, s) => loop(s, 0, 2200)); demoT = nu + 3000; } }
    else { const vrij = [0, 1, 2, 3].filter(s => !k[s].duur), s = vrij[Math.random() * vrij.length | 0]; if (s !== undefined) loop(s, k[s].x + 1, 850); }
  }
  if (straf.length) { for (let x = 0; x < FINISH + 12; x += 2) { const y = Math.round(touwY(x, nu)); g.fillStyle = '#4a2810'; g.fillRect(x, y - 1, 2, 4); g.fillStyle = (x >> 2) % 2 ? '#e0a850' : '#b87c34'; g.fillRect(x, y - 1, 2, 2); } }
  for (let i = 0; i < straf.length; i++) kaartje(i, nu);
  const top = straf.length ? 0 : dy + 40; g.drawImage(paal[0], 0, 0, 22, 62, FINISH + 1, top, 22, 62); for (let y = top + 62; y < 222 + dy; y += 66) { const l = Math.min(66, 222 + dy - y); g.drawImage(paal[0], 0, 40, 22, l, FINISH + 1, y, 22, l); }
  g.save(); g.translate(0, dy);
  for (let s = 0; s < 4; s++) {
    const c = k[s], im = kameel[s], w = im.width / 12, h = im.height, y = BAAN[s]; let rent = false;
    if (c.duur) {
      const t = klem((nu - c.t0) / c.duur); if (c.combo > 1) sleep(c, s, y, w, h, t, dt); c.x = c.van + (c.naar - c.van) * soepel(t); rent = true; c.fase += (c.naar < c.van ? -1 : 1) * dt / 520 * c.traag;
      if (Math.random() < dt / 34) stof.push({ x: neusX(c.x) - w * .75 + Math.random() * w * .5, y: y - 2, vx: -Math.random() * .8 * Math.sign(c.naar - c.van), vy: -Math.random() * .9, l: 1, s });
      if (t >= 1) { c.duur = 0; c.traag = 1; c.na = nu + 700; }
    }
    const f = ((Math.floor(c.fase * 12) % 12) + 12) % 12, wieg = rent ? 0 : Math.sin(nu / 420 + s * 1.7) * 1.2;
    if (c.pose && nu > c.p0) dierOp(g, c.pose, s, neusX(c.x) - w * .95 - w / 3.8 * (c.pose === 'blij' ? .5 : .2) + (c.pose === 'blij' ? 34 : 0), y + (c.pose === 'blij' ? 17 : 4), nu - c.p0);
    else g.drawImage(im, f * w, 0, w, h, neusX(c.x) - w * .95, y - h + 13 + wieg, w, h);
    stof = stof.filter(p => { if (p.s !== s) return true; p.x += p.vx; p.y += p.vy; p.l -= dt / 650; if (p.l <= 0) return false; const z = p.l > .5 ? 4 : 2; g.fillStyle = p.l > .6 ? '#f0c078' : '#b87c3c'; g.fillRect(p.x | 0, p.y | 0, z, z); return true; });
    vlam = vlam.filter(p => { if (p.s !== s) return true; p.x += p.vx * dt / 17; p.y += p.vy * dt / 17; p.l -= dt / 430; if (p.l <= 0) return false; const z = 1 + Math.ceil(p.l * 5); g.fillStyle = p.c[p.l > .75 ? 0 : p.l > .42 ? 1 : 2]; g.fillRect(p.x - z / 2 | 0, p.y - z / 2 | 0, z, z); return true; });
    const feestrij = c.combo > 1 && (c.duur || nu < c.na);
    g.drawImage(zand[s], 0, y - 7); g.drawImage(streep[s], FINISH - 2, y - 7);
    // lampjes in de baan: brandend tot waar de kameel is
    for (let v = 1; v < vakken; v++) {
      const x = Math.round(neusX(v)), aan = feestrij ? (Math.floor(nu / 70) - v) % 4 !== 0 && (v < c.x + .5 || (Math.floor(nu / 70) - v) % 4 === 1) : c.x > v - .08, yy = y + 7;
      g.fillStyle = 'rgba(20,4,4,.55)'; g.fillRect(x - 7, yy - 4, 15, 13); g.fillRect(x - 5, yy - 6, 11, 17);
      if (aan) { g.drawImage(vakAan[s], x - 5, yy - 4); bij(() => g.drawImage(vakGl[s], x - 19, yy - 18, 38, 38)); } else g.drawImage(vakUit[s], x - 5, yy - 4);
    }
    g.drawImage(plaat[s], 8, y - 1);
  }
  waai(nu, dt); g.drawImage(paal[1], FINISH + 1, 356);
  // toonbank onderaan
  for (let y = 440; y < scherm.height / 2 - dy; y += 256) for (let x = 0; x < B; x += 256) g.drawImage(hout, x, y);
  g.fillStyle = '#2a0608'; g.fillRect(0, 437, B, 7); g.fillStyle = '#ffd860'; g.fillRect(0, 438, B, 2); g.fillStyle = '#b8701c'; g.fillRect(0, 440, B, 3); g.restore();
  if (nu < alarm && Math.floor(nu / 160) % 2) { g.fillStyle = 'rgba(255,0,20,.13)'; g.fillRect(0, 0, B, scherm.height / 2); }
  if (feest) for (const p of snippers) { p.x += p.vx + Math.sin(nu / 300 + p.r) * .4; p.y += p.vy; if (p.y > 420 + dy) p.y = -8; g.fillStyle = p.c; g.fillRect(p.x | 0, p.y | 0, 4, 2 + Math.abs(Math.sin(nu / 110 + p.r)) * 4); }
  g.setTransform(2, 0, 0, 2, 0, 0);
  if (flits && nu - flits < 420) { g.fillStyle = `rgba(255,255,255,${Math.ceil((1 - (nu - flits) / 420) * 6) / 6})`; g.fillRect(0, 0, B, scherm.height / 2); }
}
function sleep(c, s, y, w, h, t, dt) {
  const n = Math.min(c.combo, 6), sterk = Math.sin(Math.PI * Math.min(1, t * 1.15)), sp = spookVan(s), nx = neusX(c.x) - w * .95;
  for (let i = n + 1; i > 0; i--) { const f = ((Math.floor(c.fase * 12 - i) % 12) + 12) % 12; g.globalAlpha = sterk * .62 * (1 - i / (n + 2)); g.drawImage(sp, f * w, 0, w, h, Math.round(nx - i * (9 + 2 * n) * sterk), y - h + 13, w, h); }
  g.globalAlpha = 1;
  const vuurtje = n > 2 ? ['#fff6b0', '#ffae18', '#e03008'] : LK[s];
  for (let i = 0; i < dt / 17 * n * 1.6; i++) vlam.push({ s, x: nx + w * (.1 + Math.random() * .5), y: y - h * (.08 + Math.random() * .55), vx: -1 - Math.random() * 1.6, vy: -.2 - Math.random() * .9, l: .5 + Math.random() * .5, c: vuurtje });
}

// ---- schudden en delen: het hele spel van 52 kaarten, op een eigen doek boven alles
let deel = null;
const lap = document.getElementById('deel'), z = lap.getContext('2d'), wegDeel = () => { lap.hidden = true; };
const RIFFELS = 3, T = { waaier: 1500, dicht: 400, riffel: 640 }, zacht = t => 1 - (1 - t) ** 3;
export function stopDelen() {
  if (!deel) return; const { hier } = deel; deel = null; wegDeel();
  straf.forEach(c => { if (c.komt > performance.now()) c.komt = 0; }); k.forEach((c, s) => { if (!hier.has(s)) { c.x = c.van = c.naar = 0; c.duur = 0; } });
}
// Geeft terug hoe lang het duurt; doel is de plek van de stapel op het paneel, in hele ontwerppunten.
export function schudden(alle, doel, tempo, geluid) {
  const n = straf.length, nu = performance.now(), start = T.waaier + T.dicht + RIFFELS * T.riffel + 150, azen = start + 4 * 170, eind = azen + n * 100 + 120;
  // bovenop liggen de azen, dan de strafkaarten; de rest wordt de trekstapel
  const spel = [...alle.slice(0, 48 - n), ...alle.slice(48 - n).reverse(), ...[3, 2, 1, 0].map(s => ({ s, r: 14 }))], hussel = spel.map((_, i) => i).sort(() => Math.random() - .5);
  deel = { t0: nu, tempo, spel, hussel, n, start, azen, eind, duur: eind + 620, doel, geluid, gedaan: new Set(), hier: new Set() };
  straf.forEach((c, i) => { c.komt = nu + (azen + i * 100 + 430) * tempo; });
  k.forEach(c => { c.x = c.van = c.naar = -(NEUS0 + 12) / ((FINISH + 6 - NEUS0) / vakken); c.duur = 0; });
  lap.hidden = false; return deel.duur;
}
function leg(im, x, y, hoek, sx, sy, schaduw = 3) {
  z.save(); z.translate(x, y); z.rotate(hoek); z.scale(Math.abs(sx) < .04 ? .04 : sx, sy);
  if (schaduw) { z.fillStyle = 'rgba(20,0,20,.3)'; z.fillRect(-36 + schaduw, -50 + schaduw, 72, 101); }
  z.drawImage(im, -36, -50); z.restore();
}
function deelTeken(nu) {
  const d = deel, t = (nu - d.t0) / d.tempo, N = 52, dicht = T.waaier + T.dicht, een = (sleutel, f) => { if (!d.gedaan.has(sleutel)) { d.gedaan.add(sleutel); f(); } };
  if (lap.width !== scherm.width || lap.height !== scherm.height) { lap.width = scherm.width; lap.height = scherm.height; }
  z.setTransform(2, 0, 0, 2, 0, 0); z.imageSmoothingEnabled = false; z.clearRect(0, 0, 9999, 9999);
  const br = Math.min(zicht, B), cx = br / 2, cy = dy + 235, achter = rug();
  const g0 = klem(t / 250) * (1 - klem((t - d.start) / 500)); if (g0 > 0) { z.fillStyle = `rgba(10,4,30,${.42 * g0})`; z.fillRect(0, 0, B, scherm.height / 2); }
  if (t < dicht) { // waaier
    const boog = Math.min(1.05, br / 620), R = Math.min(330, br * .41 / Math.sin(boog)), py = cy + R - 40; een('w', () => d.geluid.schud());
    if (t > T.waaier) een('d', () => d.geluid.riffel());
    const v = soepel(klem((t - T.waaier) / T.dicht));
    for (let i = 0; i < N; i++) {
      const u = zacht(klem((t - i * 11) / 420)); if (!u) continue;
      const a = ((i + .5) / N * 2 - 1) * boog * u * (1 - v), golf = Math.sin(klem((t - 850 - i * 7) / 260) * Math.PI) * 14;
      const x = cx + Math.sin(a) * (R + golf), y = (py - Math.cos(a) * (R + golf)) * (1 - v) + cy * v + (1 - u) * 260 - i * .16 * v, k = d.spel[d.hussel[i]], om = Math.cos(v * Math.PI);
      leg(om > 0 ? kaart(k.s, k.r) : achter, x, y, a, Math.abs(om), 1, i % 4 ? 0 : 3);
    }
  } else if (t < d.start) { // riffelen
    const nr = Math.min(RIFFELS - 1, Math.floor((t - dicht) / T.riffel)), u = klem((t - dicht - nr * T.riffel) / T.riffel); een('r' + nr, () => d.geluid.riffel());
    for (let i = 0; i < N; i++) {
      const kant = i % 2 ? 1 : -1, open = soepel(klem(u / .26)), val = klem((u - .3 - i / N * .42) / .16), w = open * (1 - zacht(val)), buig = Math.sin(val * Math.PI);
      leg(achter, cx + kant * 58 * w, cy - i * .16 * 1 - 26 * w * (i / N) - buig * 16, kant * .2 * w, 1, 1, i < 2 ? 5 : 0);
    }
  } else { // delen
    const rest = N - 4 - d.n;
    const mee = soepel(klem((t - d.eind) / 560)), mx = cx + (d.doel.x / 2 - cx) * mee, my = cy + (d.doel.y / 2 - cy) * mee - Math.sin(mee * Math.PI) * 60; if (mee) een('e', () => d.geluid.kaart());
    const vlucht = [];
    for (let i = 0; i < N; i++) {
      const nr = N - 1 - i, aas = nr < 4, t1 = i < rest ? Infinity : aas ? d.start + nr * 170 : d.azen + (nr - 4) * 100, u = klem((t - t1) / 430);
      if (u > 0) { vlucht.push([aas, nr, u]); een(i, () => d.geluid.tik()); } else leg(achter, mx, my - i * .16, mee * Math.PI * 2, 1, 1, i ? 0 : 5);
    }
    for (const [aas, nr, u] of vlucht) {
      if (u >= 1) { if (aas) een('a' + nr, () => { d.hier.add(nr); loop(nr, 0, 750 * d.tempo); for (let i = 0; i < 26; i++) vuur.push({ x: 24, y: BAAN[nr] + 14, vx: Math.cos(i) * 1.6, vy: Math.sin(i) * 1.6, l: .9, c: LK[nr] }); }); continue; }
      const e = soepel(u), tx = aas ? 24 : neusX(nr - 3), ty = aas ? BAAN[nr] + 15 + dy : touwY(tx, nu) + 32, eind = aas ? .3 : .47, sc = 1 + (eind - 1) * e, om = aas ? Math.cos(Math.PI * (1 - klem(u * 2.2))) : 1;
      leg(om > 0 && aas ? kaart(nr, 14) : achter, cx + (tx - cx) * e, cy + (ty - cy) * e - Math.sin(u * Math.PI) * 44, (aas ? -1 : 1) * e * Math.PI * 2, Math.abs(om) * sc, sc, 4);
    }
  }
}
function dierOp(q, pose, s, x, y, t) { const im = (pose === 'blij' ? blij : sip)[s], w = im.width / 12, f = Math.floor(t / (pose === 'blij' ? 75 : 130)) % 12; q.drawImage(im, f * w, 0, w, im.height, x, y - im.height, w, im.height); }
// Bewegende kamelen voor op het uitslagscherm
let dieren = [];
export function toonDieren(lijst) {
  dieren = lijst.map(({ s, pose, schaal }) => { const im = (pose === 'blij' ? blij : sip)[s], c = doek(im.width / 12 * schaal, im.height * schaal); c.setAttribute('aria-hidden', 'true'); return { s, pose, schaal, doek: c }; });
  return dieren.map(d => d.doek);
}
export function begin() { maakBorden(); requestAnimationFrame(teken); }
