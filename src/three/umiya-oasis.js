import { IcosahedronGeometry } from 'three';
import { F, rgb } from './builder';

/*
 * Umiya Oasis, built from the developer's own drawings (PROJECTS/Umaiya oasis, not in the repository):
 *
 * - Where everything stands: the site plan ("02 block.jpg", and the labelled copy in the brochure). Positions
 *   below are pixels of that plan at half size; 15.2 of them make a metre. That scale comes from the tower,
 *   whose length is known from the floor plan, and it makes the road 18 m wide, the brochure's "60 feet DP road".
 * - The shape of a floor: "08 Typical Floor Plan.jpg" (Building 1 | 2 | 3), with its room sizes: two bars of
 *   four flats, joined by the lift and stair core, 40.6 m by 20 m.
 * - Height: the plan marks every tower "S + 23", a stilt and 23 floors. The floor height (2.9 m) and the stilt
 *   (4.2 m) are not printed anywhere; they are the usual ones and match the proportions of the elevation.
 * - The look of the walls: "04 Day View.jpg" and "01 Bird Eye View.jpg": brown frames round the end bays and
 *   the middle bay, white balcony slabs with glass rails, a glass screen on top of the middle bay, a refuge
 *   floor every seventh floor, the commercial block against the tower by the gate.
 * - North: the compass on the site plan.
 *
 * What the drawings do not show is not invented: no neighbouring buildings, no numbering of the towers.
 */

const K = 15.2; // plan pixels per metre
const OX = 1750;
const OY = 1600;
const X = (px) => (px - OX) / K;
const Z = (py) => (py - OY) / K;

const STILT = 4.2;
const FH = 2.9;
const FLOORS = 23;
const TOP = STILT + FLOORS * FH;
const TOP_END = TOP + 3.4; // top of the frames round the end bays
const TOP_MID = TOP + 5.4; // top of the frame round the middle bay
const REFUGE = [7, 14]; // the 8th and 15th floors

const C = {
  brown: '#55433f',
  wall: '#b4b7bb',
  wallDeep: '#9a9da2',
  core: '#74777c',
  gable: '#c3c6c9',
  white: '#f4f3ef',
  screen: '#e3e2de',
  panel: '#a9abad',
  glass: '#5d84aa',
  glassDeep: '#456680',
  rail: '#c4dcea',
  sky: '#74b4e2',
  terrace: '#c9c8c3',
  plant: '#a6a6a2',
  column: '#d3d2cd',
  dark: '#3d3b3b',
  wood: '#9c6b3f',
  shop: '#403c3c',
  shopGlass: '#c8bfa6',
  retail: '#a8c5d4',
  canopy: '#b7b9ba',
  cream: '#efe8dc',
  boundary: '#e6e3dc',
  hedge: '#5f8f3f',
  stone: '#8fa3b0',
  slab: '#c7c9cb',
  trunk: '#6d5b49',
  palmTrunk: '#8b7863',
  palm: '#6da238',
  tree: ['#4f8436', '#5b8f3c', '#467a33', '#669a44'],
  cars: ['#f1f1ee', '#d9dadb', '#3b3f45', '#f1f1ee', '#b23a32', '#c9cbcc', '#2f3338', '#e0b43a'],
};

