// render.js — every pixel of LADDERLIGHT. One job: draw the state on canvas.
// Dusk lighthouse, warm lamp glow against deep blue night, on every screen.
import { VIEW, PALETTE, FLOORS } from './config.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER, floorCount, targetWord, rungCount, lampLitFloors, elapsedSeconds } from './ladder.js';
import { keyboardRows } from './input.js';

const W = VIEW.width;
const H = VIEW.height;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align, weight) {
  ctx.fillStyle = color;
  ctx.font = (weight || '600') + ' ' + size + 'px Georgia, serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

/** The night sky + sea + stars, shared by every screen. */
function drawNight(ctx, lit) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, PALETTE.nightTop);
  sky.addColorStop(0.55, PALETTE.nightMid);
  sky.addColorStop(1, PALETTE.nightLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Stars, fixed positions so the frame is deterministic.
  ctx.fillStyle = '#dfe8ff';
  const stars = [[60, 70], [180, 40], [320, 90], [470, 50], [640, 80], [820, 45], [980, 75], [1150, 50], [1240, 120], [90, 180], [260, 150], [540, 130], [760, 160], [1080, 160], [420, 200], [900, 210], [150, 260], [700, 240], [1180, 260], [40, 320]];
  for (const [sx, sy] of stars) {
    ctx.globalAlpha = 0.55 + ((sx * 7 + sy * 13) % 40) / 100;
    ctx.fillRect(sx, sy, 3, 3);
  }
  ctx.globalAlpha = 1;
  // The moon, pale and watching.
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath();
  ctx.arc(1120, 110, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9cfb4';
  ctx.beginPath();
  ctx.arc(1110, 100, 7, 0, Math.PI * 2);
  ctx.arc(1132, 122, 5, 0, Math.PI * 2);
  ctx.fill();
  // The sea at the bottom, with a gold lamp-path when the lamp burns.
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(0, 700, W, 100);
  ctx.strokeStyle = 'rgba(142, 180, 220, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 716 + i * 18);
    for (let x = 0; x <= W; x += 64) ctx.lineTo(x, 716 + i * 18 + Math.sin((x + i * 40) / 90) * 3);
    ctx.stroke();
  }
  if (lit > 0) {
    const glow = ctx.createLinearGradient(0, 700, 0, 800);
    glow.addColorStop(0, 'rgba(255, 209, 102, ' + (0.10 + lit * 0.05) + ')');
    glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 700, W, 100);
  }
  // A small ship waiting offshore, her deck lamp lit, riding the lamp-path.
  ctx.fillStyle = '#0b1526';
  ctx.beginPath();
  ctx.moveTo(1020, 742);
  ctx.lineTo(1100, 742);
  ctx.lineTo(1090, 758);
  ctx.lineTo(1030, 758);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(1056, 712, 4, 30);
  ctx.fillStyle = PALETTE.lampGold;
  ctx.beginPath();
  ctx.arc(1058, 708, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 209, 102, 0.35)';
  ctx.beginPath();
  ctx.arc(1058, 708, 9, 0, Math.PI * 2);
  ctx.fill();
}

