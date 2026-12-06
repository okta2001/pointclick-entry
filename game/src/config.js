// Warung Kopi Senja — tuning, palette and hotspot layout in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, floorY: 560 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** How fast Sari walks when she answers a click, in logical pixels a second. */
export const WALK_SPEED = 260;

/** The dusk palette: indigo sky, amber lantern light, warm wood, teal sea. */
export const PALETTE = {
  skyTop: '#1c2340',
  skyMid: '#4a3560',
  skyLow: '#c96f3f',
  sea: '#22465a',
  seaLight: '#3a6a80',
  cliff: '#2e2620',
  road: '#3a3230',
  wood: '#6b4a2f',
  woodDark: '#4a3018',
  woodLight: '#8a6238',
  counter: '#7a5230',
  awning: '#a03d2d',
  awningStripe: '#e8d8b0',
  lanternGlass: '#ffd27a',
  lanternGlow: '#ffb347',
  text: '#f4ead8',
  muted: '#b8a88f',
  panel: '#241a12',
  panelEdge: '#6b4a2f',
  sariApron: '#2f7f7a',
  sariScarf: '#e8b93c',
  sariSkin: '#c98d64',
  sariHair: '#3a2418',
  darmaShirt: '#d8d2c0',
  darmaStripe: '#4a6a8a',
  darmaSkin: '#b98a5e',
  catOrange: '#d88a3c',
  catCream: '#f0d8a8',
  busYellow: '#d8a03c',
  busDark: '#5a4020',
  dialogueBg: '#1e150e',
  hotspot: '#ffd27a',
};

/** Where the best (fewest-steps) win is kept between visits (this browser only). */
export const BEST_KEY = 'warung-kopi-senja.best-steps';

/** Hotspot ids, in the order the renderer paints their hint rings. */
export const HOTSPOTS = {
  LANTERN: 'lantern',
  KETTLE: 'kettle',
  DRAWER: 'drawer',
  CAT: 'cat',
  CUPS: 'cups',
  RADIO: 'radio',
  DARMA: 'darma',
  COFFEE_JAR: 'coffeeJar',
  BUS_STOP: 'busStop',
  KEROSENE: 'kerosene',
};

/** Item ids carried in the inventory strip. */
export const ITEMS = {
  CUP: 'cup',
  MILK: 'milk',
  MATCHES: 'matches',
  KEROSENE: 'kerosene',
};

export const ITEM_NAMES = {
  [ITEMS.CUP]: 'Empty cup',
  [ITEMS.MILK]: 'Cup of warm milk',
  [ITEMS.MATCHES]: 'Matches',
  [ITEMS.KEROSENE]: 'Kerosene can',
};