// the same "random" numbers on every visit
const rand = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** One quarter of a tower, seen from its centre: x runs along the building, z out towards its long face. */
function quarter(B) {
  const walls = F.SIDES | F.NY;
  // the walls, each as one piece from the stilt to the roof (sizes from the floor plan)
  B.box(0, STILT, 3.16, 5.68, TOP, 8.93, C.wall, F.PZ | F.PX | F.NZ | F.NY, 0.93); // the two middle flats
  B.box(5.68, STILT, 0.85, 8.74, TOP, 6.87, C.wallDeep, walls, 0.93); // living rooms behind the middle balconies, lifts
  B.box(8.74, STILT, 3.2, 11.04, TOP, 7.22, C.wallDeep, walls, 0.93); // kitchen between the frames
  B.box(11.04, STILT, 3.2, 13.56, TOP, 6.22, C.wallDeep, walls, 0.93); // living room behind the end balcony
  B.box(13.56, STILT, 4.22, 17.15, TOP, 9.05, C.wall, walls, 0.93); // bedroom
  B.box(17.15, STILT, 4.22, 20.29, TOP, 8.6, C.wall, walls, 0.93); // corner bedroom
  B.box(0, STILT, 0, 8.74, TOP, 0.85, C.core, F.PZ | F.NY); // the passage between the two bars
  B.box(8.74, STILT, 0, 16.15, TOP, 3.2, C.core, F.PX | F.PZ | F.NY); // stairs and ducts
  B.box(16.15, STILT, 1.6, 18, TOP, 4.22, C.core, F.PX | F.NZ | F.NY); // toilets, set back from the end wall
  B.box(20.29, STILT, 4.5, 20.33, TOP, 8, C.gable, F.PX, 0.95); // the plain end wall

  // the roof terrace
  for (const [x0, z0, x1, z1] of [
    [0, 3.16, 5.68, 8.93],
    [5.68, 0.85, 8.74, 6.87],
    [8.74, 3.2, 11.04, 7.22],
    [11.04, 3.2, 13.56, 6.22],
    [13.56, 4.22, 17.15, 9.05],
    [17.15, 4.22, 20.29, 8.6],
    [0, 0, 8.74, 0.85],
    [8.74, 0, 16.15, 3.2],
    [16.15, 1.6, 18, 4.22],
  ])
    B.box(x0, TOP - 0.02, z0, x1, TOP, z1, C.terrace, F.PY);
  B.box(5.3, TOP, 0, 9.8, TOP + 4.6, 4.4, C.plant, F.PX | F.NX | F.PZ | F.PY, 0.9); // lift machine room and tank
  B.box(10.9, TOP, 0, 16.1, TOP + 3.1, 2.7, C.screen, F.PX | F.NX | F.PZ | F.PY, 0.9); // stair head
  B.box(0, TOP + 0.1, 0, 5, TOP + 0.5, 3, C.sky, F.PX | F.PZ | F.PY); // the glazed roof over the middle

  // the frame round the end bay, with its slatted top
  B.box(19.85, 0, 8, 20.6, TOP_END, 10.25, C.brown, F.SIDES, 0.9);
  B.box(19.85, 0, 3.95, 20.6, TOP_END, 4.5, C.brown, F.SIDES, 0.9);
  B.box(10.8, 0, 6.22, 11.3, TOP_END, 10.25, C.brown, F.SIDES, 0.9);
  B.box(19.85, TOP_END - 0.7, 4.5, 20.6, TOP_END, 8, C.brown, F.ALL);
  B.box(11.3, TOP_END - 0.7, 9.55, 19.85, TOP_END, 10.25, C.brown, F.ALL);
  B.box(11.3, TOP_END - 0.7, 6, 19.85, TOP_END, 6.45, C.brown, F.ALL);
  for (let k = 0; k < 7; k++) B.box(12 + k * 1.14, TOP_END - 0.55, 6.45, 12.42 + k * 1.14, TOP_END - 0.15, 9.55, C.brown, F.ALL);

  // the frame round the middle bay: a deep top, and the glass screen under it
  B.box(8.45, 0, 6.87, 8.95, TOP_MID, 10.1, C.brown, F.SIDES, 0.9);
  B.box(0, TOP_MID - 0.5, 6.7, 8.95, TOP_MID, 10.1, C.brown, F.PX | F.PZ | F.NZ | F.PY | F.NY);
  B.box(0, TOP + 0.2, 9.6, 8.45, TOP + 0.5, 9.9, C.brown, F.PZ | F.NZ | F.PY);
  B.box(0, TOP + 0.5, 9.7, 8.45, TOP_MID - 0.5, 9.8, C.sky, F.PZ | F.NZ);

  // upright white fins in front of the kitchens of the middle bay, and the white screen between the frames
  for (let k = 0; k < 5; k++) B.box(3.3 + k * 0.5, STILT, 9.62, 3.44 + k * 0.5, TOP, 9.78, C.white, F.SIDES);
  B.box(9.15, STILT, 8.02, 10.6, TOP, 8.13, C.screen, F.PX | F.NX | F.PZ);

  // floor by floor: slabs, rails and windows
  for (let i = 0; i < FLOORS; i++) {
    const y = STILT + i * FH;
    const s0 = y - 0.28;
    const s1 = y + 0.06;
    const r1 = y + 1.1;
    const refuge = REFUGE.includes(i);
    const slab = F.PX | F.PZ | F.PY | F.NY;

    // middle bay: the slab of the two flats, a low wall in front of the bedroom, windows
    B.box(0, s0, 8.93, 5.68, s1, 9.81, C.white, slab);
    if (refuge) B.box(0.2, s1, 8.93, 3.04, y + FH - 0.28, 8.98, C.dark, F.PZ);
    else {
      B.box(0, s1, 9.69, 3.04, y + 1, 9.81, C.panel, F.PX | F.PZ | F.PY);
      B.box(0.45, y + 1, 8.93, 2.6, y + 2.45, 8.98, C.glass, F.PZ);
    }
    B.box(3.55, y + 1.15, 8.93, 5.15, y + 2.25, 8.98, C.glassDeep, F.PZ);

    // balcony at the edge of the middle bay
    B.box(5.68, s0, 6.87, 8.45, s1, 8.25, C.white, F.PZ | F.PY | F.NY);
    B.box(5.68, s1, 8.17, 8.45, r1, 8.25, refuge ? C.panel : C.rail, F.PZ | F.PY);
    B.box(5.9, y + 0.1, 6.87, 8.25, y + 2.4, 6.92, C.glassDeep, F.PZ);

    // end bay: balcony, then the two bedrooms with their own
    B.box(11.3, s0, 6.22, 14.15, s1, 7.5, C.white, F.PZ | F.PY | F.NY);
    B.box(11.3, s1, 7.42, 14.15, r1, 7.5, C.rail, F.PZ | F.PY);
    B.box(11.5, y + 0.1, 6.22, 13.5, y + 2.4, 6.27, C.glassDeep, F.PZ);

    B.box(14, s0, 9.05, 17.25, s1, 9.99, C.white, F.NX | F.PX | F.PZ | F.PY | F.NY);
    B.box(14, s1, 9.89, 17.25, y + 0.5, 9.99, C.white, F.NX | F.PX | F.PZ | F.PY);
    B.box(14, y + 0.5, 9.91, 17.25, r1, 9.97, C.rail, F.NX | F.PX | F.PZ | F.PY);
    B.box(14.5, y + 0.1, 9.05, 16.8, y + 2.4, 9.1, C.glass, F.PZ);

    B.box(17.25, s0, 8.6, 19.85, s1, 9.54, C.white, F.PZ | F.PY | F.NY);
    B.box(17.25, s1, 9.46, 19.85, r1, 9.54, C.rail, F.PZ | F.PY);
    B.box(17.5, y + 0.1, 8.6, 19.6, y + 2.4, 8.65, C.glass, F.PZ);

    // the end wall: a louvred toilet window, the stair's glass
    B.box(18, y + 1.45, 2.2, 18.04, y + 2.2, 3.6, C.white, F.PX);
    B.box(16.15, y + 0.9, 0, 16.19, y + 2.3, 1.1, C.glass, F.PX);
  }

  // the stilt: columns, the core, the lobby
  for (const [x, z] of [
    [2.8, 8.6],
    [5.68, 8.6],
    [8.5, 6.6],
    [13.56, 8.7],
    [17.15, 8.7],
    [17.15, 4.5],
    [13.56, 3.6],
    [5.68, 3.5],
    [2.8, 3.5],
  ])
    B.box(x - 0.3, 0, z - 0.38, x + 0.3, STILT, z + 0.38, C.column, F.SIDES, 0.85);
  B.box(8.74, 0, 0, 16.15, STILT, 3.2, C.dark, F.PX | F.PZ);
  B.box(0, 0, 0, 8.74, STILT, 3, C.glassDeep, F.PZ);
  B.box(0, 0, 3, 1, 2.8, 3.05, C.wood, F.PZ);
}

