import { KLEUREN, STANDAARD, nieuweRace, draai, uitslag } from './spel.js';
import * as beeld from './beeld.js';
import * as pix from './pixel.js';
import * as geluid from './geluid.js';
const { speel } = geluid, { schrijf, knop, groter, tekst, symbool } = pix;
const $ = id => document.getElementById(id);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
const DONKER = '#2a0a08', INKT = { font: 'VT323', plat: DONKER };

// ---- toestand, blijft bewaard als iemand per ongeluk ververst
const OPTIES = { ...STANDAARD, tempo: 'normaal', auto: false };
let st = { fase: 'start', spelers: [], race: null };
try { const o = JSON.parse(localStorage.getItem('kamelen')); if (o && Array.isArray(o.spelers)) st = o; } catch { /* onleesbaar: gewoon opnieuw beginnen */ }
st.opties = { ...OPTIES, ...st.opties };
if (st.race && !st.race.vakken) Object.assign(st.race, { vakken: 10, maal: 2 });
const bewaar = () => localStorage.setItem('kamelen', JSON.stringify(st));
const tempo = () => ({ rustig: 1.4, normaal: 1, snel: .55 })[st.opties.tempo] || 1;
const wacht = ms => new Promise(r => setTimeout(r, ms * tempo()));

// Liggend is het ontwerp 1080 hoog en zo breed als het venster; staand (telefoon) 1000 breed en zo hoog als het venster.
let staand = false, W = 1920, H = 1080, vorigeMaat = [0, 0];
const even = v => 2 * Math.round(v / 2), bordHoog = () => { // staand: net zo hoog als de inzetten nodig hebben, de baan krijgt de rest
  const n = [0, 1, 2, 3].map(s => st.spelers.filter(p => p.s === s).length).filter(Boolean), rij = [n.slice(0, 2), n.slice(2)].filter(x => x.length).map(x => Math.max(...x));
  return Math.max(0, Math.min(H - 850 - 430, 44 + rij.reduce((a, b) => a + 64 + b * 72, 0)));
};
function schaal(e) {
  // het toetsenbord van een telefoon mag de indeling niet omgooien
  if (e && document.activeElement?.tagName === 'INPUT' && innerWidth === vorigeMaat[0] && innerHeight < vorigeMaat[1]) return;
  vorigeMaat = [innerWidth, innerHeight]; const was = staand, vh = innerHeight / innerWidth; staand = vh > 1.15;
  if (staand) { W = even(Math.max(1000, 1840 / vh)); H = even(W * vh); } else { const s = Math.min(innerWidth / 1920, innerHeight / 1080); W = even(Math.min(4000, innerWidth / s)); H = even(Math.min(1700, innerHeight / s)); }
  const s = innerWidth / W, k = $('kraam').style; k.width = W + 'px'; k.height = H + 'px'; k.transform = `translate(0,${Math.max(0, (innerHeight - H * s) / 2)}px) scale(${s})`;
  document.documentElement.classList.toggle('staand', staand); kijk();
  if (klaar && was !== staand) letters(); if (klaar) { lijst(); if (st.fase === 'uitslag') toonUitslag(true); if (st.fase === 'race' && krant) zeg(laatst); }
}
// welk deel van de baan zichtbaar is, hangt van het scherm af
function kijk() { const f = st.fase, start = f === 'start'; document.documentElement.style.setProperty('--bord', bordHoog() + 'px'); beeld.maat(W, H, staand ? (start ? 740 : 430 + bordHoog()) : start ? 210 : 244, staand || start ? 0 : 404, start || f === 'race'); }
function fase(f) { st.fase = f; document.body.className = 'fase-' + f; kijk(); bewaar(); lijst(); if (f === 'start') begin(); }
const slok = n => `${n} ${n === 1 ? 'slok' : 'slokken'}`;

// naam die in de ruimte past
function naamDoek(naam, breed, groot, px = 13) {
  const maten = groot ? [[px, 'Verdana'], [13, 'Verdana'], [16, 'VT323']] : [[16, 'VT323']], maak = (t, [m, font]) => tekst(t, m, { font, plat: DONKER });
  for (const m of maten) { const d = maak(naam, m); if (d.width <= breed) return groter(d); }
  let t = naam, d; do { t = t.slice(0, -1); d = maak(t.trimEnd() + '…', maten.at(-1)); } while (d.width > breed && t.length > 1); return groter(d);
}

