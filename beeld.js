// Tekent de kermisbaan op 960x540, daarna grof opgeblazen naar 1920x1080.
import { VAKKEN } from './spel.js';
const doek = document.getElementById('baan'), g = doek.getContext('2d');
g.scale(2, 2); g.imageSmoothingEnabled = false;
const laad = n => { const i = new Image(); i.src = `img/${n}.png`; return i; };
const lucht = laad('lucht'), hout = laad('hout'), zand = [0, 1, 2, 3].map(i => laad('zand' + i)), kameel = [0, 1, 2, 3].map(i => laad('kameel' + i));
export const klaar = Promise.all([lucht, hout, ...zand, ...kameel].map(i => i.decode()));

const BAAN = [226, 277, 330, 385], NEUS0 = 142, STAP = 57;
export const neusX = v => NEUS0 + STAP * v;
export const VORM = [
  'M50 4C40 24 8 40 8 62c0 20 24 26 36 10-1 12-5 18-12 24h36c-7-6-11-12-12-24 12 16 36 10 36-10C92 40 60 24 50 4Z',
  'M50 94C40 74 6 56 6 30 6 6 38 2 50 26 62 2 94 6 94 30c0 26-34 44-44 64Z',
  'M50 3 84 50 50 97 16 50Z',
  'M50 4c-16 0-24 14-18 28 2 4 4 7 6 9-14-7-32 1-32 18 0 20 26 25 37 9-1 13-5 21-12 28h38c-7-7-11-15-12-28 11 16 37 11 37-9 0-17-18-25-32-18 2-2 4-5 6-9C74 18 66 4 50 4Z'];
const paden = VORM.map(d => new Path2D(d));
export const INKT = ['#14101c', '#d3081a', '#d3081a', '#14101c'];

const k = [0, 1, 2, 3].map(() => ({ x: 0, van: 0, naar: 0, t0: 0, duur: 0, fase: Math.random(), fx: 0 }));
let straf = [], stof = [], snippers = [], alarm = 0, feest = 0;
const soepel = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;

export function zetRace(r) {
  k.forEach((c, s) => { c.x = c.van = c.naar = r ? r.pos[s] : 0; c.duur = 0; });
  straf = r ? r.straf.map((kaart, i) => ({ kaart, open: i < r.om ? 1 : 0, t0: 0, zwaai: 0 })) : Array.from({ length: VAKKEN - 1 }, () => ({ kaart: null, open: 0, t0: 0, zwaai: 0 }));
  snippers = []; feest = 0; alarm = 0;
}
export function loop(s, naar, duur) { Object.assign(k[s], { van: k[s].x, naar, t0: performance.now(), duur }); }
export function draaiStraf(i) { straf[i].t0 = performance.now(); straf[i].zwaai = 1; alarm = performance.now() + 2200; }
export function vier(s) {
  feest = performance.now(); loop(s, VAKKEN + .35, 900);
  for (let i = 0; i < 260; i++) snippers.push({ x: Math.random() * 760, y: -Math.random() * 320, vx: Math.random() - .5, vy: 1 + Math.random() * 1.6, r: Math.random() * 7, c: ['#ff2a3c', '#ffd21a', '#2fe05a', '#3aa0ff', '#ff5ad2', '#fff'][i % 6] });
}

const lampje = (kern, rand) => {
  const c = document.createElement('canvas'); c.width = c.height = 9; const h = c.getContext('2d');
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
    const d = Math.hypot(x - 4, y - 4); if (d > 4.3) continue;
    h.fillStyle = Math.hypot(x - 3, y - 3) < 1.3 ? '#fff' : d < 2.8 ? kern : rand; h.fillRect(x, y, 1, 1);
  } return c;
};
const AAN = lampje('#ffe58a', '#e88a1c'), UITL = lampje('#8a4a18', '#4a1c0c'), ROOD = lampje('#ff6a50', '#c00818');
const gloed = kleur => { const c = document.createElement('canvas'); c.width = c.height = 40; const h = c.getContext('2d'), q = h.createRadialGradient(20, 20, 1, 20, 20, 20); q.addColorStop(0, kleur); q.addColorStop(1, 'transparent'); h.fillStyle = q; h.fillRect(0, 0, 40, 40); return c; };
const GEEL = gloed('rgba(255,170,50,.42)'), RGL = gloed('rgba(255,30,30,.5)');