function tower(B, px, py, deg) {
  B.push(X(px), Z(py), deg);
  for (const mx of [1, -1])
    for (const mz of [1, -1]) {
      B.push(0, 0, 0, mx, mz);
      quarter(B);
      B.pop();
    }
  B.pop();
}

/** The commercial block, against the first tower's end wall and facing the road and the gate. */
function commercial(B) {
  B.push(X(1286), Z(1137), 0);
  const x0 = -31.2;
  const x1 = -20.6;
  const z0 = -13.9;
  const z1 = 6.8;
  B.box(x0, 0, z0, x1, 4.5, z1, C.shop, F.SIDES, 0.9);
  B.box(x0 - 0.05, 0.5, z0 + 0.8, x0, 3.7, z1 - 0.8, C.shopGlass, F.NX);
  B.box(x0 + 0.8, 0.5, z0 - 0.05, x1 - 0.6, 3.7, z0, C.shopGlass, F.NZ);
  B.box(x0 + 0.2, 4.5, z0 + 0.2, x1, 16.6, z1 - 0.2, C.retail, F.SIDES, 0.92);
  for (const y of [4.5, 8.5, 12.5]) B.box(x0 - 0.15, y - 0.2, z0 - 0.15, x1, y + 0.2, z1 + 0.15, C.white, F.ALL);
  B.box(x0 - 1, 16.5, z0 - 1, x1, 17.1, z1 + 0.8, C.canopy, F.ALL);
  B.box(x0 + 3.6, 17.1, z0 + 4.5, x1, 20.2, z1 - 3, C.wallDeep, F.TOP, 0.92);
  B.box(x0 - 1.9, 0, -7, x0, 0.22, 4.5, C.slab);
  B.box(x0 - 1.2, 0.22, -7, x0, 0.44, 4.5, C.slab);
  B.pop();
}

