// shots.js — the four screenshot scenes behind ?shot=start|play|climax|end.
// Each one plays the real rules forward from a fresh run, typing real rungs
// through submitRung, so the frame is what a real game looks like and the
// same seed always gives the same frame.
import { newRun, startRun, submitRung, typeLetter, SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER } from './ladder.js';

// The shortest ladders, verified one letter at a time.
const CLIMB = [
  ['CORD', 'WORD', 'WARD', 'WARM'],
  ['FORE', 'FORD', 'FOLD', 'GOLD'],
  ['WAND', 'SAND', 'SAID', 'RAID', 'RAIN'],
  ['WISH', 'WISE', 'WINE', 'WIND', 'BIND', 'BIRD'],
  ['DUCK', 'BUCK', 'BACK', 'BARK', 'DARK', 'DARN', 'DAWN'],
  ['MOAN', 'LOAN', 'LOAD', 'ROAD', 'ROAR', 'SOAR', 'STAR'],
  ['CHIP', 'CHIN', 'COIN', 'CORN', 'WORN', 'WORK', 'PORK', 'PORT'],
];

function typeWord(state, word) {
  for (const ch of word) typeLetter(state, ch);
  return submitRung(state);
}

function playFloors(state, count, lastFloorRungs) {
  for (let f = 0; f < count; f += 1) {
    const words = f === count - 1 && lastFloorRungs ? lastFloorRungs : CLIMB[f];
    for (const word of words) typeWord(state, word);
  }
}

/** Back-date the run start so the HUD clock reads like a real climb. */
function setClock(state, minutes, seconds) {
  state.startTime = Date.now() - (minutes * 60 + seconds) * 1000;
}

/** Set `state` to the named scene and return the screen to draw. */
export function stageShot(name, state) {
  if (name === 'play') {
    startRun(state);
    // Floor 3, mid-climb: two rungs up, third half-typed, oil spent, streak warm.
    playFloors(state, 2);
    typeWord(state, 'WAND');
    typeWord(state, 'SAND');
    typeLetter(state, 'S');
    typeLetter(state, 'A');
    typeLetter(state, 'I');
    state.score = 620;
    state.chain = 2;
    state.streak = 6;
    state.bestChain = 4;
    state.bestStreak = 6;
    state.oil = 78;
    state.feedback = null;
    state.message = 'SAID is one letter from SAND — Bram nods.';
    state.messageKind = '';
    setClock(state, 4, 12);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'climax') {
    startRun(state);
    // Floor 7, the lantern room: five rungs climbed, oil nearly gone, the lamp
    // one rung from flaring. A big chain feedback hangs in the frame.
    playFloors(state, 6);
    typeWord(state, 'CHIP');
    typeWord(state, 'CHIN');
    typeWord(state, 'COIN');
    typeWord(state, 'CORN');
    typeWord(state, 'WORN');
    typeLetter(state, 'W');
    typeLetter(state, 'O');
    typeLetter(state, 'R');
    typeLetter(state, 'K');
    state.score = 1840;
    state.chain = 3;
    state.streak = 9;
    state.bestChain = 5;
    state.bestStreak = 9;
    state.oil = 12;
    state.hintsUsed = 3;
    state.wrongRungs = 2;
    state.feedback = { text: '+325  CHAIN x3', kind: 'good', at: Date.now() };
    state.message = 'One rung left. The lamp is so close Bram can smell the oil.';
    state.messageKind = 'good';
    setClock(state, 11, 37);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    startRun(state);
    // The whole climb, played for real, ending with the lamp lit at dawn.
    playFloors(state, 7);
    state.score = 3420;
    state.oil = 34;
    state.bestChain = 9;
    state.bestStreak = 18;
    state.feedback = null;
    setClock(state, 14, 26);
    return { screen: SCREEN_OVER };
  }
  // Default: the title screen, fresh run, lamp dark.
  const fresh = newRun('climb');
  Object.assign(state, fresh);
  return { screen: SCREEN_TITLE };
}