function lampen(nu) {
  const tik = Math.floor(nu / (feest ? 90 : 260)), rood = nu < alarm;
  const rijen = [[7, 24, .7], [22, 30, .85], [39, 38, 1]];
  rijen.forEach(([y, stap, sc], rij) => {
    let i = 0;
    for (let x = 380 - Math.ceil(380 / stap) * stap; x < 780; x += stap, i++) {
      const aan = rood ? (Math.floor(nu / 140) + i) % 2 : (i + tik + rij) % 4 !== 0;
      const im = aan ? (rood ? ROOD : AAN) : UITL, w = 9 * sc;
      if (aan) { g.globalCompositeOperation = 'lighter'; g.drawImage(rood ? RGL : GEEL, x - 20 * sc, y - 20 * sc, 40 * sc, 40 * sc); g.globalCompositeOperation = 'source-over'; }
      g.drawImage(im, Math.round(x - w / 2), Math.round(y - w / 2), w, w);
    }
  });
}

function kaartje(i, nu) {
  const c = straf[i], x = neusX(i + 1); let open = c.open;
  if (c.t0) { const t = (nu - c.t0 - 350) / 420; open = c.open = Math.max(0, Math.min(1, t)); if (nu - c.t0 > 2500) { c.t0 = 0; c.zwaai = 0; } }
  const hoek = Math.sin(nu / 700 + i * 1.3) * .025 + (c.zwaai ? Math.sin((nu - c.t0) / 55) * .22 * Math.exp(-(nu - c.t0) / 800) : 0);
  g.save(); g.translate(x, 51); g.rotate(hoek);
  g.fillStyle = '#caa24a'; g.fillRect(-9, 0, 1, 9); g.fillRect(8, 0, 1, 9);
  g.translate(0, 33); g.scale(Math.max(.04, Math.abs(Math.cos(open * Math.PI))), 1);
  g.fillStyle = 'rgba(20,0,30,.45)'; g.fillRect(-14, -22, 32, 48);
  g.fillStyle = '#2a0610'; g.fillRect(-17, -25, 34, 48);
  if (open < .5 || !c.kaart) {
    g.fillStyle = '#f6e6bd'; g.fillRect(-16, -24, 32, 46); g.fillStyle = '#a3101f'; g.fillRect(-14, -22, 28, 42);
    g.fillStyle = '#e8b030'; for (let a = -12; a < 13; a += 4) for (let b = -20; b < 19; b += 4) if (((a + b) / 4) % 2 === 0) g.fillRect(a, b, 2, 2);
    g.fillStyle = '#5a0612'; g.fillRect(-9, -9, 18, 16); g.fillStyle = '#ffd95a'; g.font = '16px Chango'; g.textAlign = 'center'; g.fillText(i + 1, 0, 5);
  } else {
    g.fillStyle = '#fff8e2'; g.fillRect(-16, -24, 32, 46); g.fillStyle = '#d9c79a'; g.fillRect(-16, 20, 32, 2); g.fillRect(14, -24, 2, 46);
    g.save(); g.translate(-12, -14); g.scale(.24, .24); g.fillStyle = INKT[c.kaart.s]; g.fill(paden[c.kaart.s]); g.restore();
  }
  g.restore();
}

function finish(x) {
  for (let y = 172; y < 426; y += 6) for (let c = 0; c < 2; c++) { g.fillStyle = ((y / 6 | 0) + c) % 2 ? '#fff' : '#111'; g.fillRect(x + c * 6, y, 6, 6); }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 12, 172, 3, 254);
  g.fillStyle = '#3a0610'; g.fillRect(x - 27, 57, 66, 27); g.fillStyle = '#ffd040'; g.fillRect(x - 26, 58, 64, 25); g.fillStyle = '#c40c1e'; g.fillRect(x - 24, 60, 60, 21);
  g.fillStyle = '#ff5a5a'; g.fillRect(x - 24, 60, 60, 4);
  g.font = '12px Chango'; g.textAlign = 'center'; g.fillStyle = '#4a0008'; g.fillText('FINISH', x + 7, 76); g.fillStyle = '#fff'; g.fillText('FINISH', x + 6, 75);
  g.fillStyle = '#caa24a'; g.fillRect(x - 16, 50, 1, 8); g.fillRect(x + 28, 50, 1, 8);
}