function gate(B) {
  const roof = 6.2;
  B.box(X(893), 0, Z(698), X(947), roof, Z(712), C.brown, F.SIDES, 0.9);
  B.box(X(893), 0, Z(868), X(947), roof, Z(882), C.brown, F.SIDES, 0.9);
  B.box(X(888), roof - 0.7, Z(694), X(952), roof, Z(886), C.brown, F.ALL);
  for (let k = 0; k < 5; k++) B.box(X(898), roof - 0.55, Z(722 + k * 10), X(942), roof - 0.2, Z(726 + k * 10), C.brown, F.ALL);
  for (let k = 0; k < 5; k++) B.box(X(898), roof - 0.55, Z(816 + k * 10), X(942), roof - 0.2, Z(820 + k * 10), C.brown, F.ALL);
  B.box(X(904), 0, Z(770), X(936), 7.4, Z(806), C.stone, F.TOP, 0.9); // the name wall between the two lanes
  // the planted islands behind it
  for (const [a, b] of [
    [946, 1130],
    [1205, 1425],
  ]) {
    B.box(X(a), 0, Z(772), X(b), 0.3, Z(803), C.white);
    B.box(X(a + 4), 0.3, Z(776), X(b - 4), 0.95, Z(799), C.hedge);
  }
}

function clubhouse(B) {
  B.push(X(2635), Z(1964), 45);
  B.box(-5.4, 0, -4.75, 5.4, 4.5, 4.75, C.cream, F.SIDES, 0.92);
  B.box(-5.45, 0.3, -4, -5.4, 3.7, 4, C.glass, F.NX); // glass towards the pool
  B.box(-4, 0.3, -4.8, 4, 3.7, -4.75, C.glass, F.NZ);
  B.box(-6.1, 4.5, -5.4, 6.1, 4.85, 5.4, C.white, F.ALL);
  // the glass shade between the pool and the clubhouse
  B.box(-9.6, 2.95, -3.4, -6.1, 3.1, 3.4, C.sky, F.ALL);
  for (const [x, z] of [
    [-9.5, -3.3],
    [-9.5, 3.3],
  ])
    B.box(x - 0.09, 0, z - 0.09, x + 0.09, 2.95, z + 0.09, C.white, F.SIDES);
  B.pop();
}

function shed(B) {
  B.push(X(1549), Z(1849), -45);
  B.box(-6.7, 2.9, -3.4, 6.7, 3.15, 3.4, C.white, F.ALL);
  for (const x of [-6.3, 0, 6.3]) for (const z of [-3, 3]) B.box(x - 0.1, 0, z - 0.1, x + 0.1, 2.9, z + 0.1, C.column, F.SIDES);
  B.pop();
}

function stp(B) {
  B.push(X(2560), Z(2534), -35.7);
  B.box(-12.4, 0, -5.2, 12.4, 0.35, 5.2, C.slab);
  B.pop();
}

