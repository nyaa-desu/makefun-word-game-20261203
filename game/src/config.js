// LADDERLIGHT — one art direction, one palette, one job: the constants.
// Dusk at Bramblewick Lighthouse: warm lamp glow against deep blue night.
export const VIEW = { width: 1280, height: 800 };

export const PALETTE = {
  nightTop: '#0d1b3a',
  nightMid: '#12264d',
  nightLow: '#1b3358',
  sea: '#0a1730',
  stone: '#2c3a57',
  stoneLight: '#3d5178',
  stoneDark: '#1c2942',
  lampGold: '#ffd166',
  lampHot: '#fff3c4',
  lampAmber: '#f4a261',
  flame: '#ff9f1c',
  ink: '#f4efe4',
  inkDim: '#b9c4d6',
  inkFaint: '#7e8fb0',
  good: '#7ee081',
  bad: '#ff6b6b',
  hint: '#8ecae6',
  panel: '#16233f',
  panelEdge: '#2e4266',
  tile: '#22345a',
  tileLock: '#1a2742',
  tileGood: '#2f6b3a',
  tileBad: '#6b2f2f',
  tileHint: '#2f5a6b',
};

// Seven floors up the lighthouse. Each floor is one word ladder: change exactly
// one letter per rung to turn the start word into the target word.
export const FLOORS = [
  { start: 'COLD', target: 'WARM', name: 'The Cold Cellar', blurb: 'Bram stamps his feet. "Cold as a fish-box down here."' },
  { start: 'FIRE', target: 'GOLD', name: 'The Lamp Room Door', blurb: '"Fire turns to gold when the lamp catches," Bram mutters.' },
  { start: 'WIND', target: 'RAIN', name: 'The Windy Stair', blurb: 'Wind rattles the panes. Pip the cat hides under the steps.' },
  { start: 'FISH', target: 'BIRD', name: 'The Galley Landing', blurb: '"Fish for supper, bird for the dawn," says Bram.' },
  { start: 'DUSK', target: 'DAWN', name: 'The Dusk Gallery', blurb: 'The last blue light. The lamp must be lit before dawn.' },
  { start: 'MOON', target: 'STAR', name: 'The Moon Watch', blurb: 'The moon hangs over the bay. One more climb, keeper.' },
  { start: 'SHIP', target: 'PORT', name: 'The Lantern Room', blurb: 'A ship waits offshore. Light the lamp and bring her home.' },
];

// Extra ladders for the daily puzzle, one per day of the year.
export const DAILY_PAIRS = [
  ['DARK', 'LAMP'], ['SAND', 'GOLD'], ['WAVE', 'TIDE'], ['BEAM', 'DARK'],
  ['COLD', 'DARK'], ['FIRE', 'WARM'], ['RAIN', 'WIND'], ['LAMP', 'FIRE'],
  ['STAR', 'MOON'], ['WIND', 'RAIN'], ['MOON', 'STAR'], ['FISH', 'BIRD'],
  ['DUSK', 'DAWN'], ['SHIP', 'PORT'], ['COLD', 'WARM'], ['FIRE', 'GOLD'],
];

export const OIL = {
  start: 100,
  wrongRung: 8,
  hint: 12,
  correctRung: 2,
  floorBonus: 10,
};

export const SCORE = {
  rung: 50,
  chainStep: 25,
  floorBonus: 200,
  hintPenalty: 0,
};

export const TIMING = { step: 1 / 30 };
