// SALTROAD world data: one continuous coast you can cross on foot or by
// bicycle. Nine named towns, two ways to most of them (the coast road and
// the inland lanes), landmarks that are delivery stops, not decoration.
// World is 3200 x 2400 px; at 1.33 m per px the coast runs 2.4 km.

export const WORLD = { w: 3200, h: 2400, seaX: 430 };

export const TOWNS = [
  { id: 'brine',    name: 'Brinewick',   x: 620,  y: 1980, roof: '#c94f3d', pop: 'fishing port' },
  { id: 'gull',     name: 'Gullhaven',   x: 700,  y: 1330, roof: '#2e7d8c', pop: 'ferry town' },
  { id: 'lantern',  name: 'Lantern Bay', x: 760,  y: 640,  roof: '#e09a2b', pop: 'lighthouse town' },
  { id: 'mill',     name: 'Millbrook',   x: 1420, y: 520,  roof: '#7a9e43', pop: 'windmill village' },
  { id: 'market',   name: 'Saltmarket',  x: 1500, y: 1240, roof: '#b84a6e', pop: 'market town' },
  { id: 'orchard',  name: 'Orchard End', x: 1380, y: 1920, roof: '#d97b29', pop: 'orchard village' },
  { id: 'quarry',   name: 'Quarrygate',  x: 2260, y: 760,  roof: '#6b7f8e', pop: 'stone town' },
  { id: 'pine',     name: 'Pinehollow',  x: 2320, y: 1560, roof: '#3e6b4f', pop: 'forest village' },
  { id: 'dune',     name: 'Dunefall',    x: 2660, y: 2120, roof: '#c2a15a', pop: 'dune-edge town' },
];

export const LANDMARKS = [
  { id: 'lighthouse', name: 'Widow’s Light', x: 520,  y: 430,  kind: 'lighthouse' },
  { id: 'windmill',   name: 'Old Mill',      x: 1330, y: 420,  kind: 'windmill' },
  { id: 'harbour',    name: 'Brinewick Pier',x: 500,  y: 2050, kind: 'pier' },
  { id: 'shrine',     name: 'Salt Shrine',   x: 1900, y: 1080, kind: 'shrine' },
  { id: 'station',    name: 'Quarry Station',x: 2380, y: 660,  kind: 'station' },
  { id: 'oak',        name: 'Post Oak',      x: 2050, y: 1850, kind: 'oak' },
];

// Roads: coast road (west, fast, scenic) + inland lanes (shortcuts through
// forest and hills). Every town pair that matters has two ways through.
export const ROADS = [
  // coast road
  [[620,1980],[640,1660],[700,1330],[720,980],[760,640],[620,500],[520,430]],
  // inland north lane
  [[760,640],[1050,560],[1420,520],[1850,600],[2260,760]],
  // inland middle lane
  [[700,1330],[1080,1300],[1500,1240],[1900,1080],[2320,1560]],
  [[1500,1240],[1900,1400],[2320,1560]],
  // inland south lane
  [[620,1980],[1000,1960],[1380,1920],[2050,1850],[2660,2120]],
  // cross links
  [[1420,520],[1500,1240]],
  [[1380,1920],[1500,1240]],
  [[2260,760],[2320,1560]],
  [[2320,1560],[2660,2120]],
  [[700,1330],[1000,1960]],
  [[2260,760],[2380,660]],
  [[620,1980],[500,2050]],
  [[1420,520],[1330,420]],
  [[2050,1850],[2320,1560]],
];

// Deterministic scatter (seeded) so the world is identical every run.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function scatter() {
  const rand = rng(20261224);
  const trees = [], rocks = [], flowers = [], houses = [], stamps = [];
  for (let i = 0; i < 900; i++) {
    const x = 480 + rand() * 2620, y = 60 + rand() * 2280;
    const forest = (x > 1950 && y > 1200 && y < 2000) || (x > 1000 && x < 1750 && y < 900);
    if (rand() < (forest ? 0.85 : 0.3)) trees.push({ x, y, s: 0.7 + rand() * 0.8, pine: forest && rand() < 0.7 });
  }
  for (let i = 0; i < 140; i++) rocks.push({ x: 500 + rand() * 2600, y: 60 + rand() * 2280, s: 0.5 + rand() });
  for (let i = 0; i < 500; i++) flowers.push({ x: 470 + rand() * 2640, y: 50 + rand() * 2300, c: ['#f6d365','#f28bb4','#ffffff','#c39bd3'][i % 4] });
  for (const t of TOWNS) {
    const n = 7 + Math.floor(rand() * 5);
    for (let i = 0; i < n; i++) {
      const a = rand() * Math.PI * 2, r = 55 + rand() * 95;
      houses.push({ x: t.x + Math.cos(a) * r, y: t.y + Math.sin(a) * r * 0.8, roof: t.roof, w: 34 + rand() * 22, flip: rand() < 0.5 });
    }
  }
  // 24 collectible stamps: off-road, so exploring pays.
  const spots = [[560,900],[900,760],[1180,1080],[1720,860],[2050,520],[2520,980],[2750,1400],
    [2480,1900],[1750,1650],[1100,1620],[860,2240],[1500,2240],[2150,2240],[2900,700],
    [2900,1750],[1250,300],[1900,300],[650,300],[980,480],[1680,2050],[2280,1200],
    [760,1080],[1350,1500],[1980,780]];
  for (const [x, y] of spots) stamps.push({ x, y, taken: false });
  return { trees, rocks, flowers, houses, stamps };
}

export const NPC_LINES = [
  'Coast road is prettier, inland lane is quicker. Your legs, your choice.',
  'Widow’s Light keeper only opens the door for parcels. And cake.',
  'Lost a stamp in the pine woods again. Finders keepers, courier.',
  'Rain makes the lanes slick — brake early on the bike.',
  'Saltmarket pays double on market day. That is today, by the way.',
  'The Post Oak has held letters since before the road did.',
  'Dunefall sand gets in everything. Shake the mailbag out first.',
  'Quarrygate stone built half these towns. Mind the carts.',
];