// the compound wall, as the plan draws it (the gate and the commercial block's front are left open)
const WALL = [
  [947, 700],
  [1685, 700],
  [1905, 1005],
  [1955, 1290],
  [2300, 1570],
  [2470, 1585],
  [2590, 1650],
  [2660, 1790],
  [2830, 1860],
  [2910, 2000],
  [2955, 2150],
  [2830, 2250],
  [2715, 2280],
  [2766, 2495],
  [2531, 2673],
  [2428, 2691],
  [2298, 2596],
  [2185, 2457],
  [2037, 2283],
  [1976, 2204],
  [1811, 2113],
  [1602, 2013],
  [1402, 1900],
  [745, 1340],
];
function boundary(B) {
  for (let i = 0; i < WALL.length - 1; i++) {
    const [ax, ay] = WALL[i];
    const [bx, by] = WALL[i + 1];
    B.wall(X(ax), Z(ay), X(bx), Z(by), 0, 1.7, 0.25, C.boundary);
  }
  B.wall(X(745), Z(700), X(893), Z(700), 0, 1.7, 0.25, C.boundary);
}

// parked cars: where the plan shows them, and which way they point
const CARS = [
  [1352, 1368, -50],
  [1386, 1398, -50],
  [1416, 1428, -50],
  [1448, 1458, -50],
  [1958, 1386, 40],
  [1990, 1428, 40],
  [2018, 1468, 40],
  [2050, 1510, 40],
  [2092, 1556, 40],
  [1604, 1954, -55],
  [1650, 1984, -55],
  [1700, 2012, -55],
  [1852, 2092, -60],
  [1918, 2132, -60],
  [2002, 2182, -55],
  [2070, 2296, -40],
  [2136, 2388, -40],
  [2232, 2508, -40],
  [2334, 2586, -40],
  [2480, 2478, 50],
  [2540, 2560, 50],
];
function cars(B) {
  CARS.forEach(([px, py, deg], i) => {
    B.push(X(px), Z(py), deg);
    B.box(-2.1, 0.28, -0.9, 2.1, 0.98, 0.9, C.cars[i % C.cars.length], F.TOP, 0.8);
    B.box(-1.15, 0.98, -0.8, 0.95, 1.48, 0.8, C.glassDeep);
    B.pop();
  });
}

// trees outside the wall, found on the plan one by one; palms inside, read off it by hand
// prettier-ignore
const TREES = [[788,300],[929,333],[1148,339],[1041,340],[1256,341],[1400,418],[889,433],[1006,442],[1276,443],[1113,455],[1427,458],[806,501],[1080,502],[1199,504],[1321,506],[1442,516],[1116,542],[994,543],[896,545],[1224,546],[1343,548],[1467,557],[1652,572],[229,576],[1760,578],[360,580],[1558,623],[1815,624],[851,625],[1642,625],[1411,626],[1143,627],[998,628],[1284,629],[1995,660],[2074,662],[2162,663],[1855,666],[1900,676],[1760,706],[1929,730],[1826,808],[2336,817],[2385,820],[1885,822],[1897,913],[2265,952],[2315,957],[2453,962],[2412,967],[2049,987],[167,1042],[306,1053],[1953,1071],[2171,1084],[2130,1112],[251,1114],[2191,1124],[2453,1135],[2263,1167],[373,1179],[1996,1199],[2279,1209],[2173,1219],[2249,1270],[2075,1273],[334,1305],[2605,1305],[2239,1311],[2046,1315],[2254,1340],[365,1347],[2086,1358],[2170,1376],[2539,1398],[2253,1407],[2648,1425],[2450,1436],[2215,1455],[852,1465],[2748,1467],[356,1501],[791,1522],[2304,1522],[2794,1540],[2691,1542],[2408,1549],[2589,1561],[2811,1582],[928,1596],[837,1615],[2675,1636],[1020,1662],[1107,1678],[907,1726],[964,1734],[2782,1735],[797,1738],[1084,1776],[846,1819],[1219,1823],[975,1834],[2859,1838],[1292,1843],[1339,1867],[884,1882],[799,1898],[1283,1950],[1391,2043],[1521,2082],[1374,2086],[1572,2086],[788,2094],[1451,2114],[1649,2114],[1508,2149],[1468,2157],[1757,2190],[2941,2203],[1784,2224],[1667,2226],[1898,2267],[781,2271],[2864,2287],[1674,2296],[1808,2306],[1948,2309],[2791,2311],[1761,2350],[1855,2359],[2787,2379],[2888,2411],[2049,2418],[1998,2485],[2850,2509],[2129,2511],[2042,2546],[2728,2610],[2069,2614],[2831,2621],[2167,2622],[2634,2650],[2251,2657],[2754,2660],[2344,2691],[2798,2695],[2475,2697],[2266,2699],[2175,2726],[2378,2735],[2580,2739],[2660,2771],[2643,2801]];
// prettier-ignore
const PALMS = [[1025,885],[1205,885],[1390,885],[1575,905],[1680,1040],[1755,1235],[1900,1320],[1270,1385],[1385,1456],[1467,1543],[2085,1504],[2485,1578],[2554,1656],[2189,1704],[2306,1826],[2406,1900],[2685,1752],[2763,1826],[2846,1930],[2502,2000],[2646,2156],[2915,2109],[2846,2191],[2759,2265],[2711,2322],[1659,1930],[1906,2057],[2206,2356],[2363,2513],[2563,2443]];

