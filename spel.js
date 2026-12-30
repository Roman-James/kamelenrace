// Spelregels, los van het beeld. Kleuren: 0 schoppen, 1 harten, 2 ruiten, 3 klaveren.
export const STANDAARD = { vakken: 10, straf: true, maal: 2 };
export const KLEUREN = ['Schoppen', 'Harten', 'Ruiten', 'Klaveren'];

export function schud(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// De azen zijn de kamelen zelf. Langs elk vak ligt een strafkaart, behalve bij het laatste: dat is de finish.
export function nieuweRace({ vakken, straf, maal } = STANDAARD) {
  const kaarten = [];
  for (let s = 0; s < 4; s++) for (let r = 2; r <= 13; r++) kaarten.push({ s, r });
  const stapel = schud(kaarten);
  return { vakken, maal, straf: straf ? stapel.splice(0, vakken - 1) : [], om: 0, stapel, weg: [], pos: [0, 0, 0, 0], winnaar: null };
}

// Draait een kaart om, past de race aan en geeft terug wat er achtereenvolgens gebeurt.
export function draai(r) {
  const uit = [];
  if (r.winnaar !== null) return uit;
  if (!r.stapel.length) {
    r.stapel = schud(r.weg);
    r.weg = [];
    uit.push({ t: 'schud' });
  }
  const kaart = r.stapel.pop();
  r.weg.push(kaart);
  r.pos[kaart.s]++;
  uit.push({ t: 'kaart', kaart }, { t: 'vooruit', s: kaart.s, naar: r.pos[kaart.s] });
  if (r.pos[kaart.s] >= r.vakken) {
    r.winnaar = kaart.s;
    uit.push({ t: 'winst', s: kaart.s });
    return uit;
  }
  while (r.om < r.straf.length && Math.min(...r.pos) > r.om) {
    const k = r.straf[r.om];
    r.om++;
    r.pos[k.s]--;
    uit.push({ t: 'straf', vak: r.om, kaart: k }, { t: 'terug', s: k.s, naar: r.pos[k.s] });
  }
  return uit;
}

export function uitslag(spelers, winnaar, maal = STANDAARD.maal) {
  return {
    drinken: spelers.filter(p => p.s !== winnaar).map(p => ({ naam: p.naam, s: p.s, n: p.n })),
    uitdelen: spelers.filter(p => p.s === winnaar).map(p => ({ naam: p.naam, s: p.s, n: p.n * maal })),
  };
}
