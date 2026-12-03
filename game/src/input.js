// input.js — keyboard and mouse play. One job: turn presses and clicks into
// ladder.js calls. The on-screen keyboard is drawn by render.js; this file
// only decides what a click on it means.
import { typeLetter, backspace, submitRung, useHint, startRun, SCREEN_TITLE, SCREEN_OVER } from './ladder.js';

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

/** The on-screen keyboard rows, shared with the renderer. */
export function keyboardRows() {
  return KEY_ROWS;
}

/** Handle a key press. `state` is the ladder state, `key` is event.key. */
export function handleKey(state, key, onRestart) {
  if (state.screen === SCREEN_TITLE) {
    if (key === 'Enter' || key === ' ') startRun(state);
    if (key === 'd' || key === 'D') {
      state.mode = state.mode === 'daily' ? 'climb' : 'daily';
    }
    return;
  }
  if (state.screen === SCREEN_OVER) {
    if (key === 'Enter' || key === 'r' || key === 'R') onRestart();
    return;
  }
  if (key === 'Enter') submitRung(state);
  else if (key === 'Backspace') backspace(state);
  else if (key === 'h' || key === 'H') useHint(state);
  else if (/^[a-zA-Z]$/.test(key)) typeLetter(state, key);
}

/**
 * Handle a click at canvas coordinates (x, y). `zones` is the list of named
 * rectangles render.js returns each frame: { id, x, y, w, h }.
 */
export function handleClick(state, x, y, zones, onRestart) {
  for (const zone of zones) {
    if (x < zone.x || x > zone.x + zone.w || y < zone.y || y > zone.y + zone.h) continue;
    if (zone.id === 'play') startRun(state);
    else if (zone.id === 'daily') {
      state.mode = state.mode === 'daily' ? 'climb' : 'daily';
    } else if (zone.id === 'hint') {
      useHint(state);
    } else if (zone.id === 'restart') {
      onRestart();
    } else if (zone.id === 'enter') {
      submitRung(state);
    } else if (zone.id === 'back') {
      backspace(state);
    } else if (zone.id.startsWith('key:')) {
      typeLetter(state, zone.id.slice(4));
    }
    return true;
  }
  return false;
}
