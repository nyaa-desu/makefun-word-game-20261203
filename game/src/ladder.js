// ladder.js — the game state: floors, rungs, oil, score, streaks, hints, log.
// One job: the rules of LADDERLIGHT. Rendering lives in render.js.
import { FLOORS, DAILY_PAIRS, OIL, SCORE } from './config.js';
import { WORDS, oneLetterApart, isWord, shortestPath } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const EVENT_RUNG = 1;
export const EVENT_WRONG = 2;
export const EVENT_FLOOR = 4;
export const EVENT_OVER = 8;

/** Pick today's daily ladder from the date, seeded and stable for the day. */
export function dailyPair(date) {
  const day = Math.floor(date.getTime() / 86400000);
  const pair = DAILY_PAIRS[((day % DAILY_PAIRS.length) + DAILY_PAIRS.length) % DAILY_PAIRS.length];
  return { start: pair[0], target: pair[1] };
}

export function newRun(mode) {
  const state = {
    mode: mode || 'climb',
    screen: SCREEN_TITLE,
    floorIndex: 0,
    rungs: [],
    current: '',
    oil: OIL.start,
    score: 0,
    chain: 0,
    bestChain: 0,
    streak: 0,
    bestStreak: 0,
    hintsUsed: 0,
    wrongRungs: 0,
    correctRungs: 0,
    floorsDone: 0,
    wordsPlayed: 0,
    won: false,
    lost: false,
    message: '',
    messageKind: '',
    feedback: null,
    log: [],
    hintLetters: [],
    daily: null,
    startTime: Date.now(),
    floorStartTime: Date.now(),
  };
  return state;
}

function logLine(state, text) {
  state.log.unshift(text);
  if (state.log.length > 6) state.log.length = 6;
}

function currentFloor(state) {
  if (state.mode === 'daily') return state.daily;
  return FLOORS[state.floorIndex];
}

export function floorCount(state) {
  return state.mode === 'daily' ? 1 : FLOORS.length;
}

export function startRun(state) {
  state.screen = SCREEN_PLAY;
  state.floorIndex = 0;
  state.oil = OIL.start;
  state.score = 0;
  state.chain = 0;
  state.bestChain = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.hintsUsed = 0;
  state.wrongRungs = 0;
  state.correctRungs = 0;
  state.floorsDone = 0;
  state.wordsPlayed = 0;
  state.won = false;
  state.lost = false;
  state.log = [];
  state.startTime = Date.now();
  if (state.mode === 'daily') state.daily = dailyPair(new Date());
  startFloor(state);
  logLine(state, 'Bram lights the stair candles. "Up we go, Pip."');
}

function startFloor(state) {
  const floor = currentFloor(state);
  state.rungs = [floor.start];
  state.current = '';
  state.hintLetters = [];
  state.floorStartTime = Date.now();
  const path = shortestPath(floor.start, floor.target, WORDS);
  state.parLength = path ? path.length - 1 : 0;
  state.message = floor.name + ' — turn ' + floor.start + ' into ' + floor.target;
  state.messageKind = '';
  state.feedback = null;
}

export function targetWord(state) {
  return currentFloor(state).target;
}

export function lastRung(state) {
  return state.rungs[state.rungs.length - 1];
}

export function rungCount(state) {
  return state.rungs.length - 1;
}

/** Type a letter into the current rung (4 letters max, A-Z only). */
export function typeLetter(state, letter) {
  if (state.screen !== SCREEN_PLAY || state.won || state.lost) return;
  const clean = String(letter).toUpperCase().replace(/[^A-Z]/g, '');
  if (!clean || state.current.length >= 4) return;
  state.current += clean;
}

/** Delete the last typed letter. */
export function backspace(state) {
  if (state.screen !== SCREEN_PLAY) return;
  state.current = state.current.slice(0, -1);
}

/** Spend oil to reveal the next letter of the shortest path. */
export function useHint(state) {
  if (state.screen !== SCREEN_PLAY || state.won || state.lost) return false;
  if (state.oil <= OIL.hint) {
    state.message = 'Not enough oil for a hint — Pip looks away, ashamed.';
    state.messageKind = 'bad';
    return false;
  }
  const path = shortestPath(lastRung(state), targetWord(state), WORDS);
  if (!path || path.length < 2) return false;
  const next = path[1];
  const last = lastRung(state);
  const differs = [];
  for (let i = 0; i < 4; i += 1) if (next[i] !== last[i]) differs.push(i);
  if (differs.length === 0) return false;
  const pos = differs[0];
  state.hintLetters.push({ pos, letter: next[pos] });
  state.oil -= OIL.hint;
  state.hintsUsed += 1;
  state.message = 'Pip paws at the ' + next[pos] + ' tile. Hint: position ' + (pos + 1) + ' is ' + next[pos] + '.';
  state.messageKind = 'hint';
  logLine(state, 'Pip hinted a letter. Oil -' + OIL.hint + '.');
  return true;
}