const LEAF = rgb(C.palm);
const LEAF_TIP = rgb('#557f2c');
const LEAF_UNDER = rgb('#4d7328');

function planting(B) {
  const crown = new IcosahedronGeometry(1, 1);
  TREES.forEach(([px, py], i) => {
    const r = 2.1 + rand(i) * 1.1;
    const h = 2.2 + rand(i + 50) * 1.2;
    const x = X(px);
    const z = Z(py);
    B.box(x - 0.17, 0, z - 0.17, x + 0.17, h + 0.6, z + 0.17, C.trunk, F.SIDES);
    B.shape(crown, x, h + r * 0.72, z, r, r * 0.82, r, C.tree[i % C.tree.length], rand(i + 9) * 6);
  });
  crown.dispose();
  PALMS.forEach(([px, py], i) => {
    const h = 5.4 + rand(i + 200) * 2;
    B.push(X(px), Z(py), rand(i + 7) * 360);
    B.box(-0.16, 0, -0.16, 0.16, h, 0.16, C.palmTrunk, F.SIDES);
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2;
      const ux = Math.cos(a);
      const uz = Math.sin(a);
      const len = 2.7;
      const p0 = [0, h, 0];
      const p1 = [ux * 1.3 - uz * 0.55, h + 0.25, uz * 1.3 + ux * 0.55];
      const p2 = [ux * len, h - 0.85, uz * len];
      const p3 = [ux * 1.3 + uz * 0.55, h + 0.25, uz * 1.3 - ux * 0.55];
      // a leaf has two sides
      B.quad(p0, p1, p2, p3, [0, 1, 0], LEAF, LEAF, LEAF_TIP, LEAF);
      B.quad(p0, p1, p2, p3, [0, -1, 0], LEAF_UNDER);
    }
    B.pop();
  });
}

export function build(B) {
  tower(B, 1286, 1137, 0);
  tower(B, 1836, 1681, 45);
  tower(B, 2300, 2144, 45);
  commercial(B);
  gate(B);
  clubhouse(B);
  shed(B);
  stp(B);
  boundary(B);
  cars(B);
  planting(B);
}

/* ---------- the ground, painted once onto a flat sheet ---------- */

const PLOT = [[745, 700], ...WALL.slice(1)];
const DRIVE = [
  [
    [745, 700],
    [1685, 700],
    [1905, 1005],
    [1955, 1290],
    [2300, 1570],
    [2150, 1620],
    [1980, 1480],
    [1850, 1330],
    [1700, 1130],
    [1640, 880],
    [745, 880],
  ],
  [
    [1402, 1900],
    [1602, 2013],
    [1811, 2113],
    [1976, 2204],
    [2037, 2283],
    [2185, 2457],
    [2298, 2596],
    [2428, 2691],
    [2531, 2673],
    [2766, 2495],
    [2715, 2280],
    [2630, 2400],
    [2450, 2450],
    [2330, 2500],
    [2230, 2400],
    [2100, 2250],
    [1950, 2150],
    [1800, 2080],
    [1600, 1950],
    [1480, 1850],
  ],
];
const LAWN = [
  [750, 1340],
  [1195, 1340],
  [1565, 1705],
  [1400, 1885],
];
const GARDEN = [
  [2115, 1650],
  [2470, 1585],
  [2590, 1650],
  [2660, 1790],
  [2830, 1860],
  [2910, 2000],
  [2955, 2150],
  [2830, 2250],
  [2715, 2280],
  [2630, 2180],
];
// the pool's outline, traced from the plan
const POOL = [
  [2384, 1701],
  [2357, 1730],
  [2365, 1782],
  [2348, 1799],
  [2419, 1867],
  [2432, 1866],
  [2431, 1879],
  [2482, 1926],
  [2587, 1815],
  [2454, 1689],
  [2436, 1707],
];
const PLAY = [
  [2676, 2122],
  [2789, 2004],
  [2867, 2083],
  [2880, 2126],
  [2793, 2187],
  [2741, 2187],
];