// ---- startpagina
function begin() {
  beeld.zetDemo(st.opties.vakken, st.opties.straf);
  const n = $('beginknoppen'); n.textContent = '';
  const erbij = (t, o, f) => { const b = el('button'); knop(b, t, o); b.onclick = () => { speel.klik(); f(); }; n.append(b); return b; };
  if (st.race && st.race.winnaar === null) erbij('Verder spelen', { w: staand ? 300 : 250, h: 72, px: 25 }, hervat);
  erbij(st.race && st.race.winnaar === null ? 'Nieuw spel' : 'Spelen', { w: staand ? 300 : 230, h: 72, px: 28, kleur: 1 }, naarInzet);
  erbij('Uitleg', { w: staand ? 300 : 160, h: staand ? 64 : 56, px: staand ? 24 : 20, kleur: 0 }, () => open('uitleg'));
  erbij('Opties', { w: staand ? 300 : 160, h: staand ? 64 : 56, px: staand ? 24 : 20, kleur: 0 }, () => open('opties'));
}
function naarInzet() { stopRace(); st.race = null; beeld.zetRace(null, st.opties.vakken, st.opties.straf); fase('inzet'); $('naam').focus({ focusVisible: false }); }
function hervat() { toonRace(); fase('race'); zeg('Verder waar we waren!'); planAuto(1400); }