/** The lighthouse tower with its seven lit floors, drawn at (x, baseY). */
function drawLighthouse(ctx, x, baseY, scale, lit, lampGlow) {
  const w = 110 * scale;
  const h = 420 * scale;
  const top = baseY - h;
  // Tower body.
  const body = ctx.createLinearGradient(x, top, x + w, top);
  body.addColorStop(0, PALETTE.stoneLight);
  body.addColorStop(0.5, PALETTE.stone);
  body.addColorStop(1, PALETTE.stoneDark);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.12, top + 60 * scale);
  ctx.lineTo(x + w * 0.88, top + 60 * scale);
  ctx.lineTo(x + w, baseY);
  ctx.lineTo(x, baseY);
  ctx.closePath();
  ctx.fill();
  // Stone bands.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let i = 1; i < 7; i += 1) ctx.fillRect(x + w * 0.06, top + 60 * scale + i * 52 * scale, w * 0.88, 3);
  // Seven floor windows, lit from the bottom up.
  for (let i = 0; i < 7; i += 1) {
    const wy = baseY - 34 * scale - i * 52 * scale;
    const wx = x + w / 2 - 14 * scale;
    const isLit = i < lit;
    ctx.fillStyle = isLit ? PALETTE.lampGold : '#0e1830';
    ctx.beginPath();
    ctx.arc(wx + 14 * scale, wy, 14 * scale, 0, Math.PI * 2);
    ctx.fill();
    if (isLit) {
      ctx.fillStyle = 'rgba(255, 209, 102, 0.35)';
      ctx.beginPath();
      ctx.arc(wx + 14 * scale, wy, 22 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = PALETTE.stoneDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(wx + 14 * scale, wy, 14 * scale, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Lantern room + lamp.
  const lampY = top + 30 * scale;
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.fillRect(x - 8 * scale, top + 52 * scale, w + 16 * scale, 10 * scale);
  ctx.fillStyle = lampGlow > 0 ? PALETTE.lampGold : '#31405f';
  roundRect(ctx, x + w * 0.18, top + 6 * scale, w * 0.64, 46 * scale, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.1, top + 6 * scale);
  ctx.lineTo(x + w * 0.9, top + 6 * scale);
  ctx.lineTo(x + w * 0.72, top - 22 * scale);
  ctx.lineTo(x + w * 0.28, top - 22 * scale);
  ctx.closePath();
  ctx.fill();
  if (lampGlow > 0) {
    const glow = ctx.createRadialGradient(x + w / 2, lampY, 4, x + w / 2, lampY, 190 * lampGlow);
    glow.addColorStop(0, 'rgba(255, 243, 196, 0.9)');
    glow.addColorStop(0.35, 'rgba(255, 209, 102, 0.45)');
    glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x + w / 2, lampY, 190 * lampGlow, 0, Math.PI * 2);
    ctx.fill();
    // Light beams sweeping the bay.
    ctx.fillStyle = 'rgba(255, 243, 196, 0.16)';
    ctx.beginPath();
    ctx.moveTo(x + w / 2, lampY);
    ctx.lineTo(x + w * 3.4, lampY - 60);
    ctx.lineTo(x + w * 3.4, lampY + 40);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + w / 2, lampY);
    ctx.lineTo(x - w * 2.2, lampY - 40);
    ctx.lineTo(x - w * 2.2, lampY + 70);
    ctx.closePath();
    ctx.fill();
  }
  // Rocks at the base.
  ctx.fillStyle = '#0b1526';
  ctx.beginPath();
  ctx.moveTo(x - 30 * scale, baseY);
  ctx.lineTo(x + 10 * scale, baseY - 14 * scale);
  ctx.lineTo(x + w * 0.5, baseY - 6 * scale);
  ctx.lineTo(x + w + 26 * scale, baseY - 16 * scale);
  ctx.lineTo(x + w + 40 * scale, baseY);
  ctx.closePath();
  ctx.fill();
}

/** Old Bram the keeper and Pip the cat, small figures by the tower base. */
function drawKeeper(ctx, x, y, scale) {
  // Bram: navy coat, grey beard, brass lamp in hand.
  ctx.fillStyle = '#1e2f52';
  roundRect(ctx, x - 14 * scale, y - 52 * scale, 28 * scale, 52 * scale, 8);
  ctx.fill();
  ctx.fillStyle = '#e8dcc8';
  ctx.beginPath();
  ctx.arc(x, y - 62 * scale, 13 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c8c2b4';
  ctx.beginPath();
  ctx.arc(x, y - 52 * scale, 9 * scale, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#31405f';
  ctx.fillRect(x - 15 * scale, y - 74 * scale, 30 * scale, 6 * scale);
  ctx.fillRect(x - 8 * scale, y - 86 * scale, 16 * scale, 14 * scale);
  // His little lamp.
  ctx.fillStyle = PALETTE.lampGold;
  ctx.beginPath();
  ctx.arc(x + 24 * scale, y - 30 * scale, 7 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 209, 102, 0.3)';
  ctx.beginPath();
  ctx.arc(x + 24 * scale, y - 30 * scale, 14 * scale, 0, Math.PI * 2);
  ctx.fill();
  // Pip the cat, ginger, tail up.
  ctx.fillStyle = '#d98a4b';
  ctx.beginPath();
  ctx.ellipse(x + 52 * scale, y - 10 * scale, 16 * scale, 9 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 66 * scale, y - 18 * scale, 8 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 62 * scale, y - 24 * scale);
  ctx.lineTo(x + 60 * scale, y - 32 * scale);
  ctx.lineTo(x + 66 * scale, y - 25 * scale);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 70 * scale, y - 24 * scale);
  ctx.lineTo(x + 72 * scale, y - 32 * scale);
  ctx.lineTo(x + 74 * scale, y - 25 * scale);
  ctx.fill();
  ctx.strokeStyle = '#d98a4b';
  ctx.lineWidth = 4 * scale;
  ctx.beginPath();
  ctx.moveTo(x + 38 * scale, y - 12 * scale);
  ctx.quadraticCurveTo(x + 30 * scale, y - 30 * scale, x + 40 * scale, y - 34 * scale);
  ctx.stroke();
}

/** The title screen: the hook, the rules, the controls, the twist — all on screen. */
function drawTitle(ctx, state, zones) {
  drawNight(ctx, 2);
  drawLighthouse(ctx, 150, 700, 1.15, 2, 0.55);
  drawKeeper(ctx, 330, 700, 1);
  // Title block.
  text(ctx, 'LADDERLIGHT', 560, 120, 64, PALETTE.lampHot, 'left', '800');
  text(ctx, 'climb Bramblewick Lighthouse one letter at a time', 562, 168, 22, PALETTE.inkDim, 'left', '400');
  text(ctx, '7 floors  ·  911 words  ·  hints  ·  streaks  ·  daily puzzle', 562, 200, 17, PALETTE.lampGold, 'left', '600');
  // How-to-play panel — the rules, the controls and the twist, in the shot.
  panel(ctx, 540, 230, 700, 300);
  text(ctx, 'HOW TO PLAY — OLD BRAM NEEDS HIS LAMP LIT BEFORE DAWN', 566, 258, 17, PALETTE.lampGold, 'left', '700');
  const lines = [
    'THE TWIST: every rung of the ladder is a word. Change exactly ONE letter',
    'to climb — COLD → CORD → WORD → WORM → WARM. Each floor is a new ladder.',
    '',
    'TYPE letters, ENTER to climb a rung, BACKSPACE to fix it.',
    'H — Pip the cat hints a letter (costs 12 oil). Wrong rung costs 8 oil.',
    'Oil runs out and the lamp stays dark. Chain good rungs for bonus points.',
    '',
    'Finish all 7 floors — SHIP → PORT in the lantern room — and the lamp flares.',
    'DAILY PUZZLE: one ladder a day, same for everyone. Press D to switch.',
  ];
  lines.forEach((line, i) => {
    text(ctx, line, 566, 288 + i * 24, 16, i === 0 || i === 1 ? PALETTE.ink : PALETTE.inkDim, 'left', '400');
  });
  // Mode + buttons.
  text(ctx, state.mode === 'daily' ? 'MODE: DAILY PUZZLE — one ladder, today only' : 'MODE: THE CLIMB — 7 floors to the lantern room', 566, 556, 17, PALETTE.hint, 'left', '700');
  ctx.fillStyle = PALETTE.lampGold;
  roundRect(ctx, 540, 580, 300, 64, 12);
  ctx.fill();
  text(ctx, state.mode === 'daily' ? 'PLAY DAILY PUZZLE' : 'START THE CLIMB', 690, 613, 22, '#1c2942', 'center', '800');
  zones.push({ id: 'play', x: 540, y: 580, w: 300, h: 64 });
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 860, 580, 300, 64, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, state.mode === 'daily' ? 'SWITCH TO CLIMB [D]' : 'SWITCH TO DAILY [D]', 1010, 613, 18, PALETTE.ink, 'center', '700');
  zones.push({ id: 'daily', x: 860, y: 580, w: 300, h: 64 });
  text(ctx, 'Best chain this run counts. Oil is lamp oil — spend it wisely, keeper.', 566, 668, 15, PALETTE.inkFaint, 'left', '400');
  text(ctx, 'Bramblewick Lighthouse · keeper Old Bram · his cat Pip', 566, 692, 15, PALETTE.inkFaint, 'left', '400');
}

/** One letter tile. */
function drawTile(ctx, x, y, size, letter, kind) {
  const colors = {
    plain: [PALETTE.tile, PALETTE.ink, PALETTE.panelEdge],
    current: [PALETTE.stoneLight, PALETTE.ink, PALETTE.lampGold],
    done: [PALETTE.tileGood, PALETTE.lampHot, '#4c8a52'],
    target: [PALETTE.tileLock, PALETTE.lampGold, PALETTE.lampAmber],
    hint: [PALETTE.tileHint, PALETTE.lampHot, PALETTE.hint],
  };
  const [bg, fg, edge] = colors[kind] || colors.plain;
  ctx.fillStyle = bg;
  roundRect(ctx, x, y, size, size, 8);
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2;
  ctx.stroke();
  if (letter) text(ctx, letter, x + size / 2, y + size / 2 + 1, size * 0.52, fg, 'center', '800');
}

/** The oil gauge: a vertical lamp-oil tank with a number. */
function drawOil(ctx, x, y, w, h, oil) {
  ctx.fillStyle = PALETTE.tileLock;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  const fillH = Math.max(0, (h - 8) * (oil / 100));
  ctx.fillStyle = oil > 30 ? PALETTE.lampGold : PALETTE.bad;
  roundRect(ctx, x + 4, y + h - 4 - fillH, w - 8, fillH, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  text(ctx, String(Math.round(oil)), x + w / 2, y + h + 18, 20, oil > 30 ? PALETTE.lampGold : PALETTE.bad, 'center', '800');
}

/** The play screen: ladder in the middle, lighthouse left, HUD + log right. */
function drawPlay(ctx, state, zones) {
  const lit = lampLitFloors(state);
  drawNight(ctx, lit);
  // Top bar.
  ctx.fillStyle = 'rgba(10, 20, 42, 0.85)';
  ctx.fillRect(0, 0, W, 56);
  text(ctx, 'LADDERLIGHT', 24, 29, 24, PALETTE.lampHot, 'left', '800');
  const floor = state.mode === 'daily' ? state.daily : FLOORS[state.floorIndex];
  text(ctx, floor.name + '  ·  FLOOR ' + (state.floorIndex + 1) + '/' + floorCount(state), 640, 29, 18, PALETTE.ink, 'center', '600');
  text(ctx, 'SCORE ' + state.score, 1256, 29, 20, PALETTE.lampGold, 'right', '800');
  // Left: the tower, lit floors glowing as you climb.
  drawLighthouse(ctx, 60, 690, 0.85, lit, lit / 7 + 0.25);
  drawKeeper(ctx, 200, 690, 0.8);
  text(ctx, 'BRAMBLEWICK LIGHTHOUSE', 24, 716, 14, PALETTE.inkFaint, 'left', '700');
  text(ctx, 'keeper Old Bram · cat Pip', 24, 736, 13, PALETTE.inkFaint, 'left', '400');
  // The seven floors, named, with their ladders — done floors gold, the
  // current floor lit, the rest dim. Fills the left-middle of the frame.
  text(ctx, 'THE SEVEN FLOORS', 276, 92, 14, PALETTE.lampGold, 'left', '800');
  const floorList = state.mode === 'daily' ? [state.daily] : FLOORS;
  floorList.forEach((floor, i) => {
    const y = 118 + i * 34;
    const done = state.mode === 'daily' ? state.won : i < state.floorIndex || (state.won && i === state.floorIndex);
    const current = state.mode === 'daily' ? true : i === state.floorIndex && !state.won;
    const mark = done ? '✓ ' : current ? '▶ ' : '· ';
    const color = done ? PALETTE.lampGold : current ? PALETTE.ink : PALETTE.inkFaint;
    text(ctx, (i + 1) + '  ' + mark + floor.start + ' → ' + floor.target, 276, y, 15, color, 'left', done || current ? '700' : '400');
    if (current) text(ctx, floor.name, 276, y + 15, 11, PALETTE.inkDim, 'left', '400');
  });
  // Centre: the ladder. Target at top, start at bottom, rungs climb up.
  const cx = 640;
  const tile = 58;
  const gap = 10;
  const ladderW = 4 * tile + 3 * gap;
  const ladderX = cx - ladderW / 2;
  const rowH = tile + 14;
  const topY = 92;
  // Target word at the top.
  text(ctx, 'TARGET', cx, topY - 12, 13, PALETTE.inkDim, 'center', '700');
  targetWord(state).split('').forEach((ch, i) => {
    drawTile(ctx, ladderX + i * (tile + gap), topY, tile, ch, 'target');
  });
  // The ladder window: the start rung, then the last three rungs, newest just
  // under the target. A gap marker counts the rungs hidden between them.
  const shown = [];
  shown.push({ word: state.rungs[0], label: 'START' });
  const hidden = state.rungs.length - 4;
  if (hidden > 0) shown.push({ gap: hidden });
  for (let r = Math.max(1, state.rungs.length - 3); r < state.rungs.length; r += 1) {
    shown.push({ word: state.rungs[r], label: 'RUNG ' + r });
  }
  shown.forEach((entry, idx) => {
    const y = topY + rowH * (idx + 1);
    if (entry.gap) {
      text(ctx, '⋮  ' + entry.gap + ' more rung' + (entry.gap > 1 ? 's' : '') + ' below  ⋮', cx, y + tile / 2, 14, PALETTE.inkFaint, 'center', '600');
      return;
    }
    entry.word.split('').forEach((ch, i) => {
      drawTile(ctx, ladderX + i * (tile + gap), y, tile, ch, idx === 0 ? 'plain' : 'done');
    });
    text(ctx, entry.label, ladderX - 14, y + tile / 2, 13, PALETTE.inkFaint, 'right', '700');
  });
  // Current typed rung, at the bottom of the stack.
  const curY = topY + rowH * (shown.length + 1);
  for (let i = 0; i < 4; i += 1) {
    let letter = state.current[i] || '';
    let kind = 'current';
    const hint = state.hintLetters.find((h) => h.pos === i);
    if (hint && !letter) {
      letter = hint.letter;
      kind = 'hint';
    }
    drawTile(ctx, ladderX + i * (tile + gap), curY, tile, letter, kind);
  }
  text(ctx, 'YOUR RUNG', ladderX - 14, curY + tile / 2, 13, PALETTE.lampGold, 'right', '700');
  // Feedback banner under the ladder.
  const fbY = curY + tile + 26;
  if (state.feedback && Date.now() - state.feedback.at < 2600) {
    text(ctx, state.feedback.text, cx, fbY, 26, state.feedback.kind === 'good' ? PALETTE.good : PALETTE.bad, 'center', '800');
  } else if (state.message) {
    text(ctx, state.message, cx, fbY, 16, state.messageKind === 'bad' ? PALETTE.bad : state.messageKind === 'hint' ? PALETTE.hint : PALETTE.inkDim, 'center', '600');
  }
  // On-screen keyboard.
  const kbY = 640;
  const keyW = 44;
  const keyH = 46;
  const keyGap = 6;
  keyboardRows().forEach((row, ri) => {
    const rowW = row.length * (keyW + keyGap) - keyGap;
    let kx = cx - rowW / 2;
    const ky = kbY + ri * (keyH + keyGap);
    row.split('').forEach((ch) => {
      ctx.fillStyle = PALETTE.tile;
      roundRect(ctx, kx, ky, keyW, keyH, 8);
      ctx.fill();
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.lineWidth = 1;
      ctx.stroke();
      text(ctx, ch, kx + keyW / 2, ky + keyH / 2, 18, PALETTE.ink, 'center', '700');
      zones.push({ id: 'key:' + ch, x: kx, y: ky, w: keyW, h: keyH });
      kx += keyW + keyGap;
    });
  });
  // Enter / backspace / hint row under the keyboard.
  const btnY = kbY + 3 * (keyH + keyGap) + 8;
  const btns = [
    { id: 'enter', label: 'CLIMB ⏎', w: 150 },
    { id: 'back', label: '⌫ DELETE', w: 150 },
    { id: 'hint', label: 'HINT — Pip (−12 oil)', w: 220 },
  ];
  let bx = cx - (150 + 150 + 220 + 20) / 2;
  for (const btn of btns) {
    const isHint = btn.id === 'hint';
    ctx.fillStyle = isHint ? PALETTE.tileHint : PALETTE.lampGold;
    roundRect(ctx, bx, btnY, btn.w, 44, 10);
    ctx.fill();
    text(ctx, btn.label, bx + btn.w / 2, btnY + 23, 16, isHint ? PALETTE.lampHot : '#1c2942', 'center', '800');
    zones.push({ id: btn.id, x: bx, y: btnY, w: btn.w, h: 44 });
    bx += btn.w + 10;
  }
  // Right panel: counts, oil, log.
  panel(ctx, 950, 76, 306, 584);
  text(ctx, 'KEEPER’S LEDGER', 972, 100, 16, PALETTE.lampGold, 'left', '800');
  const stats = [
    ['SCORE', String(state.score)],
    ['CHAIN', 'x' + state.chain + '  (best x' + state.bestChain + ')'],
    ['STREAK', state.streak + '  (best ' + state.bestStreak + ')'],
    ['FLOOR', (state.floorIndex + 1) + '/' + floorCount(state)],
    ['RUNGS', rungCount(state) + ' climbed'],
    ['SHORTEST', state.parLength + ' rungs'],
    ['WORDS', state.wordsPlayed + ' played'],
    ['HINTS', String(state.hintsUsed)],
    ['WRONG', String(state.wrongRungs)],
  ];
  stats.forEach(([label, value], i) => {
    const y = 126 + i * 24;
    text(ctx, label, 972, y, 15, PALETTE.inkDim, 'left', '700');
    text(ctx, value, 1232, y, 15, PALETTE.ink, 'right', '700');
  });
  drawOil(ctx, 972, 344, 40, 88, state.oil);
  text(ctx, 'OIL keeps the lamp alive.', 1024, 352, 14, PALETTE.inkDim, 'left', '400');
  text(ctx, 'Wrong rung −8 · hint −12', 1024, 374, 14, PALETTE.inkDim, 'left', '400');
  text(ctx, 'Good rung +2 · floor +10', 1024, 396, 14, PALETTE.inkDim, 'left', '400');
  text(ctx, 'TIME ' + Math.floor(elapsedSeconds(state) / 60) + ':' + String(elapsedSeconds(state) % 60).padStart(2, '0'), 1024, 424, 14, PALETTE.inkDim, 'left', '700');
  // Bram's log.
  text(ctx, 'BRAM’S LOG', 972, 470, 15, PALETTE.lampGold, 'left', '800');
  state.log.forEach((line, i) => {
    const shown = line.length > 40 ? line.slice(0, 39) + '…' : line;
    text(ctx, shown, 972, 494 + i * 20, 13, i === 0 ? PALETTE.ink : PALETTE.inkDim, 'left', '400');
  });
  text(ctx, 'TYPE · ENTER climbs · H hints · mouse works too', 972, 640, 12, PALETTE.inkFaint, 'left', '400');
}

/** The end screen: lamp lit at dawn, or dark with the oil gone — with a breakdown. */
function drawOver(ctx, state, zones) {
  const won = state.won;
  drawNight(ctx, won ? 7 : 0);
  if (won) {
    // Dawn breaks: warm wash over the top of the frame.
    const dawn = ctx.createLinearGradient(0, 0, 0, 420);
    dawn.addColorStop(0, 'rgba(255, 183, 94, 0.35)');
    dawn.addColorStop(1, 'rgba(255, 183, 94, 0)');
    ctx.fillStyle = dawn;
    ctx.fillRect(0, 0, W, 420);
  }
  drawLighthouse(ctx, 150, 700, 1.15, won ? 7 : lampLitFloors(state), won ? 1 : 0.15);
  drawKeeper(ctx, 330, 700, 1);
  text(ctx, won ? 'THE LAMP IS LIT!' : 'THE OIL RAN OUT', 560, 120, 56, won ? PALETTE.lampHot : PALETTE.bad, 'left', '800');
  text(ctx, won
    ? 'Dawn breaks over the bay. The ship finds the harbour. Bram weeps a little.'
    : 'The lamp stays dark tonight. Bram pats Pip. "We climb again tomorrow, keeper."',
  562, 168, 19, PALETTE.inkDim, 'left', '400');
  panel(ctx, 540, 200, 700, 330);
  text(ctx, won ? 'THE CLIMB — COMPLETE' : 'THE CLIMB — CUT SHORT', 566, 228, 17, PALETTE.lampGold, 'left', '800');
  const rows = [
    ['FINAL SCORE', String(state.score)],
    ['FLOORS LIT', state.floorsDone + ' / ' + floorCount(state)],
    ['WORDS PLAYED', String(state.wordsPlayed)],
    ['BEST CHAIN', 'x' + state.bestChain],
    ['BEST STREAK', String(state.bestStreak)],
    ['HINTS USED', String(state.hintsUsed)],
    ['WRONG RUNGS', String(state.wrongRungs)],
    ['OIL LEFT', String(Math.round(state.oil))],
    ['TIME', Math.floor(elapsedSeconds(state) / 60) + 'm ' + (elapsedSeconds(state) % 60) + 's'],
  ];
  rows.forEach(([label, value], i) => {
    const y = 258 + i * 30;
    text(ctx, label, 566, y, 16, PALETTE.inkDim, 'left', '700');
    text(ctx, value, 1214, y, 16, PALETTE.ink, 'right', '700');
  });
  ctx.fillStyle = PALETTE.lampGold;
  roundRect(ctx, 540, 556, 300, 64, 12);
  ctx.fill();
  text(ctx, 'CLIMB AGAIN [R]', 690, 589, 22, '#1c2942', 'center', '800');
  zones.push({ id: 'restart', x: 540, y: 556, w: 300, h: 64 });
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 860, 556, 300, 64, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, state.mode === 'daily' ? 'DAILY PUZZLE DONE' : 'DAILY PUZZLE [D]', 1010, 589, 18, PALETTE.ink, 'center', '700');
  zones.push({ id: 'daily', x: 860, y: 556, w: 300, h: 64 });
  text(ctx, 'LADDERLIGHT — 7 floors, 911 words, hints, streaks, daily puzzle', 566, 652, 15, PALETTE.inkFaint, 'left', '400');
}

/** Draw the whole frame for `state`; returns the clickable zones for input.js. */
export function draw(ctx, state) {
  ctx.clearRect(0, 0, W, H);
  const zones = [];
  if (state.screen === SCREEN_TITLE) drawTitle(ctx, state, zones);
  else if (state.screen === SCREEN_PLAY) drawPlay(ctx, state, zones);
  else drawOver(ctx, state, zones);
  return zones;
}