/** Submit the typed rung. Returns an event bitmask. */
export function submitRung(state) {
  if (state.screen !== SCREEN_PLAY || state.won || state.lost) return 0;
  const word = state.current.toUpperCase();
  if (word.length !== 4) {
    state.message = 'A rung needs all 4 letters.';
    state.messageKind = 'bad';
    return 0;
  }
  if (word === lastRung(state)) {
    state.message = 'That is the rung you are standing on.';
    state.messageKind = 'bad';
    state.current = '';
    return 0;
  }
  if (!isWord(word, WORDS)) {
    return wrongRung(state, word, 'not a word Bram knows');
  }
  if (!oneLetterApart(word, lastRung(state))) {
    return wrongRung(state, word, 'change only ONE letter per rung');
  }
  return goodRung(state, word);
}

function wrongRung(state, word, why) {
  state.oil -= OIL.wrongRung;
  state.wrongRungs += 1;
  state.chain = 0;
  state.streak = 0;
  state.current = '';
  state.feedback = { text: 'NO — ' + why.toUpperCase(), kind: 'bad', at: Date.now() };
  state.message = word + ': ' + why + '. Oil -' + OIL.wrongRung + '.';
  state.messageKind = 'bad';
  logLine(state, 'Bram shakes his head. "' + word + '? ' + why + '."');
  if (state.oil <= 0) {
    state.oil = 0;
    return endRun(state, false);
  }
  return EVENT_WRONG;
}

function goodRung(state, word) {
  state.rungs.push(word);
  state.current = '';
  state.correctRungs += 1;
  state.wordsPlayed += 1;
  state.chain += 1;
  state.streak += 1;
  if (state.chain > state.bestChain) state.bestChain = state.chain;
  if (state.streak > state.bestStreak) state.bestStreak = state.streak;
  const gained = SCORE.rung + Math.min(state.chain - 1, 8) * SCORE.chainStep;
  state.score += gained;
  state.oil = Math.min(OIL.start, state.oil + OIL.correctRung);
  state.feedback = {
    text: '+' + gained + (state.chain > 1 ? '  CHAIN x' + state.chain : ''),
    kind: 'good',
    at: Date.now(),
  };
  state.message = word + ' locks in. +' + gained + ' points.';
  state.messageKind = 'good';
  logLine(state, '"' + word + '" — the stair hums. +' + gained + '.');
  if (word === targetWord(state)) return finishFloor(state);
  return EVENT_RUNG;
}

function finishFloor(state) {
  const seconds = Math.max(1, Math.round((Date.now() - state.floorStartTime) / 1000));
  const bonus = SCORE.floorBonus + Math.max(0, 90 - seconds * 2);
  state.score += bonus;
  state.floorsDone += 1;
  state.oil = Math.min(OIL.start, state.oil + OIL.floorBonus);
  state.feedback = { text: 'FLOOR LIT! +' + bonus, kind: 'good', at: Date.now() };
  logLine(state, 'Floor ' + (state.floorIndex + 1) + ' lit! +' + bonus + ' bonus.');
  if (state.mode === 'daily' || state.floorIndex + 1 >= FLOORS.length) {
    return endRun(state, true);
  }
  state.floorIndex += 1;
  startFloor(state);
  state.message = 'Floor lit! +' + bonus + '. Next: ' + currentFloor(state).name;
  state.messageKind = 'good';
  return EVENT_FLOOR;
}

function endRun(state, won) {
  state.won = won;
  state.lost = !won;
  state.screen = SCREEN_OVER;
  if (won) {
    state.score += state.oil * 5;
    logLine(state, 'The lamp flares! Dawn breaks over the bay.');
  } else {
    logLine(state, 'The oil runs dry. The lamp stays dark tonight.');
  }
  return EVENT_OVER;
}

/** Seconds left of lamp light, for the HUD clock. */
export function elapsedSeconds(state) {
  return Math.floor((Date.now() - state.startTime) / 1000);
}

export function lampLitFloors(state) {
  return state.floorsDone;
}