const path = (g, pts) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};

/** Paints the ground. The canvas covers `ground.size` metres, centred on the site. */
export function paintGround(g, px) {
  const s = px / (ground.size * K);
  const far = ground.size * K; // plan pixels across the sheet
  const left = OX - far / 2;
  const top = OY - far / 2;
  g.setTransform(s, 0, 0, s, -left * s, -top * s);

  // open land, with the paler fields the plan shows
  g.fillStyle = '#cfddb2';
  g.fillRect(left, top, far, far);
  g.fillStyle = 'rgba(255, 255, 255, 0.16)';
  for (const [x, y, w, h] of [
    [1280, 180, 560, 420],
    [1900, 660, 560, 560],
    [2500, 640, 420, 760],
    [100, 1080, 300, 720],
    [1260, 2240, 580, 500],
    [1960, 2860, 700, 400],
    [-400, 1500, 420, 900],
    [2500, 200, 700, 380],
  ])
    g.fillRect(x, y, w, h);

  // the 60 ft road with its median, and the road that meets it at the gate
  g.fillStyle = '#d3dae0';
  g.fillRect(415, top, 53, far);
  g.fillRect(left, 640, 468 - left, 345);
  g.fillRect(742, top, 16, far);
  g.fillStyle = '#69717e';
  g.fillRect(468, top, 274, far);
  g.fillRect(left, 700, 468 - left, 230);
  g.fillRect(742, 700, 151, 180); // the way in
  g.fillStyle = '#f2f2ee';
  for (let y = top; y < top + far; y += 110) {
    if (y > 380 && y < 1090) continue;
    g.fillRect(530, y, 4, 46);
    g.fillRect(676, y, 4, 46);
  }
  for (let x = left; x < 240; x += 110) g.fillRect(x, 813, 46, 4);
  for (const [a, b] of [
    [top, 420],
    [1120, 1420],
    [1555, 1855],
    [1950, 2250],
    [2370, 2660],
    [2770, top + far],
  ]) {
    g.fillStyle = '#f2f2ee';
    g.fillRect(596, a, 18, b - a);
    g.fillStyle = '#6f9a45';
    g.fillRect(600, a + 4, 10, b - a - 8);
  }
  g.fillStyle = '#f2f2ee';
  for (let x = 476; x < 736; x += 26) {
    g.fillRect(x, 442, 13, 48);
    g.fillRect(x, 1022, 13, 48);
  }
  for (let y = 706; y < 924; y += 26) g.fillRect(266, y, 48, 13);

  // inside the wall: paving, the drive in a deeper tone
  path(g, PLOT);
  g.fillStyle = '#a9b6c8';
  g.fill();
  g.fillStyle = '#8d9bb3';
  for (const d of DRIVE) {
    path(g, d);
    g.fill();
  }
  // pavers, as a faint pattern
  const tile = document.createElement('canvas');
  tile.width = tile.height = 16;
  const t = tile.getContext('2d');
  t.fillStyle = 'rgba(255,255,255,0.10)';
  t.fillRect(0, 0, 8, 4);
  t.fillRect(8, 8, 8, 4);
  t.fillStyle = 'rgba(20,30,50,0.07)';
  t.fillRect(4, 4, 4, 8);
  t.fillRect(12, 12, 4, 4);
  t.fillRect(12, 0, 4, 4);
  g.save();
  path(g, PLOT);
  g.clip();
  g.fillStyle = g.createPattern(tile, 'repeat');
  g.fillRect(left, top, far, far);
  g.restore();

  // parking bays
  g.strokeStyle = 'rgba(255,255,255,0.55)';
  g.lineWidth = 2.5;
  CARS.forEach(([x, y, deg]) => {
    g.save();
    g.translate(x, y);
    g.rotate((deg * Math.PI) / 180);
    g.strokeRect(-38, -19, 76, 38);
    g.restore();
  });

  // the garden by the road
  path(g, LAWN);
  g.fillStyle = '#86b84c';
  g.fill();
  g.lineWidth = 6;
  g.strokeStyle = '#6c9a3c';
  g.stroke();

  // the amenity garden: mown stripes, the pool in its deck, the play area
  path(g, GARDEN);
  g.fillStyle = '#6aa043';
  g.fill();
  g.save();
  path(g, GARDEN);
  g.clip();
  g.translate(2500, 1900);
  g.rotate(Math.PI / 4);
  g.fillStyle = 'rgba(255,255,255,0.09)';
  for (let x = -700; x < 700; x += 52) g.fillRect(x, -700, 26, 1400);
  g.restore();

  path(g, POOL);
  g.lineJoin = 'round';
  g.lineWidth = 44;
  g.strokeStyle = '#dcdcd8';
  g.stroke();
  g.fillStyle = '#35b9cf';
  g.fill();
  g.lineWidth = 5;
  g.strokeStyle = '#eaf7f8';
  g.stroke();
  g.beginPath();
  g.arc(2402, 1743, 38, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(255,255,255,0.75)';
  g.lineWidth = 4;
  g.stroke();

  path(g, PLAY);
  g.fillStyle = '#e6cfa6';
  g.fill();
  for (const [x, y, r, c] of [
    [2760, 2090, 34, '#d0705c'],
    [2812, 2120, 30, '#5b93c9'],
    [2752, 2148, 24, '#efd067'],
    [2820, 2066, 20, '#efd067'],
  ]) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = c;
    g.fill();
  }

}

