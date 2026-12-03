// main.js — the boot: one canvas, one state, one loop. It wires the ladder
// state (ladder.js), the drawing (render.js), the input (input.js) and the
// screenshot staging (shots.js) together, and nothing else.
import { VIEW } from './config.js';
import { newRun, SCREEN_TITLE } from './ladder.js';
import { draw } from './render.js';
import { handleKey, handleClick } from './input.js';
import { stageShot } from './shots.js';
import { playGood, playBad, playFloor, playWin } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = Math.floor(VIEW.width * scale) + 'px';
  canvas.style.height = Math.floor(VIEW.height * scale) + 'px';
}

let state = newRun('climb');
let zones = [];
let lastScreen = SCREEN_TITLE;
let lastScore = 0;

function restart() {
  state = newRun(state.mode);
}

function announce() {
  if (!status) return;
  if (state.screen === SCREEN_TITLE) status.textContent = 'LADDERLIGHT. Press Enter to start the climb.';
  else if (state.screen === 'over') status.textContent = state.won ? 'The lamp is lit. Final score ' + state.score + '.' : 'The oil ran out. Final score ' + state.score + '.';
  else status.textContent = 'Floor ' + (state.floorIndex + 1) + '. Score ' + state.score + '. Oil ' + Math.round(state.oil) + '.';
}

function frame() {
  zones = draw(ctx, state);
  if (state.screen !== lastScreen) {
    if (state.screen === 'over' && state.won) playWin();
    lastScreen = state.screen;
    announce();
  }
  if (state.score !== lastScore) {
    lastScore = state.score;
    announce();
  }
  requestAnimationFrame(frame);
}

function onKey(event) {
  const before = state.score;
  const beforeScreen = state.screen;
  handleKey(state, event.key, restart);
  if (state.screen === 'play' && state.score > before) playGood(state.chain);
  if (state.screen === 'play' && state.feedback && state.feedback.kind === 'bad') playBad();
  if (state.screen === 'play' && beforeScreen === 'play' && state.floorIndex > 0 && state.rungs.length === 1) playFloor();
  if (['Enter', 'Backspace', ' '].includes(event.key)) event.preventDefault();
}

function onClick(event) {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (VIEW.width / rect.width);
  const y = (event.clientY - rect.top) * (VIEW.height / rect.height);
  handleClick(state, x, y, zones, restart);
}

function onResize() {
  fitCanvas();
}

// ?shot=start|play|climax|end stages a screenshot scene deterministically;
// ?seed= is accepted and ignored (the scenes are fixed by design).
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(shot, state);
  // The climax shot keeps its feedback banner fresh for the screenshot.
  if (state.feedback) state.feedback.at = Date.now();
} else {
  state.screen = SCREEN_TITLE;
}

fitCanvas();
window.addEventListener('resize', onResize);
window.addEventListener('keydown', onKey);
canvas.addEventListener('click', onClick);
requestAnimationFrame(frame);