// ---- inzetten
let keuze = null;
function maakKiezer() {
  $('kiezer').textContent = ''; keuze = null;
  KLEUREN.forEach((naam, s) => {
    const b = el('button', 'keus'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
    const i = el('img'); i.src = `img/groot${s}.png`; i.alt = '';
    const l = el('b'); pix.balk(l, 142, 29, 'wit'); schrijf(l, naam, staand ? 13 : 20, { ...(staand ? { font: 'Verdana' } : {}), verloop: 'd' + s, bol: 1, glans: .3, rand: 0, diep: 0, marge: 2 }); b.append(i, l);
    b.onclick = () => { speel.klik(); kies(s); if (!$('naam').value.trim()) $('naam').focus(); };
    $('kiezer').append(b);
  });
}
function kies(s) { keuze = s; $('kiezer').className = s === null ? '' : 'iemand'; [...$('kiezer').children].forEach((b, i) => b.setAttribute('aria-checked', i === s)); }
const meld = t => { $('melding').textContent = t; }; // alleen voor voorleessoftware
function schud(e) { e.classList.remove('schud'); void e.offsetWidth; e.classList.add('schud'); speel.weg(); }
const slokken = () => Math.max(1, Math.min(99, parseInt($('slokken').value, 10) || 1));
$('min').onclick = () => { speel.klik(); $('slokken').value = Math.max(1, slokken() - 1); };
$('plus').onclick = () => { speel.klik(); $('slokken').value = Math.min(99, slokken() + 1); };
$('slokken').onblur = () => { $('slokken').value = slokken(); };
$('formulier').onsubmit = e => {
  e.preventDefault();
  const naam = $('naam').value.trim().replace(/\s+/g, ' ');
  if (!naam) { schud($('naam')); meld('Typ eerst een naam.'); $('naam').focus(); return; }
  if (keuze === null) { schud($('kiezer')); meld('Kies nog een kameel.'); return; }
  const oud = st.spelers.find(p => p.naam.toLowerCase() === naam.toLowerCase());
  if (!oud && st.spelers.length >= 24) { schud($('bord')); meld('Het bord is vol, er passen 24 spelers op.'); return; }
  const nieuw = { naam, s: keuze, n: slokken() };
  if (oud) Object.assign(oud, nieuw); else st.spelers.push(nieuw);
  meld(`${naam}: ${slok(nieuw.n)} op ${KLEUREN[keuze]}.`); speel.munt(); bewaar(); lijst();
  $('naam').value = ''; $('slokken').value = 2; kies(null); $('naam').focus();
};
const plek = v => !v ? 'start' : v >= st.race.vakken ? 'finish' : `vak ${v}`;
function lijst() {
  const vak = $('lijst'), inzet = st.fase === 'inzet'; vak.textContent = '';
  $('bord').classList.toggle('vol', st.spelers.length > 0); document.body.classList.toggle('met-bord', st.spelers.length > 0);
  const groepen = [0, 1, 2, 3].filter(s => st.spelers.some(p => p.s === s));
  const aantal = s => st.spelers.filter(p => p.s === s).length;
  // staand staan de groepen twee aan twee, dus telt per rij de langste
  const rijen = staand ? [0, 2].map(i => Math.max(...groepen.slice(i, i + 2).map(aantal), 0)).filter(Boolean) : groepen.map(aantal), hoog = staand ? (inzet ? H - 1030 - 170 : bordHoog() - 40) : (inzet ? 716 : 850) + H - 1080;
  const h = Math.max(20, Math.min(staand ? 72 : 50, Math.floor((hoog - rijen.length * 64) / Math.max(1, rijen.reduce((a, b) => a + b, 0)))));
  vak.style.setProperty('--h', h + 'px');
  const passend = c => { const f = Math.min(1, h / 26); if (h < 36) { c.style.width = parseFloat(c.style.width) * f + 'px'; c.style.height = parseFloat(c.style.height) * f + 'px'; c.style.marginTop = -4 * f + 'px'; } return c; };
  for (const s of groepen) {
    const g = el('div', 'groep k' + s), kop = el('h3'); pix.balk(kop, staand ? 230 : 170, 21, s);
    kop.append(groter(symbool(s, 15, { verloop: 'wit', rand: 1, marge: 1 }))); const t = el('span'); schrijf(t, KLEUREN[s], 13, pix.KLEIN); kop.append(t, el('em')); g.append(kop);
    if (st.race && !inzet) stand(s, (toonPos || st.race.pos)[s], kop.lastChild);
    for (const p of st.spelers.filter(q => q.s === s)) {
      const r = el('div', 'speler'), n = el('button', 'n'); n.type = 'button'; n.disabled = !inzet; n.setAttribute('aria-label', p.naam); n.append(passend(naamDoek(p.naam, (inzet ? 108 : 128) + (staand ? 50 : 0), h >= 36, h > 60 ? 17 : 13)));
      n.onclick = () => { speel.klik(); $('naam').value = p.naam; $('slokken').value = p.n; kies(p.s); };
      const x = el('button', 'x'); x.type = 'button'; x.setAttribute('aria-label', `${p.naam} verwijderen`); const xm = Math.min(staand ? 28 : 16, h / 2 - 1 | 0); const xd = pix.doek(xm, xm); xd.getContext('2d').drawImage(pix.relief(pix.vormPad(xm, xm, 2), { verloop: 1, bol: 2, rand: 0, diep: 0 }), 0, 0); const xg = xd.getContext('2d'); xg.fillStyle = '#fff'; for (let i = 4; i < xm - 4; i++) { xg.fillRect(i, i, 2, 1); xg.fillRect(xm - 1 - i, i, 2, 1); } x.append(groter(xd));
      x.onclick = () => { speel.weg(); st.spelers.splice(st.spelers.indexOf(p), 1); bewaar(); lijst(); };
      const a = el('span', 's'); if (h < 36) a.append(passend(groter(tekst(String(p.n), 16, { font: 'VT323', plat: pix.KLEUR[s] })))); else schrijf(a, String(p.n), Math.min(staand ? 21 : 17, h * .4 | 0), { font: 'Verdana', verloop: 'd' + s, bol: 1, glans: .3, rand: 0, diep: 0, marge: 1 }); r.append(n, a, x); g.append(r);
    }
    vak.append(g);
  }
}

// ---- kaarten en lichtkrant
function toonKaart(c, stil) {
  const o = $('open'); o.textContent = ''; o.className = stil ? 'stil' : ''; if (!c) return; o.style.setProperty('--deel', .62 * tempo() + 's');
  const d = el('div', 'draai'), v = groter(pix.kaart(c.s, c.r)), a = groter(pix.rug()); a.className = 'rug'; d.append(v, a); o.append(d); o.setAttribute('aria-label', `${KLEUREN[c.s]} ${pix.RANG[c.r] || c.r}`);
}
function vorige(rij, reeks = 0) { $('vorige').replaceChildren(...rij.slice(-10).reverse().map((c, i) => { const m = groter(pix.mini(c.s, c.r)); if (i < reeks) m.className = 'reeks'; return m; })); }
const over = n => { const d = pix.doek(40, 26), g = d.getContext('2d'); g.drawImage(pix.relief(pix.vormPad(40, 26, 3), { verloop: 'goud', bol: 2, rand: 0, diep: 0 }), 0, 0); g.drawImage(pix.relief(pix.vormPad(40, 26, 2, 3), { verloop: 1, bol: 1, rand: 0, diep: 0 }), 0, 0); const t = tekst(String(n), 17, { verloop: 'wit', bol: 2, rand: 1, diep: 1, marge: 3 }); g.drawImage(t, Math.round(20 - t.width / 2), Math.round(13 - t.height / 2)); $('over').replaceChildren(groter(d)); };
const LH = 20; let krant = null, laatst = '';
function zeg(t) {
  const s = el('span', 'sr', t), DOT = staand ? 3 : 4; const LW = Math.max(150, Math.ceil($('ticker').clientWidth / DOT)); laatst = t; if (!krant || krant.width !== LW * DOT) { krant = pix.doek(LW * DOT, LH * DOT); krant.setAttribute('aria-hidden', 'true'); }
  const v = tekst(t, 16, { font: 'VT323', plat: '#ffffff' }), A = v.getContext('2d').getImageData(0, 0, v.width, v.height).data, g = krant.getContext('2d'), ox = (LW - v.width) / 2 | 0; g.clearRect(0, 0, krant.width, krant.height);
  for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) { const a = x - ox, b = y - 1, aan = a >= 0 && b >= 0 && a < v.width && b < v.height && A[(b * v.width + a) * 4 + 3]; g.fillStyle = aan ? '#ff9a10' : '#34120a'; g.fillRect(x * DOT, y * DOT, aan ? DOT : DOT - 1, aan ? DOT : DOT - 1); if (aan) { g.fillStyle = '#ffe070'; g.fillRect(x * DOT, y * DOT, 3, 3); } }
  $('ticker').replaceChildren(s, krant);
}
function roep(t) { const h = el('div'); schrijf(h, t, 78, { bol: 7, rand: 4, diep: 6, marge: 12 }); $('roep').replaceChildren(h); }
// hoe langer de reeks, hoe groter de letters
function roepCombo(s, n) { const h = el('div', 'combo' + (n > 2 ? ' heet' : '')); schrijf(h, `Combo ${n}x!`, Math.min(staand ? 78 : 88, 44 + n * 10), { verloop: s, bol: 7, rand: 4, diep: 6, marge: 14, randKleur: n > 2 ? '#fff0a0' : '#2a0510', zijKleur: n > 2 ? '#e05a00' : '#1a0408' }); $('roep').replaceChildren(h); $('open').classList.add('reeks'); }
function stand(s, v, e = document.querySelector(`.k${s} h3 em`)) { if (e) schrijf(e, plek(v), 16, { font: 'VT323', plat: '#ffffff' }); }