export const ground = { size: 320 };

/** Where the sun is, as a direction from the site. It stands in the south, as it does here at midday. */
export const sun = [-0.6, 0.72, 0.35];

/** North on the ground (x east on the plan, z down the plan), from the plan's compass. */
export const north = [0.848, -0.53];

/** One line about what stands here, as the site plan marks it ("S + 23" on each of the three towers). */
export const summary = '3 towers, each stilt + 23 floors';

export const reach = 96; // metres from the centre that must stay in view

/** The big blocks, as plain boxes: a label behind one of them is not shown. */
const block = (px, py, deg, hx, hz, h, dx = 0, dz = 0) => {
  const r = (deg * Math.PI) / 180;
  const cos = Math.cos(r);
  const sin = Math.sin(r);
  return { x: X(px) + dx * cos - dz * sin, z: Z(py) + dx * sin + dz * cos, cos, sin, hx, hz, h };
};
export const blocks = [
  block(1286, 1137, 0, 20.6, 10.25, TOP_END),
  block(1836, 1681, 45, 20.6, 10.25, TOP_END),
  block(2300, 2144, 45, 20.6, 10.25, TOP_END),
  block(1286, 1137, 0, 5.3, 10.35, 17, -25.9, -3.55),
];

export const labels = [
  { text: 'Entrance gate', at: [X(920), 9.5, Z(790)], rank: 1 },
  { text: 'Commercial', at: [X(890), 22.5, Z(1080)], rank: 2 },
  { text: 'Lawn', at: [X(1170), 2.5, Z(1560)], rank: 4 },
  { text: 'Swimming pool', at: [X(2455), 2.5, Z(1795)], rank: 1 },
  { text: 'Club house', at: [X(2635), 7, Z(1964)], rank: 2 },
  { text: 'Children’s play area', at: [X(2790), 2.5, Z(2110)], rank: 3 },
  { text: '60 ft DP road', at: [X(605), 1.5, Z(1760)], rank: 3 },
  { text: 'Towards Gaurav Valley', at: [X(120), 1.5, Z(815)], rank: 5 },
];

/*
 * Ways of looking at it. `from` is the side the camera stands on (x, z on the ground), `up` its height
 * above the horizon in degrees, `fit` and `tall` how many metres across and upwards must fit in the picture.
 * `narrow` replaces some of these on an upright screen, where the long side of the plot has to run up the screen.
 */
export const views = [
  { id: 'overview', name: 'Overview', from: [-0.72, 0.69], up: 28, at: [4, 27, 4], fit: 164, tall: 130, narrow: { fit: 158, tall: 150, at: [5, 30, 5] } },
  { id: 'entrance', name: 'Entrance', from: [-0.62, -0.78], up: 10, at: [X(1190), 29, Z(1050)], fit: 92, tall: 106 },
  { id: 'amenities', name: 'Amenities', from: [0.82, -0.57], up: 34, at: [X(2560), 4, Z(1940)], fit: 66, tall: 54 },
  { id: 'top', name: 'Top', from: [0, 1], up: 88, at: [0, 0, 0], fit: 196, tall: 190, narrow: { from: [0.75, 0.66], at: [4, 0, 0], fit: 138, tall: 236 } },
];