let vorige = 0;
function teken(nu) {
  const dt = Math.min(50, nu - vorige); vorige = nu;
  g.drawImage(lucht, 0, 0, 960, 300, 0, 0, 960, 300);
  g.drawImage(hout, 0, 0, 256, 49, 0, 0, 480, 49); g.drawImage(hout, 0, 0, 256, 49, 480, 0, 480, 49);
  g.fillStyle = '#e8b030'; g.fillRect(0, 48, 960, 1); g.fillStyle = '#6a3a10'; g.fillRect(0, 49, 960, 3); g.fillStyle = 'rgba(30,0,40,.35)'; g.fillRect(0, 52, 960, 5);
  lampen(nu);
  const fx = neusX(VAKKEN);
  for (let s = 0; s < 4; s++) {
    const c = k[s], im = kameel[s], w = im.width / 12, h = im.height, y = BAAN[s];
    let rent = false;
    if (c.duur) {
      const t = Math.min(1, (nu - c.t0) / c.duur); c.x = c.van + (c.naar - c.van) * soepel(t); rent = true;
      c.fase += (c.naar < c.van ? -1 : 1) * dt / 520;
      if (Math.random() < .5) stof.push({ x: neusX(c.x) - w * .75 + Math.random() * w * .5, y: y - 2, vx: -Math.random() * .8 * Math.sign(c.naar - c.van), vy: -Math.random() * .9, l: 1, s });
      if (t >= 1) c.duur = 0;
    }
    const f = ((Math.floor(c.fase * 12) % 12) + 12) % 12, wieg = rent ? 0 : Math.sin(nu / 420 + s * 1.7) * 1.2;
    g.drawImage(im, f * w, 0, w, h, neusX(c.x) - w * .95, y - h + 13 + wieg, w, h);
    stof = stof.filter(p => { if (p.s !== s) return true; p.x += p.vx; p.y += p.vy; p.l -= dt / 650; if (p.l <= 0) return false; const z = p.l > .5 ? 4 : 2; g.fillStyle = p.l > .6 ? '#f0c078' : '#b87c3c'; g.fillRect(p.x | 0, p.y | 0, z, z); return true; });
    g.drawImage(zand[s], 0, y - 7);
    for (let v = 0; v <= VAKKEN; v++) { const x = neusX(v); if (v === VAKKEN) continue; g.fillStyle = '#1c0c10'; g.fillRect(x - 2, y - 7, 5, 17); g.fillStyle = '#d8dce8'; g.fillRect(x - 1, y - 6, 2, 15); g.fillStyle = '#7a7f92'; g.fillRect(x + 1, y - 6, 1, 15); }
    for (let r = 0; r < 8; r++) for (let q = 0; q < 2; q++) { g.fillStyle = (r + q) % 2 ? '#fff' : '#141014'; g.fillRect(fx + q * 6, y - 5 + r * 6, 6, 6); }
  }
  for (let i = 0; i < straf.length; i++) kaartje(i, nu);
  // finishbord hangt aan de rail
  g.save(); g.beginPath(); g.rect(0, 0, 960, 100); g.clip(); finish(fx); g.restore();
  if (nu < alarm && Math.floor(nu / 160) % 2) { g.fillStyle = 'rgba(255,0,20,.13)'; g.fillRect(0, 0, 960, 540); }
  if (feest) for (const p of snippers) { p.x += p.vx + Math.sin(nu / 300 + p.r) * .4; p.y += p.vy; if (p.y > 420) { p.y = -8; } g.fillStyle = p.c; g.fillRect(p.x | 0, p.y | 0, 4, 2 + Math.abs(Math.sin(nu / 110 + p.r)) * 4); }
  requestAnimationFrame(teken);
}
export function begin() { requestAnimationFrame(teken); }