// ---- race
let bezig = false, straks = false, toonPos = null, autoT = 0, ronde = 0, deelKlaar = null;
const dicht = () => $('scherm').hidden;
function stopRace() { ronde++; deelKlaar = null; beeld.stopDelen(); $('paneel').classList.remove('deelt'); beeld.toonDieren([]); $('stapel').classList.remove('tril'); bezig = straks = false; toonPos = null; clearTimeout(autoT); $('roep').textContent = ''; }
function toonRace() { stopRace(); const r = st.race; beeld.zetRace(r); over(r.stapel.length); toonKaart(r.weg.at(-1), true); vorige(r.weg.slice(0, -1)); }
function startRace() {
  if (!st.spelers.length) return;
  st.race = nieuweRace(st.opties); toonRace(); fase('race'); $('volgende').focus({ focusVisible: false }); delen();
}
// Het begin: 52 kaarten schudden, azen naar de kamelen, strafkaarten aan het touw en de rest op de stapel. Klikken slaat het over.
async function delen() {
  const r = st.race, mijn = ronde, vak = $('stapel').getBoundingClientRect(), kr = $('kraam').getBoundingClientRect(), s = kr.width / W; bezig = true; $('paneel').classList.add('deelt'); zeg('De kaarten worden geschud...');
  const duur = beeld.schudden([...r.stapel, ...r.straf], { x: (vak.left + vak.width / 2 - kr.left) / s, y: (vak.top + vak.height / 2 - kr.top) / s }, tempo(), speel);
  await Promise.race([wacht(duur), new Promise(f => { deelKlaar = f; })]); if (mijn !== ronde) return;
  deelKlaar = null; beeld.stopDelen(); $('paneel').classList.remove('deelt'); bezig = false; speel.start(); zeg('Klaar voor de start!'); planAuto(1600);
}
function planAuto(ms = 550) { clearTimeout(autoT); if (st.opties.auto && st.fase === 'race' && dicht()) autoT = setTimeout(volgende, ms * tempo()); }
async function volgende() {
  if (st.fase !== 'race' || !dicht()) return;
  if (deelKlaar) { deelKlaar(); return; }
  if (bezig) { straks = true; return; }
  clearTimeout(autoT); bezig = true; straks = false;
  const r = st.race, mijn = ronde, oud = r.pos.slice(); let gespeeld = r.weg.slice(); const bijna = r.pos.filter(v => v === r.vakken - 1).length, stappen = draai(r); bewaar(); toonPos = oud;
  const weg = () => mijn !== ronde; // race is intussen gestopt
  $('volgende').classList.add('in'); setTimeout(() => $('volgende').classList.remove('in'), 130);
  for (const e of stappen) {
    const naam = e.s !== undefined ? KLEUREN[e.s] : '';
    if (e.t === 'schud') { zeg('Stapel op, opnieuw schudden!'); speel.schud(); gespeeld = []; toonKaart(null); vorige([]); await wacht(900); }
    if (e.t === 'kaart' && bijna) { zeg(bijna > 1 ? 'Nek aan nek!' : 'Nog één vak!'); $('stapel').classList.add('tril'); speel.trommel((bijna > 1 ? 1.3 : .8) * tempo()); await wacht(bijna > 1 ? 1350 : 850); $('stapel').classList.remove('tril'); if (weg()) return; }
    if (e.t === 'kaart') { vorige(gespeeld, r.reeks.n - 1); toonKaart(e.kaart); over(r.stapel.length); speel.kaart(); await wacht(430); }
    if (e.t === 'vooruit' && e.combo > 1) { roepCombo(e.s, e.combo); speel.combo(e.combo); }
    if (e.t === 'vooruit' && e.naar >= r.vakken) {
      zeg(`${naam} gaat voor de finish...`); beeld.finale(e.s, 2900 * tempo(), e.combo); speel.hart(2.7 * tempo()); await wacht(2900);
    } else if (e.t === 'vooruit') {
      zeg(e.combo > 1 ? `${naam} ${e.combo}x achter elkaar!` : `${naam} naar vak ${e.naar}!`); toonPos[e.s] = e.naar; stand(e.s, e.naar);
      beeld.loop(e.s, e.naar, 800 * tempo(), e.combo); speel.galop(.75 * tempo()); await wacht(e.combo > 1 ? 1050 : 820);
    }
    if (e.t === 'straf') { await wacht(150); if (weg()) return; roep(e.zwaar ? 'Zware straf!' : 'Strafkaart!'); zeg(`Iedereen voorbij vak ${e.vak}`); beeld.draaiStraf(e.vak - 1); speel.straf(); await wacht(1500); }
    if (e.t === 'terug') { zeg(!e.zwaar ? `${naam} één vak terug!` : e.van === e.naar ? `${naam} staat al achteraan` : `${naam} terug naar de laatste!`); if (e.van === e.naar) { await wacht(1100); if (weg()) return; straks = false; continue; } toonPos[e.s] = e.naar; stand(e.s, e.naar); beeld.loop(e.s, e.naar, 1000 * tempo()); speel.terug(); await wacht(1050); straks = false; }
    if (e.t === 'winst') { beeld.vier(e.s); roep(`${naam} wint!`); zeg(`${naam} wint!`); toonPos[e.s] = r.vakken; stand(e.s, r.vakken); speel.winst(); await wacht(2300); if (weg()) return; beeld.zoom(1); await wacht(500); speel.verlies(); await wacht(2300); if (weg()) return; bezig = false; toonPos = null; toonUitslag(); return; }
    if (weg()) return;
  }
  bezig = false; toonPos = null;
  if (straks) volgende(); else planAuto();
}
$('volgende').onclick = volgende; $('start').onclick = startRace;
addEventListener('keydown', e => {
  if (e.key === 'Escape') { e.preventDefault(); if (!dicht()) terug(); else if (st.fase !== 'start') open('menu'); return; }
  if (st.fase !== 'race' || !dicht() || (e.code !== 'Space' && e.code !== 'Enter') || e.target.closest?.('#menu')) return;
  e.preventDefault(); if (!e.repeat) volgende();
});

