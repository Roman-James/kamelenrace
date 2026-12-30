import { KLEUREN, RANG, VAKKEN, nieuweRace, draai, uitslag } from './spel.js';
import * as beeld from './beeld.js';
import * as geluid from './geluid.js';
const { speel } = geluid;
const $ = id => document.getElementById(id);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
const wacht = ms => new Promise(r => setTimeout(r, ms));
const teken = s => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><path fill="${beeld.INKT[s]}" d="${beeld.VORM[s]}"/></svg>`; return t.content.firstChild; };

// ---- toestand, blijft bewaard als iemand per ongeluk ververst
let st = { fase: 'inzet', spelers: [], race: null };
try { const o = JSON.parse(localStorage.getItem('kamelen')); if (o && Array.isArray(o.spelers)) st = o; } catch {}
const bewaar = () => localStorage.setItem('kamelen', JSON.stringify(st));

function schaal() {
  const s = Math.min(innerWidth / 1920, innerHeight / 1080);
  $('kraam').style.transform = `translate(${(innerWidth - 1920 * s) / 2}px,${(innerHeight - 1080 * s) / 2}px) scale(${s})`;
}
addEventListener('resize', schaal); schaal();

function fase(f) { st.fase = f; document.body.className = 'fase-' + f; bewaar(); lijst(); }

// ---- inzetten
let keuze = null;
KLEUREN.forEach((naam, s) => {
  const b = el('button', 'keus'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
  const i = el('img'); i.src = `img/groot${s}.png`; i.alt = '';
  const l = el('b'); l.append(teken(s), naam); b.append(i, l);
  b.onclick = () => { speel.klik(); kies(s); if ($('naam').value.trim() === '') $('naam').focus(); };
  $('kiezer').append(b);
});
function kies(s) { keuze = s; [...$('kiezer').children].forEach((b, i) => b.setAttribute('aria-checked', i === s)); }
const slokken = () => Math.max(1, Math.min(99, parseInt($('slokken').value, 10) || 1));
$('min').onclick = () => { speel.klik(); $('slokken').value = Math.max(1, slokken() - 1); };
$('plus').onclick = () => { speel.klik(); $('slokken').value = Math.min(99, slokken() + 1); };
$('slokken').onblur = () => { $('slokken').value = slokken(); };
const slok = n => `${n} ${n === 1 ? 'slok' : 'slokken'}`;
$('formulier').onsubmit = e => {
  e.preventDefault();
  const naam = $('naam').value.trim().replace(/\s+/g, ' ');
  if (!naam) { $('melding').textContent = 'Typ eerst een naam.'; $('naam').focus(); return; }
  if (keuze === null) { $('melding').textContent = `Kies nog een kameel voor ${naam}.`; return; }
  const oud = st.spelers.find(p => p.naam.toLowerCase() === naam.toLowerCase());
  if (!oud && st.spelers.length >= 24) { $('melding').textContent = 'Het bord is vol, er passen 24 spelers op.'; return; }
  const nieuw = { naam, s: keuze, n: slokken() };
  if (oud) Object.assign(oud, nieuw); else st.spelers.push(nieuw);
  $('melding').textContent = `${naam}: ${slok(nieuw.n)} op ${KLEUREN[keuze]}.`;
  speel.munt(); bewaar(); lijst();
  $('naam').value = ''; $('slokken').value = 2; kies(null); $('naam').focus();
};
function lijst() {
  const vak = $('lijst'); vak.textContent = '';
  const inzet = st.fase === 'inzet', leeg = KLEUREN.filter((_, s) => !st.spelers.some(p => p.s === s)).length;
  const ruimte = (inzet ? 730 : 915) - 4 * (38 + 18) - leeg * 34;
  vak.style.setProperty('--kop', '38px');
  vak.style.setProperty('--rij', Math.min(50, Math.floor(ruimte / Math.max(1, st.spelers.length))) + 'px');
  KLEUREN.forEach((naam, s) => {
    const g = el('div', 'groep k' + s), h = el('h3'), ps = st.spelers.filter(p => p.s === s);
    h.append(teken(s), naam); if (st.race && !inzet) h.append(el('em', '', st.race.toon?.[s] ?? '')); g.append(h);
    if (!ps.length) g.append(el('div', 'leeg', 'Nog niemand'));
    for (const p of ps) {
      const r = el('div', 'speler'), n = el('button', 'n', p.naam); n.type = 'button'; n.disabled = !inzet; n.title = inzet ? 'Inzet aanpassen' : '';
      n.onclick = () => { $('naam').value = p.naam; $('slokken').value = p.n; kies(p.s); $('melding').textContent = `Pas de inzet van ${p.naam} aan.`; };
      const x = el('button', 'x', '×'); x.setAttribute('aria-label', `${p.naam} verwijderen`);
      x.onclick = () => { speel.weg(); st.spelers.splice(st.spelers.indexOf(p), 1); bewaar(); lijst(); };
      r.append(n, el('span', 's', p.n), x); g.append(r);
    }
    vak.append(g);
  });
  $('start').disabled = !st.spelers.length;
}

// ---- kaarten
const PIPS = { 2: [[50, 0], [50, 100]], 3: [[50, 0], [50, 50], [50, 100]], 4: [[0, 0], [100, 0], [0, 100], [100, 100]] };
PIPS[5] = [...PIPS[4], [50, 50]]; PIPS[6] = [...PIPS[4], [0, 50], [100, 50]]; PIPS[7] = [...PIPS[6], [50, 25]]; PIPS[8] = [...PIPS[7], [50, 75]];
const acht = [0, 33.3, 66.6, 100].flatMap(y => [[0, y], [100, y]]); PIPS[9] = [...acht, [50, 50]]; PIPS[10] = [...acht, [50, 16.6], [50, 83.3]];
const label = r => RANG[r] || String(r);
function kaart({ s, r }) {
  const k = el('div', 'kaart'); k.style.color = beeld.INKT[s]; k.setAttribute('aria-label', `${KLEUREN[s]} ${label(r)}`);
  for (const c of ['hk', 'hk o']) { const h = el('div', c + (r === 10 ? ' tien' : ''), label(r)); h.append(teken(s)); k.append(h); }
  if (r > 10) { const g = el('div', 'groot', label(r)); g.append(teken(s)); k.append(g); }
  else for (const [x, y] of PIPS[r]) { const p = teken(s); p.setAttribute('class', 'pip'); p.style.left = 51 + x * .36 + 'px'; p.style.top = 36 + y * 1.24 + 'px'; if (y > 50) p.style.transform = 'rotate(180deg)'; k.append(p); }
  return k;
}
function toonKaart(c, stil) {
  const o = $('open'); o.textContent = ''; o.className = stil ? 'stil' : ''; if (!c) return;
  const d = el('div', 'draai'); d.append(kaart(c), el('div', 'kaart rug')); o.append(d);
}
function vorige(rij) {
  $('vorige').textContent = '';
  for (const c of rij.slice(-9).reverse()) { const m = el('div', 'mini', label(c.r)); m.style.color = beeld.INKT[c.s]; m.append(teken(c.s)); $('vorige').append(m); }
}
const zeg = t => { $('ticker').firstElementChild.textContent = t; };
function roep(t) { const h = el('div', 'chroom', t); h.dataset.t = t; $('roep').replaceChildren(h); }
const stand = (s, v) => { st.race.toon[s] = v ? `vak ${v}` : 'start'; const e = document.querySelector(`.k${s} h3 em`); if (e) e.textContent = st.race.toon[s]; };

// ---- race
let bezig = false, straks = false;
function toonRace() {
  const r = st.race; r.toon = r.pos.map(v => v ? `vak ${v}` : 'start');
  beeld.zetRace(r); $('over').textContent = r.stapel.length; toonKaart(r.weg.at(-1), true); vorige(r.weg.slice(0, -1));
}
$('start').onclick = () => {
  if (!st.spelers.length) return;
  st.race = nieuweRace(); toonRace(); fase('race'); speel.start(); zeg('Klaar voor de start!'); $('volgende').focus();
};
async function volgende() {
  if (st.fase !== 'race') return;
  if (bezig) { straks = true; return; }
  bezig = true; straks = false;
  const r = st.race, daarvoor = r.weg.slice(), stappen = draai(r); bewaar();
  let gespeeld = daarvoor;
  $('volgende').classList.add('in'); setTimeout(() => $('volgende').classList.remove('in'), 130);
  for (const e of stappen) {
    const naam = e.s !== undefined ? KLEUREN[e.s] : '';
    if (e.t === 'schud') { zeg('Stapel op, opnieuw schudden!'); speel.schud(); gespeeld = []; toonKaart(null); vorige([]); await wacht(900); }
    if (e.t === 'kaart') { vorige(gespeeld); toonKaart(e.kaart); $('over').textContent = r.stapel.length; speel.kaart(); await wacht(430); }
    if (e.t === 'vooruit') {
      zeg(e.naar >= VAKKEN ? `${naam} over de finish!` : `${naam} naar vak ${e.naar}!`);
      beeld.loop(e.s, e.naar, 800); speel.galop(.75); stand(e.s, e.naar); await wacht(820);
    }
    if (e.t === 'straf') { straks = false; await wacht(150); roep('Strafkaart!'); zeg(`Iedereen voorbij vak ${e.vak}`); beeld.draaiStraf(e.vak - 1); speel.straf(); await wacht(1500); }
    if (e.t === 'terug') { zeg(`${naam} één vak terug!`); beeld.loop(e.s, e.naar, 1000); speel.terug(); stand(e.s, e.naar); await wacht(1050); straks = false; }
    if (e.t === 'winst') { straks = false; beeld.vier(e.s); roep(`${naam} wint!`); zeg(`${naam} wint!`); speel.winst(); await wacht(2700); toonUitslag(); }
  }
  bezig = false;
  if (straks) volgende();
}
$('volgende').onclick = volgende;
addEventListener('keydown', e => {
  if (st.fase !== 'race' || (e.code !== 'Space' && e.code !== 'Enter')) return;
  if (e.target.closest?.('#hoek')) return;
  e.preventDefault(); if (!e.repeat) volgende();
});

// ---- uitslag
function toonUitslag() {
  const w = st.race.winnaar, u = uitslag(st.spelers, w), t = `${KLEUREN[w]} wint!`;
  $('winkameel').src = `img/groot${w}.png`; $('wintitel').textContent = t; $('wintitel').dataset.t = t;
  for (const [id, rij, niks] of [['drinken', u.drinken, 'Iedereen zat goed. Niemand drinkt!'], ['uitdelen', u.uitdelen, 'Niemand had deze kameel. Er valt niks uit te delen.']]) {
    const ul = $(id); ul.textContent = ''; const kol = rij.length > 11 ? 2 : 1;
    ul.style.columnCount = kol; ul.style.setProperty('--rij', Math.min(74, Math.floor(425 / Math.max(1, Math.ceil(rij.length / kol)))) + 'px');
    if (!rij.length) ul.append(el('li', 'niks', niks));
    for (const p of rij.sort((a, b) => b.n - a.n)) { const li = el('li'); li.append(teken(p.s), el('span', '', p.naam), el('b', '', kol > 1 ? p.n : slok(p.n))); ul.append(li); }
  }
  fase('uitslag');
}
$('opnieuw').onclick = () => { speel.klik(); st.race = null; beeld.zetRace(null); $('roep').textContent = ''; $('melding').textContent = 'Zelfde inzetten? Start meteen, of klik op een naam.'; fase('inzet'); };

// ---- knopjes
const gl = () => { $('geluid').textContent = 'Geluid ' + (geluid.aan ? 'aan' : 'uit'); };
$('geluid').onclick = () => { geluid.zet(!geluid.aan); gl(); if (geluid.aan) speel.klik(); }; gl();
$('vol').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();

if (st.race) { toonRace(); if (st.race.winnaar !== null) toonUitslag(); else { fase('race'); zeg('Verder waar we waren!'); } }
else { beeld.zetRace(null); fase('inzet'); }
Promise.all([beeld.klaar, document.fonts.load('16px Chango')]).then(beeld.begin);
