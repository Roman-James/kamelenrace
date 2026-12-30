// Alle geluiden worden ter plekke gemaakt, er zijn geen geluidsbestanden nodig.
let ac, uit, ruis;
export let aan = localStorage.getItem('kamelen-geluid') !== 'uit';
export function zet(v) { aan = v; localStorage.setItem('kamelen-geluid', v ? 'aan' : 'uit'); if (uit) uit.gain.value = v ? .5 : 0; }
function start() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ac.createDynamicsCompressor();
    uit = ac.createGain(); uit.gain.value = aan ? .5 : 0; uit.connect(comp); comp.connect(ac.destination);
    ruis = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = ruis.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state === 'suspended') ac.resume();
  return ac.currentTime;
}
function toon(t, f, duur, vol = .2, type = 'square', f2 = f) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + duur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + duur);
  o.connect(g).connect(uit); o.start(t); o.stop(t + duur + .02);
}
function plof(t, duur, vol, freq, q = 1, type = 'bandpass') {
  const b = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  b.buffer = ruis; b.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + duur);
  b.connect(f).connect(g).connect(uit); b.start(t, Math.random() * .5); b.stop(t + duur + .02);
}
function bel(t, vol = .2) { for (const [m, v] of [[1, 1], [2.76, .5], [5.4, .3], [8.9, .15]]) toon(t, 880 * m, .9 / Math.sqrt(m), vol * v, 'sine'); }
export const speel = {
  klik() { const t = start(); plof(t, .03, .5, 2500, 1); toon(t, 220, .05, .15, 'square', 110); },
  munt() { const t = start(); toon(t, 988, .08, .15); toon(t + .08, 1319, .3, .15); },
  weg() { const t = start(); toon(t, 400, .18, .15, 'square', 120); },
  kaart() { const t = start(); plof(t, .09, .6, 3200, .7, 'highpass'); plof(t + .22, .06, .8, 1400, .8); },
  schud() { const t = start(); for (let i = 0; i < 14; i++) plof(t + i * .045, .04, .45, 2600 + Math.random() * 1500, .8); },
  tik() { const t = start(); plof(t, .05, .5, 3000 + Math.random() * 900, .8, 'highpass'); },
  riffel() { const t = start(); for (let i = 0; i < 22; i++) plof(t + i * .014 + i * i * .0002, .03, .4, 2200 + i * 70, .9); plof(t + .42, .06, .7, 900, 1); },
  combo(n) { const t = start(), k = 2 ** (Math.min(n, 7) / 6), r = [523, 659, 784, 1047, 1319, 1568].slice(0, Math.min(6, n + 1)); r.forEach((f, i) => { toon(t + i * .07, f * k, i === r.length - 1 ? .5 : .1, .14); toon(t + i * .07, f * k / 2, .1, .08, 'sawtooth'); }); if (n > 2) { plof(t, .7, .7, 260, .7); bel(t + r.length * .07, .12); } },
  galop(duur) { const t = start(); for (let b = 0; b < duur; b += .3) for (const [d, f] of [[0, 520], [.075, 640], [.15, 430]]) { plof(t + b + d, .05, 1.3, f, 6); toon(t + b + d, 170, .05, .2, 'sine', 70); } },
  straf() { const t = start(); for (let i = 0; i < 3; i++) { toon(t + i * .22, 466, .2, .13, 'sawtooth'); toon(t + i * .22, 330, .2, .13, 'sawtooth'); } },
  terug() { const t = start(); [392, 370, 349].forEach((f, i) => toon(t + i * .17, f, .17, .14, 'sawtooth')); toon(t + .51, 330, .6, .16, 'sawtooth', 220); },
  trommel(duur) { const t = start(); for (let d = 0, i = 0; d < duur; d += .052, i++) plof(t + d, .05, .25 + .5 * d / duur, 240 + (i % 2) * 60, 1.2); plof(t + duur, .5, .8, 5200, .5, 'highpass'); },
  hart(duur) { const t = start(); for (let d = 0; d < duur; d += .62) { toon(t + d, 74, .16, .9, 'sine', 42); toon(t + d + .19, 66, .18, .7, 'sine', 38); plof(t + d + .1, .09, .5, 480, 5); plof(t + d + .4, .09, .5, 560, 5); } },
  verlies() { const t = start(); [[311, 0], [294, .34], [277, .68]].forEach(([f, d]) => toon(t + d, f, .3, .13, 'sawtooth', f * .97)); toon(t + 1.02, 262, 1.1, .15, 'sawtooth', 196); },
  start() { const t = start(); [523, 523, 523].forEach((f, i) => toon(t + i * .16, f, .13, .16)); toon(t + .48, 784, .6, .18); for (let i = 0; i < 8; i++) bel(t + .5 + i * .09, .1); },
  winst() {
    const t = start(); for (let i = 0; i < 22; i++) bel(t + i * .085, .12);
    [[523, 0], [659, .15], [784, .3], [1047, .45], [784, .68], [1047, .83]].forEach(([f, d], i) => { const l = i === 5 ? 1.2 : .18; toon(t + d, f, l, .15); toon(t + d, f / 2, l, .12, 'sawtooth'); toon(t + d, f * 1.26, l, .07); });
    plof(t + .4, 2.6, .35, 1100, .5);
  },
};