// ---- uitslag
function toonUitslag(opnieuw) {
  if (!opnieuw) { $('roep').textContent = ''; fase('uitslag'); }
  const w = st.race.winnaar, u = uitslag(st.spelers, w, st.race.maal);
  schrijf($('wintitel'), `${KLEUREN[w]} wint!`, staand ? 42 : 68, { bol: 7, rand: 4, diep: 6, marge: 10 });
  const [held, ...rest] = beeld.toonDieren([{ s: w, pose: 'blij', schaal: 3 }, ...[0, 1, 2, 3].filter(s => s !== w).map(s => ({ s, pose: 'sip', schaal: 2 }))]); $('podium').replaceChildren(held); $('treurig').replaceChildren(...rest);
  for (const [id, rij, niks] of [['drinken', u.drinken, 'Iedereen zat goed. Niemand drinkt!'], ['uitdelen', u.uitdelen, 'Niemand had deze kameel. Er valt niks uit te delen.']]) {
    const ul = $(id), kol = rij.length > 11 && !staand ? 2 : 1, h = Math.min(74, Math.floor((document.querySelector('.kolommen').clientHeight - 118) / Math.max(1, Math.ceil(rij.length / kol)))); ul.textContent = ''; ul.style.columnCount = kol; ul.style.setProperty('--h', h + 'px');
    if (!rij.length) ul.append(el('li', 'niks', niks));
    for (const p of rij.sort((a, b) => b.n - a.n)) {
      const li = el('li'), n = el('span', 'n'), b = el('b'), px = staand ? (h > 60 ? 14 : 13) : h > 60 ? 19 : h > 44 ? 15 : 13; n.append(el('span', 'sr', p.naam), naamDoek(p.naam, kol > 1 ? 76 : 102, h >= 40, h > 60 ? 17 : 13));
      schrijf(b, kol > 1 || (staand && h < 60) ? String(p.n) : slok(p.n), px, { font: 'Verdana', verloop: id === 'drinken' ? 'd1' : 'd3', bol: 1, glans: .3, rand: 0, diep: 0, marge: 1 }); li.append(groter(symbool(p.s, h > 44 ? 18 : 14)), n, b); ul.append(li);
    }
  }
}
$('opnieuw').onclick = startRace; $('anders').onclick = () => { speel.klik(); naarInzet(); };

