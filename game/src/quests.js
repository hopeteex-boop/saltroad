// The mailbag: a chain of nine deliveries that walks the courier through
// every town and landmark, alternating coast road and inland lanes so the
// player learns both ways across the world. Each delivery pays coins and
// a stamp; finishing all nine wins the day, then free-roam continues.

export const DELIVERIES = [
  { from: 'brine',   to: 'harbour',    item: 'a crate of lamp oil',        note: 'For the pier master, before the tide turns.' },
  { from: 'brine',   to: 'gull',       item: 'ferry tickets, sealed',      note: 'Coast road north. Mind the gulls, they read over shoulders.' },
  { from: 'gull',    to: 'market',     item: 'a basket of smoked fish',    note: 'Inland lane is quicker; the coast road smells better.' },
  { from: 'market',  to: 'lantern',    item: 'birthday cake, fragile',     note: 'Upright at all times. The keeper counts the candles.' },
  { from: 'lantern', to: 'lighthouse', item: 'the keeper’s new lens cloth',note: 'Widow’s Light. Knock three times, wait, knock once.' },
  { from: 'lantern', to: 'mill',       item: 'a sack of seed letters',     note: 'Letters to be planted, apparently. Do not ask.' },
  { from: 'mill',    to: 'quarry',     item: 'chisel set, heavy',          note: 'Your bike will feel this one on the hills.' },
  { from: 'quarry',  to: 'pine',       item: 'a bundle of pine resin',     note: 'Forest lane south. Stamps hide off-road here.' },
  { from: 'pine',    to: 'dune',       item: 'the last letter of the year',note: 'Dunefall, edge of the map. Shake the sand out first.' },
];

export function makeQuestState() {
  return { index: 0, carrying: false, coins: 0, delivered: 0, toast: '', toastT: 0 };
}

// Where the courier must go next, and what the task card should say.
export function currentObjective(state, places) {
  const d = DELIVERIES[state.index];
  if (!d) return { place: null, title: 'Free roam', text: 'All nine delivered. The coast is yours — hunt the last stamps.' };
  if (!state.carrying) {
    const p = places[d.from];
    return { place: p, title: `Collect: ${d.item}`, text: `Pick up at ${p.name} post office. ${d.note}` };
  }
  const p = places[d.to];
  return { place: p, title: `Deliver: ${d.item}`, text: `Take it to ${p.name}. ${d.note}` };
}