// ---- menu, opties en uitleg
let laag = [];
function open(w) { if (laag.at(-1) !== w) laag.push(w); clearTimeout(autoT); $('scherm').hidden = false; ({ menu, opties, uitleg })[w](); $('dinhoud').querySelector('button')?.focus({ focusVisible: false }); }
function terug() { laag.pop(); if (laag.length) open(laag.at(-1)); else sluit(); }
function sluit() { laag = []; $('scherm').hidden = true; if (!bezig) planAuto(); }
function kop(t) { schrijf($('dkop'), t, 38, { bol: 4, rand: 3, diep: 3 }); $('dialoog').setAttribute('aria-label', t); $('dinhoud').textContent = ''; }
function lijstje(knoppen) { const d = el('div', 'stapel'); for (const [t, kleur, f] of knoppen) { const b = el('button'); knop(b, t, { w: 300, h: 50, px: 19, kleur }); b.onclick = () => { speel.klik(); f(b); }; d.append(b); } $('dinhoud').append(d); }
function menu() {
  kop('Menu'); const k = [[st.fase === 'race' ? 'Verder spelen' : 'Terug', 3, sluit]];
  if (st.fase === 'race') k.push(['Race opnieuw', 0, () => { sluit(); startRace(); }], ['Race stoppen', 1, () => { sluit(); naarInzet(); }]);
  k.push(['Uitleg', 'oranje', () => open('uitleg')], ['Opties', 'oranje', () => open('opties')], ['Naar startpagina', 'grijs', () => { sluit(); stopRace(); if (st.fase === 'uitslag') st.race = null; fase('start'); }]);
  lijstje(k);
}
function opties() {
  kop('Opties');
  const rij = (t, keuzes, nu, zet) => {
    const r = el('div', 'optie'), l = el('span'), k = el('div', 'keuzes'); schrijf(l, t, 16, pix.KLEIN);
    for (const [w, naam] of keuzes) { const b = el('button'), aan = nu === w; knop(b, naam, { w: keuzes.length > 3 ? 74 : Math.max(92, naam.length * 11 + 26), h: 38, px: 15, kleur: aan ? 3 : 'grijs', ring: aan ? 'goud' : 'zilver' }); b.setAttribute('aria-pressed', aan); b.onclick = () => { zet(w); bewaar(); speel.klik(); opties(); if (st.fase === 'start') beeld.zetDemo(st.opties.vakken, st.opties.straf); if (st.fase === 'inzet') beeld.zetRace(null, st.opties.vakken, st.opties.straf); }; k.append(b); }
    r.append(l, k); $('dinhoud').append(r);
  }, o = st.opties;
  rij('Aantal vakken', [6, 8, 10, 12].map(n => [n, String(n)]), o.vakken, v => o.vakken = v);
  rij('Strafkaarten', [[true, 'Aan'], [false, 'Uit']], o.straf, v => o.straf = v);
  rij('Winst uitdelen', [[1, '1x'], [2, '2x'], [3, '3x']], o.maal, v => o.maal = v);
  rij('Tempo', [['rustig', 'Rustig'], ['normaal', 'Normaal'], ['snel', 'Snel']], o.tempo, v => o.tempo = v);
  rij('Kaarten draaien', [[false, 'Zelf klikken'], [true, 'Vanzelf']], o.auto, v => o.auto = v);
  rij('Geluid', [[true, 'Aan'], [false, 'Uit']], geluid.aan, v => geluid.zet(v));
  if (document.fullscreenEnabled) rij('Volledig scherm', [[true, 'Aan'], [false, 'Uit']], !!document.fullscreenElement, v => v ? document.documentElement.requestFullscreen?.() : document.fullscreenElement && document.exitFullscreen());
  if (st.fase === 'race') $('dinhoud').append(el('p', 'noot', 'Vakken, strafkaarten en winst gelden vanaf de volgende race.'));
  lijstje([['Klaar', 1, terug]]);
}
document.addEventListener('fullscreenchange', () => { if (!dicht() && laag.at(-1) === 'opties') opties(); });
function uitleg() {
  kop('Uitleg'); const o = st.opties, d = el('div', 'uitleg');
  const stap = (c, t) => { const a = el('div'); a.append(...c); d.append(a, el('p', '', t)); };
  stap([0, 1, 2, 3].map(s => { const c = groter(symbool(s, 26, { marge: 3, rand: 1 })); c.style.marginLeft = '0'; return c; }), 'Kies een kameel en zet een aantal slokken in.');
  stap([groter(pix.rug()), groter(pix.kaart(1, 12))], `Draai kaarten om. De kameel met dat symbool gaat een vak vooruit. Wie het eerst bij vak ${o.vakken} is, wint.`);
  if (o.straf) stap([groter(pix.strafRug(1), 3), groter(pix.strafVoor(3), 3)], 'Is iedereen een vak voorbij? Dan draait daar een strafkaart om en gaat die kameel een vak terug. Bij vak 3, 6 en 9 gaat hij helemaal terug naar de laatste kameel.');
  stap([groter(symbool(1, 30, { verloop: 'goud', marge: 3, rand: 1 }))], `Verliezers drinken hun inzet. Winnaars delen ${o.maal === 1 ? 'hun inzet' : `${o.maal}x hun inzet`} uit.`);
  $('dinhoud').append(d); lijstje([['Klaar', 1, terug]]);
}
$('menu').onclick = () => { speel.klik(); open('menu'); };
$('scherm').onclick = e => { if (e.target === $('scherm')) terug(); };

// alle vaste letters en knoppen; liggend en staand hebben eigen maten
let klaar = false;
function letters() {
  schrijf($('logo'), 'Kamelenrace', staand ? 52 : 90, { bol: staand ? 6 : 8, rand: 5, diep: 8, marge: 16 });
  schrijf($('inzetkop'), 'Zet je slokken in', staand ? 38 : 56, { bol: 5, rand: 4, diep: 5, marge: 10 }); schrijf($('bordkop'), 'Inzetten', 27, { bol: 3, rand: 2, diep: 3 });
  document.querySelectorAll('.veld .kop').forEach(k => schrijf(k, k.textContent, 14, pix.KLEIN));
  schrijf($('kopdrink'), 'Drinken', 25, { verloop: 'wit', bol: 3, rand: 2, diep: 2 }); schrijf($('kopdeel'), 'Uitdelen', 25, { verloop: 'wit', bol: 3, rand: 2, diep: 2 }); pix.balk($('kopdrink'), staand ? 224 : 272, 42, 1); pix.balk($('kopdeel'), staand ? 224 : 272, 42, 3);
  const bolletje = (b, t) => { const naam = b.getAttribute('aria-label'); knop(b, t, { w: 46, h: 46, r: 'ovaal', kleur: 'oranje', px: 24 }); b.setAttribute('aria-label', naam); }; bolletje($('min'), '-'); bolletje($('plus'), '+');
  knop($('zetin'), 'Zet in!', { w: staand ? 300 : 250, h: 66, px: 29, kleur: 1 }); knop($('start'), 'Start de race!', staand ? { w: 300, h: 66, px: 24 } : { w: 172, h: 56, px: 16 }); knop($('menu'), 'Menu', { w: 98, h: staand ? 46 : 32, px: 14, kleur: 'grijs', ring: 'zilver' });
  knop($('volgende'), ['Volgende', 'kaart'], { w: 156, h: 98, r: 'ovaal', px: 19, kleur: 1, ring: 'zilver', sub: matchMedia('(pointer:coarse)').matches ? undefined : 'of spatiebalk' }); knop($('opnieuw'), 'Nog een race', { w: staand ? 210 : 230, h: 56, px: staand ? 20 : 22, kleur: 1 }); knop($('anders'), 'Inzet aanpassen', { w: staand ? 224 : 240, h: 56, px: staand ? 18 : 19, kleur: 0 });
  maakKiezer(); if (st.fase === 'start') begin();
}

// ---- opstarten zodra beelden en letters er zijn
Promise.all([beeld.klaar, document.fonts.load('16px Chango'), document.fonts.load('16px VT323')]).then(() => {
  setTimeout(() => { for (let s = 0; s < 4; s++) for (let r = 2; r < 15; r++) setTimeout(() => pix.kaart(s, r), (s * 13 + r) * 25); }, 600); // alvast tekenen voor het schudden
  $('kraam').hidden = false; const f0 = st.fase; st.fase = 'race'; schaal(); st.fase = f0; pix.vilt();
  klaar = true; letters();
  $('rug').replaceChildren(groter(pix.rug()));
  if (st.fase === 'race' && st.race) { if (st.race.winnaar === null) hervat(); else { toonRace(); toonUitslag(); } }
  else if (st.fase === 'uitslag' && st.race) { toonRace(); toonUitslag(); }
  else if (st.fase === 'inzet') naarInzet(); else fase('start');
  addEventListener('resize', schaal); beeld.begin();
});
