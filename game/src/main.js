// The Living Museum — a spot-the-difference game of fourteen living dioramas.
// You are the night curator: each exhibit hangs in two brass frames, and the
// right-hand frame has quietly changed. Find every change before the gallery
// lights dim. Campaign, Zen, Daily and Endless modes; combo streaks, a loupe,
// hints, achievements and a local save. No network, no assets: all procedural.
import { PW, PH, paintBackdrop, paintObject, rng } from './art.js';
import { SCENES, TOTAL_DIFFS, mutatedScene } from './scenes.js';

const W = 1280, H = 720;
const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const statusEl = document.getElementById('status');
canvas.width = W; canvas.height = H;

const PIC = [{ x: 26, y: 96, w: 600, h: 500 }, { x: 654, y: 96, w: 600, h: 500 }];
const SAVE_KEY = 'living-museum-save-v1';
let save = { stars: {}, unlocked: 1, best: 0, muted: false, daily: '', badges: [] };
try { save = { ...save, ...JSON.parse(localStorage.getItem(SAVE_KEY) || '{}') }; } catch (e) { /* fresh save */ }
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };

const BADGES = [
  ['first', 'First Find', 'spot your first change'],
  ['streak5', 'Sharp Eye', 'a combo streak of 5'],
  ['perfect', 'Perfect Exhibit', 'finish with no mistakes'],
  ['daily', 'Daily Curator', 'complete a Daily exhibit'],
  ['endless5', 'Night Shift', 'clear 5 Endless exhibits'],
  ['allstars', 'Grand Curator', 'earn a star on every exhibit'],
];

let screen = 'title';           // title | map | play
let mode = 'campaign';          // campaign | zen | daily | endless
let level = 0, scene = null, rightObjs = [], targets = [];
let found = new Set(), score = 0, combo = 0, bestCombo = 0, mistakes = 0, hints = 3, hintsUsed = 0;
let timeLeft = 0, timeTotal = 0, paused = false, over = null; // over: 'win' | 'lose'
let message = '', messageT = 0, shake = 0, hintPulse = null, wrongMarks = [], rings = [], sparks = [];
let leftPic = null, rightPic = null, endlessCleared = 0, endlessScore = 0;
let mouse = { x: -99, y: -99 }, loupeOn = false, cursor = { x: 300, y: 250, side: 0, show: false };
let buttons = [], toast = '', toastT = 0, shotMode = 0, lastTickSec = -1, helpOpen = false;
const announce = (t) => { statusEl.textContent = t; };

// ---------- sound (procedural WebAudio) ----------
let AC = null;
function tone(freq, dur = 0.16, type = 'sine', vol = 0.16, when = 0) {
  if (save.muted) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime + when, o = AC.createOscillator(), gn = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(gn).connect(AC.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch (e) { /* no audio */ }
}
const sfx = {
  click: () => tone(620, 0.07, 'triangle', 0.08),
  find: (c) => { const base = 523 * Math.pow(1.122, Math.min(c, 8)); tone(base, 0.18, 'sine', 0.18); tone(base * 1.5, 0.24, 'sine', 0.14, 0.07); },
  wrong: () => tone(150, 0.22, 'sawtooth', 0.1),
  hint: () => { tone(880, 0.14, 'sine', 0.12); tone(1174, 0.2, 'sine', 0.1, 0.1); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.16, i * 0.13)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.34, 'triangle', 0.14, i * 0.16)),
  tick: () => tone(990, 0.05, 'square', 0.05),
  badge: () => { tone(784, 0.16, 'triangle', 0.14); tone(1046, 0.26, 'triangle', 0.14, 0.11); },
};
function award(id) {
  if (save.badges.includes(id)) return;
  save.badges.push(id); persist();
  const b = BADGES.find((x) => x[0] === id);
  toast = `Badge earned: ${b[1]} — ${b[2]}`; toastT = 3.6; sfx.badge(); announce(toast);
}

// ---------- level setup ----------
function renderPic(objs) {
  const c = document.createElement('canvas'); c.width = PW; c.height = PH;
  const x = c.getContext('2d');
  paintBackdrop(x, scene);
  const sorted = [...objs].sort((a, b) => a.y - b.y);
  for (const o of sorted) paintObject(x, o);
  return c;
}
function startLevel(idx, m) {
  level = idx; mode = m; scene = SCENES[idx];
  const mut = mutatedScene(scene);
  rightObjs = mut.objs; targets = mut.targets;
  found = new Set(); combo = 0; bestCombo = 0; mistakes = 0; hints = 3; hintsUsed = 0;
  if (m !== 'endless') score = 0;
  timeTotal = m === 'zen' ? 0 : Math.max(85, 155 - idx * 5);
  timeLeft = timeTotal; paused = false; over = null; helpOpen = false;
  wrongMarks = []; rings = []; sparks = []; hintPulse = null; lastTickSec = -1;
  cursor = { x: 300, y: 250, side: 0, show: false };
  leftPic = renderPic(scene.objs); rightPic = renderPic(rightObjs);
  message = `${scene.name} — find ${targets.length} changes in the right-hand frame.`;
  messageT = 4; screen = 'play';
  announce(`${scene.name}. ${targets.length} differences to find.`);
}
function dailyIndex() {
  const d = new Date();
  const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  let h = 0; for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return { idx: h % SCENES.length, key };
}
const mult = () => (combo >= 6 ? 5 : combo >= 4 ? 3 : combo >= 2 ? 2 : 1);
const tolerance = () => Math.max(30, 48 - level * 1.4);

function finish(win) {
  over = win ? 'win' : 'lose';
  if (win) {
    const timeBonus = mode === 'zen' ? 0 : Math.round(timeLeft) * 5;
    const perfect = mistakes === 0;
    score += timeBonus + (perfect ? 500 : 0);
    if (mode === 'endless') { endlessCleared++; endlessScore = score; if (endlessCleared >= 5) award('endless5'); }
    if (mode === 'campaign') {
      const stars = perfect && hintsUsed <= 1 ? 3 : mistakes <= 2 ? 2 : 1;
      save.stars[level] = Math.max(save.stars[level] || 0, stars);
      save.unlocked = Math.max(save.unlocked, Math.min(SCENES.length, level + 2));
      if (Object.keys(save.stars).length >= SCENES.length) award('allstars');
    }
    if (mode === 'daily') { save.daily = dailyIndex().key; award('daily'); }
    if (perfect) award('perfect');
    save.best = Math.max(save.best, score); persist();
    for (let i = 0; i < 90; i++) sparks.push({ x: 140 + Math.random() * 1000, y: 60 + Math.random() * 180, vx: (Math.random() - 0.5) * 130, vy: 40 + Math.random() * 150, c: ['#ffd34d', '#ff6b9d', '#2ee6c8', '#7db8e8'][i % 4], life: 2.4 });
    sfx.win(); announce(`Exhibit restored. Score ${score}.`);
  } else { sfx.lose(); announce('The lights dimmed. Some changes remain unfound.'); }
}

function tryFind(px, py) {
  if (over || paused || helpOpen) return;
  let best = -1, bestD = 1e9;
  targets.forEach((t, i) => {
    if (found.has(i)) return;
    const d = Math.hypot(px - t.x, py - t.y);
    if (d < Math.max(tolerance(), t.r * 0.8) && d < bestD) { bestD = d; best = i; }
  });
  if (best >= 0) {
    found.add(best); combo++; bestCombo = Math.max(bestCombo, combo);
    const pts = 100 * mult(); score += pts;
    rings.push({ x: targets[best].x, y: targets[best].y, t: 0 });
    for (let i = 0; i < 14; i++) sparks.push({ x: targets[best].x + PIC[1].x, y: targets[best].y + PIC[1].y, vx: (Math.random() - 0.5) * 190, vy: (Math.random() - 0.8) * 190, c: '#ffd34d', life: 0.8 });
    message = `Found: ${targets[best].label}. +${pts}${mult() > 1 ? ` (combo x${mult()})` : ''} — ${targets.length - found.size} remain.`;
    messageT = 3.4; sfx.find(combo); award('first'); if (combo >= 5) award('streak5');
    announce(message);
    if (found.size === targets.length) finish(true);
  } else {
    mistakes++; combo = 0; shake = 0.32; score = Math.max(0, score - 50);
    if (mode !== 'zen') timeLeft = Math.max(0, timeLeft - 5);
    wrongMarks.push({ x: px, y: py, t: 0 });
    message = mode === 'zen' ? 'Nothing changed there. -50.' : 'Nothing changed there. -5 seconds, combo lost.';
    messageT = 2.6; sfx.wrong(); announce(message);
    if (mode !== 'zen' && timeLeft <= 0) finish(false);
  }
}
function useHint() {
  if (over || paused || hints <= 0) return;
  const left = targets.map((t, i) => i).filter((i) => !found.has(i));
  if (!left.length) return;
  hints--; hintsUsed++; score = Math.max(0, score - 150); combo = 0;
  hintPulse = { i: left[Math.floor(Math.random() * left.length)], t: 0 };
  message = 'The curator\'s lamp glows near a change. -150.'; messageT = 2.6; sfx.hint();
}

// ---------- drawing helpers ----------
function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function text(t, x, y, size, c = '#f4ead2', align = 'center', weight = 'bold', font = 'Georgia, serif') {
  g.fillStyle = c; g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(t, x, y);
}
function button(id, x, y, w, h, label, opts = {}) {
  const hover = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  g.fillStyle = opts.fill || (hover ? '#8a6a34' : '#5e4a26');
  rr(x, y, w, h, 10); g.fill();
  g.strokeStyle = opts.stroke || '#d8b86b'; g.lineWidth = 2; g.stroke();
  text(label, x + w / 2, y + h / 2 + 1, opts.size || 19, opts.color || '#fff6e0');
  buttons.push({ id, x, y, w, h });
}
function backdrop() {
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#241a3e'); grad.addColorStop(0.55, '#37265a'); grad.addColorStop(1, '#1c1430');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  const R = rng(777);
  for (let i = 0; i < 130; i++) { g.fillStyle = `rgba(255,240,200,${0.12 + R() * 0.5})`; g.beginPath(); g.arc(R() * W, R() * H * 0.7, 0.8 + R() * 1.6, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(216,184,107,0.16)'; g.fillRect(0, H - 54, W, 3);
  for (let x = 40; x < W; x += 120) { g.fillStyle = 'rgba(216,184,107,0.10)'; g.fillRect(x, H - 51, 64, 51); }
}
function plaque(x, y, w, title, sub) {
  g.fillStyle = '#2c2148'; rr(x, y, w, 58, 10); g.fill();
  g.strokeStyle = '#d8b86b'; g.lineWidth = 2; g.stroke();
  text(title, x + w / 2, y + 20, 24, '#ffd98a');
  text(sub, x + w / 2, y + 43, 14.5, '#cdbfe8', 'center', 'normal');
}

function drawTitle() {
  backdrop();
  text('THE LIVING MUSEUM', W / 2, 92, 64, '#ffd98a');
  text('Fourteen dioramas come alive after closing time — and the right-hand frame keeps changing.', W / 2, 142, 20, '#e6dcf7', 'center', 'normal');
  text(`Spot all ${TOTAL_DIFFS} designed changes across the gallery. Combo streaks multiply your score; the loupe (L) magnifies.`, W / 2, 172, 17, '#b8a8d8', 'center', 'normal');
  // three miniature frames as a teaser
  [1, 6, 11].forEach((idx, k) => {
    const sc = SCENES[idx], x = 190 + k * 320, y = 206, w = 280, h = 234;
    g.fillStyle = '#8a6a34'; rr(x - 8, y - 8, w + 16, h + 16, 8); g.fill();
    const saveScene = scene; scene = sc;
    const pic = renderPic(sc.objs); scene = saveScene;
    g.drawImage(pic, x, y, w, h);
    text(sc.name, x + w / 2, y + h + 30, 19, '#ffd98a');
  });
  const totalStars = Object.values(save.stars).reduce((a, b) => a + b, 0);
  button('campaign', 250, 516, 220, 56, 'Campaign');
  button('zen', 490, 516, 150, 56, 'Zen');
  button('daily', 660, 516, 150, 56, save.daily === dailyIndex().key ? 'Daily ✓' : 'Daily');
  button('endless', 830, 516, 200, 56, 'Endless');
  text(`Stars ${totalStars} / ${SCENES.length * 3}   ·   Best score ${save.best}   ·   Badges ${save.badges.length} / ${BADGES.length}   ·   M ${save.muted ? 'unmute' : 'mute'}`, W / 2, 612, 17, '#cdbfe8', 'center', 'normal');
  text('Click either picture where it changed. Keyboard: arrows move the loupe cursor, Enter marks, H hint, P pause.', W / 2, 648, 16, '#9a8ab8', 'center', 'normal');
}

function drawMap() {
  backdrop();
  text('GALLERY MAP', W / 2, 56, 42, '#ffd98a');
  text('Choose an exhibit. Stars are kept; new wings unlock as you restore each diorama.', W / 2, 96, 17, '#cdbfe8', 'center', 'normal');
  SCENES.forEach((sc, i) => {
    const col = i % 7, row = Math.floor(i / 7);
    const x = 44 + col * 172, y = 128 + row * 218, w = 156, h = 128;
    const locked = i >= save.unlocked && !shotMode;
    g.fillStyle = locked ? '#4a4066' : '#8a6a34'; rr(x - 5, y - 5, w + 10, h + 10, 8); g.fill();
    const saveScene = scene; scene = sc;
    const pic = renderPic(sc.objs); scene = saveScene;
    g.save(); if (locked) g.globalAlpha = 0.35;
    g.drawImage(pic, x, y, w, h); g.restore();
    if (locked) text('LOCKED', x + w / 2, y + h / 2, 20, '#e6dcf7');
    text(`${i + 1}. ${sc.name}`, x + w / 2, y + h + 24, 16.5, locked ? '#8a7ca8' : '#ffd98a');
    const st = save.stars[i] || 0;
    text('★'.repeat(st) + '☆'.repeat(3 - st) + `  ·  ${sc.diffs.length} changes`, x + w / 2, y + h + 48, 15, '#cdbfe8', 'center', 'normal');
    if (!locked) buttons.push({ id: 'level:' + i, x: x - 5, y: y - 5, w: w + 10, h: h + 62 });
  });
  // badges row
  BADGES.forEach((b, i) => {
    const x = 90 + i * 188, y = 596, has = save.badges.includes(b[0]);
    g.fillStyle = has ? '#5e4a26' : 'rgba(60,50,90,0.7)'; rr(x, y, 172, 52, 10); g.fill();
    g.strokeStyle = has ? '#ffd34d' : '#5a4a7a'; g.lineWidth = 2; g.stroke();
    text((has ? '★ ' : '☆ ') + b[1], x + 86, y + 18, 15.5, has ? '#ffd98a' : '#8a7ca8');
    text(b[2], x + 86, y + 38, 12, '#b8a8d8', 'center', 'normal');
  });
  button('title', 44, 664, 150, 42, '← Title', { size: 17 });
  text(`Best score ${save.best}`, W - 44, 685, 17, '#cdbfe8', 'right', 'normal');
}

function drawPlay(dt) {
  backdrop();
  const shX = shake > 0 ? (Math.random() - 0.5) * 10 * shake * 3 : 0;
  const shY = shake > 0 ? (Math.random() - 0.5) * 8 * shake * 3 : 0;
  // HUD
  plaque(26, 14, 430, `${level + 1}. ${scene.name}`, scene.sub);
  const remain = targets.length - found.size;
  g.fillStyle = '#7a2e4e'; rr(472, 14, 336, 58, 12); g.fill();
  g.strokeStyle = '#ffd34d'; g.lineWidth = 2.5; g.stroke();
  text(`${found.size} of ${targets.length} found · ${remain} remain`, 640, 43, 27, '#ffffff');
  text(`Score ${score}`, 842, 30, 21, '#ffd98a', 'left');
  // combo meter
  text(combo > 0 ? `Combo x${mult()}  streak ${combo}` : 'Combo x1', 842, 58, 16, combo >= 2 ? '#2ee6c8' : '#9a8ab8', 'left', 'normal');
  for (let i = 0; i < 6; i++) { g.fillStyle = i < Math.min(combo, 6) ? '#2ee6c8' : 'rgba(160,150,190,0.35)'; rr(986 + i * 17, 50, 13, 13, 3); g.fill(); }
  button('hint', 1096, 12, 74, 34, `Hint ${hints}`, { size: 16 });
  button('loupe', 1178, 12, 76, 34, loupeOn ? 'Loupe ✓' : 'Loupe', { size: 16 });
  button('pause', 1096, 50, 74, 30, 'Pause', { size: 15 });
  button('mute', 1178, 50, 76, 30, save.muted ? 'Muted' : 'Sound', { size: 15 });
  // timer bar
  if (mode !== 'zen') {
    const frac = Math.max(0, timeLeft / timeTotal);
    g.fillStyle = 'rgba(30,22,54,0.85)'; rr(26, 74, 1228, 9, 5); g.fill();
    g.fillStyle = timeLeft < 15 ? (Math.floor(performance.now() / 300) % 2 ? '#e8452c' : '#ff8c42') : '#2ee6c8';
    if (frac > 0) { rr(26, 74, 1228 * frac, 9, 5); g.fill(); }
    text(`${Math.ceil(timeLeft)}s`, 640, 78.5, 11.5, '#14102a');
  } else text('Zen — no clock, just looking', 640, 78.5, 13, '#9a8ab8', 'center', 'normal');

  // pictures in brass frames
  [leftPic, rightPic].forEach((pic, side) => {
    const p = PIC[side];
    g.save(); g.translate(shX, shY);
    g.fillStyle = '#8a6a34'; rr(p.x - 9, p.y - 9, p.w + 18, p.h + 18, 10); g.fill();
    g.fillStyle = '#d8b86b'; rr(p.x - 4, p.y - 4, p.w + 8, p.h + 8, 7); g.fill();
    g.drawImage(pic, p.x, p.y, p.w, p.h);
    text(side === 0 ? 'ORIGINAL' : 'CHANGED', p.x + 62, p.y + 20, 15, 'rgba(255,246,224,0.92)');
    g.restore();
  });
  // found markers on BOTH pictures
  for (const i of found) {
    const t = targets[i];
    for (const p of PIC) {
      g.strokeStyle = '#ffd34d'; g.lineWidth = 4.5;
      g.beginPath(); g.arc(p.x + t.x, p.y + t.y, 30, 0, 7); g.stroke();
      g.strokeStyle = 'rgba(122,46,78,0.9)'; g.lineWidth = 2;
      g.beginPath(); g.arc(p.x + t.x, p.y + t.y, 35, 0, 7); g.stroke();
      g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(p.x + t.x + 24, p.y + t.y - 24, 11, 0, 7); g.fill();
      text('✓', p.x + t.x + 24, p.y + t.y - 23, 15, '#5e4a26');
    }
  }
  // expanding rings + hint pulse + wrong marks
  for (const r of rings) for (const p of PIC) {
    g.strokeStyle = `rgba(255,211,77,${1 - r.t})`; g.lineWidth = 5;
    g.beginPath(); g.arc(p.x + r.x, p.y + r.y, 30 + r.t * 46, 0, 7); g.stroke();
  }
  if (hintPulse) {
    const t = targets[hintPulse.i], pulse = 34 + Math.sin(hintPulse.t * 9) * 9;
    for (const p of PIC) {
      g.strokeStyle = 'rgba(46,230,200,0.95)'; g.lineWidth = 4; g.setLineDash([9, 7]);
      g.beginPath(); g.arc(p.x + t.x, p.y + t.y, pulse, 0, 7); g.stroke(); g.setLineDash([]);
    }
  }
  for (const m of wrongMarks) for (const p of PIC) {
    g.strokeStyle = `rgba(232,69,44,${Math.max(0, 1 - m.t / 0.9)})`; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(p.x + m.x - 15, p.y + m.y - 15); g.lineTo(p.x + m.x + 15, p.y + m.y + 15);
    g.moveTo(p.x + m.x + 15, p.y + m.y - 15); g.lineTo(p.x + m.x - 15, p.y + m.y + 15);
    g.stroke();
  }
  // keyboard loupe cursor
  if (cursor.show && !over) {
    const p = PIC[cursor.side];
    g.strokeStyle = '#2ee6c8'; g.lineWidth = 3;
    g.beginPath(); g.arc(p.x + cursor.x, p.y + cursor.y, 26, 0, 7); g.stroke();
    g.beginPath();
    g.moveTo(p.x + cursor.x - 36, p.y + cursor.y); g.lineTo(p.x + cursor.x - 14, p.y + cursor.y);
    g.moveTo(p.x + cursor.x + 14, p.y + cursor.y); g.lineTo(p.x + cursor.x + 36, p.y + cursor.y);
    g.moveTo(p.x + cursor.x, p.y + cursor.y - 36); g.lineTo(p.x + cursor.x, p.y + cursor.y - 14);
    g.moveTo(p.x + cursor.x, p.y + cursor.y + 14); g.lineTo(p.x + cursor.x, p.y + cursor.y + 36);
    g.stroke();
  }
  // magnifier loupe following the mouse
  if (loupeOn && !over) {
    for (let side = 0; side < 2; side++) {
      const p = PIC[side];
      if (mouse.x >= p.x && mouse.x <= p.x + p.w && mouse.y >= p.y && mouse.y <= p.y + p.h) {
        const lx = mouse.x - p.x, ly = mouse.y - p.y, R = 92, zoom = 2.1;
        g.save();
        g.beginPath(); g.arc(mouse.x, mouse.y, R, 0, 7); g.clip();
        g.drawImage(side === 0 ? leftPic : rightPic, lx - R / zoom, ly - R / zoom, 2 * R / zoom, 2 * R / zoom, mouse.x - R, mouse.y - R, 2 * R, 2 * R);
        g.restore();
        g.strokeStyle = '#d8b86b'; g.lineWidth = 6;
        g.beginPath(); g.arc(mouse.x, mouse.y, R, 0, 7); g.stroke();
        g.strokeStyle = '#8a6a34'; g.lineWidth = 11; g.lineCap = 'round';
        g.beginPath(); g.moveTo(mouse.x + R * 0.72, mouse.y + R * 0.72); g.lineTo(mouse.x + R * 1.25, mouse.y + R * 1.25); g.stroke();
      }
    }
  }
  // bottom strip: progress dots + message + controls
  targets.forEach((t, i) => {
    g.fillStyle = found.has(i) ? '#ffd34d' : 'rgba(180,165,215,0.4)';
    g.beginPath(); g.arc(46 + i * 26, 632, 9, 0, 7); g.fill();
    if (found.has(i)) text('✓', 46 + i * 26, 633, 12, '#5e4a26');
  });
  text(mode === 'endless' ? `Endless · cleared ${endlessCleared}` : mode === 'daily' ? 'Daily exhibit' : mode === 'zen' ? 'Zen mode' : `Exhibit ${level + 1} of ${SCENES.length}`, 1254, 632, 16, '#cdbfe8', 'right', 'normal');
  if (messageT > 0) text(message, W / 2, 668, 20, '#fff6e0');
  text('Click either frame · Arrows + Enter mark · H hint · L loupe · P pause · M mute · Esc gallery', W / 2, 700, 15, '#9a8ab8', 'center', 'normal');
  button('gallery', 26, 656, 130, 40, '← Gallery', { size: 16 });
  button('help', 1124, 656, 130, 40, 'How to play', { size: 16 });

  for (const s of sparks) { g.fillStyle = s.c; g.globalAlpha = Math.min(1, s.life); g.beginPath(); g.arc(s.x, s.y, 4, 0, 7); g.fill(); g.globalAlpha = 1; }
  if (paused && !over) overlay('Paused', 'The gallery holds its breath.', [['resume', 'Resume'], ['restart', 'Restart exhibit'], ['gallery', 'Gallery']]);
  if (helpOpen) drawHelp();
  if (over === 'win') drawWin();
  if (over === 'lose') drawLose();
}
function overlay(title, sub, btns) {
  g.fillStyle = 'rgba(16,10,34,0.72)'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#2c2148'; rr(390, 196, 500, 320, 18); g.fill();
  g.strokeStyle = '#d8b86b'; g.lineWidth = 3; g.stroke();
  text(title, W / 2, 262, 46, '#ffd98a');
  text(sub, W / 2, 312, 19, '#e6dcf7', 'center', 'normal');
  btns.forEach(([id, label], i) => button(id, 490, 344 + i * 56, 300, 46, label, { size: 19 }));
}
function drawHelp() {
  g.fillStyle = 'rgba(16,10,34,0.78)'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#2c2148'; rr(290, 110, 700, 500, 18); g.fill();
  g.strokeStyle = '#d8b86b'; g.lineWidth = 3; g.stroke();
  text('How to play', W / 2, 162, 40, '#ffd98a');
  const lines = [
    'The right-hand frame has quietly changed. Click either',
    'picture exactly where something differs — a vanished guest,',
    'a repainted boat, a sign with new words, a missing stripe.',
    '',
    'Found changes are ringed in gold on both frames; the counter',
    'up top says how many remain. Wrong clicks cost 5 seconds',
    'and break your combo streak (x2, x3, then x5 points).',
    '',
    'Hints (H) glow near a change for 150 points. The loupe (L)',
    'magnifies under your mouse. Arrows + Enter mark by keyboard.',
    'Finish with no mistakes for the 500-point Perfect bonus.',
  ];
  lines.forEach((l, i) => text(l, W / 2, 216 + i * 30, 19, '#e6dcf7', 'center', 'normal'));
  button('closehelp', 540, 540, 200, 46, 'Back to the art');
}
function drawWin() {
  g.fillStyle = 'rgba(16,10,34,0.62)'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#2c2148'; rr(340, 150, 600, 420, 20); g.fill();
  g.strokeStyle = '#ffd34d'; g.lineWidth = 3.5; g.stroke();
  text('Exhibit Restored!', W / 2, 212, 46, '#ffd98a');
  const stars = mode === 'campaign' ? (save.stars[level] || 1) : (mistakes === 0 && hintsUsed <= 1 ? 3 : mistakes <= 2 ? 2 : 1);
  text('★'.repeat(stars) + '☆'.repeat(3 - stars), W / 2, 268, 54, '#ffd34d');
  text(`${scene.name} — all ${targets.length} changes found`, W / 2, 318, 21, '#e6dcf7', 'center', 'normal');
  text(`Score ${score}   ·   Best combo streak ${bestCombo}   ·   Mistakes ${mistakes}   ·   Hints used ${hintsUsed}`, W / 2, 356, 18, '#cdbfe8', 'center', 'normal');
  if (mistakes === 0) text('Perfect Exhibit bonus +500 — not one wrong click.', W / 2, 390, 18, '#2ee6c8', 'center', 'normal');
  if (mode === 'endless') text(`Endless run: ${endlessCleared} exhibits cleared, ${score} points.`, W / 2, 390, 18, '#2ee6c8', 'center', 'normal');
  const nextLabel = mode === 'endless' ? 'Next exhibit →' : level + 1 < SCENES.length ? 'Next exhibit →' : 'Finish — gallery map';
  button('next', 440, 424, 400, 54, nextLabel, { size: 21 });
  button(level + 1 < SCENES.length || mode === 'endless' ? 'gallery' : 'restart', 440, 492, 400, 46, level + 1 < SCENES.length || mode === 'endless' ? 'Gallery map' : 'Replay this exhibit', { size: 18 });
}
function drawLose() {
  g.fillStyle = 'rgba(16,10,34,0.66)'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#2c2148'; rr(315, 140, 650, 440, 20); g.fill();
  g.strokeStyle = '#e8876b'; g.lineWidth = 3.5; g.stroke();
  text('The Lights Dim…', W / 2, 202, 44, '#ffb8a0');
  const left = targets.filter((t, i) => !found.has(i));
  text(`${scene.name}: ${found.size} of ${targets.length} changes found. Still hiding:`, W / 2, 252, 20, '#e6dcf7', 'center', 'normal');
  left.slice(0, 5).forEach((t, i) => text(`· ${t.label}`, W / 2, 292 + i * 30, 18, '#ffd98a', 'center', 'normal'));
  // ring the missed ones in teal behind the panel edges
  for (const t of left) for (const p of PIC) {
    g.strokeStyle = 'rgba(46,230,200,0.85)'; g.lineWidth = 3.5; g.setLineDash([8, 6]);
    g.beginPath(); g.arc(p.x + t.x, p.y + t.y, 32, 0, 7); g.stroke(); g.setLineDash([]);
  }
  button('restart', 440, 452, 400, 52, 'Try this exhibit again', { size: 20 });
  button('gallery', 440, 516, 400, 44, 'Gallery map', { size: 18 });
}

// ---------- input ----------
function act(id) {
  sfx.click();
  if (id === 'campaign') screen = 'map';
  else if (id === 'title') screen = 'title';
  else if (id === 'gallery') screen = 'map';
  else if (id === 'zen') startLevel(Math.floor(Math.random() * SCENES.length), 'zen');
  else if (id === 'daily') startLevel(dailyIndex().idx, 'daily');
  else if (id === 'endless') { endlessCleared = 0; score = 0; startLevel(Math.floor(Math.random() * SCENES.length), 'endless'); }
  else if (id.startsWith('level:')) startLevel(Number(id.slice(6)), 'campaign');
  else if (id === 'hint') useHint();
  else if (id === 'loupe') loupeOn = !loupeOn;
  else if (id === 'pause') paused = !paused;
  else if (id === 'resume') paused = false;
  else if (id === 'mute') { save.muted = !save.muted; persist(); }
  else if (id === 'help') helpOpen = true;
  else if (id === 'closehelp') helpOpen = false;
  else if (id === 'restart') startLevel(level, mode);
  else if (id === 'next') {
    if (mode === 'endless') { let n = Math.floor(Math.random() * SCENES.length); if (n === level) n = (n + 1) % SCENES.length; startLevel(n, 'endless'); }
    else if (level + 1 < SCENES.length) startLevel(level + 1, mode === 'daily' ? 'campaign' : mode);
    else screen = 'map';
  }
}
function pointerPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
canvas.addEventListener('pointermove', (e) => { mouse = pointerPos(e); });
canvas.addEventListener('pointerdown', (e) => {
  mouse = pointerPos(e);
  const b = [...buttons].reverse().find((b) => mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h);
  if (b) { act(b.id); return; }
  if (screen === 'play' && !over && !paused && !helpOpen) {
    for (const p of PIC) {
      if (mouse.x >= p.x && mouse.x <= p.x + p.w && mouse.y >= p.y && mouse.y <= p.y + p.h) {
        cursor = { x: mouse.x - p.x, y: mouse.y - p.y, side: PIC.indexOf(p), show: false };
        tryFind(mouse.x - p.x, mouse.y - p.y);
        return;
      }
    }
  }
});
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'm') { save.muted = !save.muted; persist(); return; }
  if (screen === 'title' && (k === 'enter' || k === ' ')) { screen = 'map'; return; }
  if (screen !== 'play') { if (k === 'escape') screen = 'title'; return; }
  if (k === 'escape') { if (helpOpen) helpOpen = false; else if (paused) paused = false; else screen = 'map'; }
  else if (k === 'p') paused = !paused;
  else if (k === 'h') useHint();
  else if (k === 'l') loupeOn = !loupeOn;
  else if (k === 'tab') { cursor.side = 1 - cursor.side; cursor.show = true; e.preventDefault(); }
  else if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'].includes(k)) {
    cursor.show = true;
    const step = e.shiftKey ? 34 : 14;
    if (k === 'arrowleft' || k === 'a') cursor.x -= step;
    if (k === 'arrowright' || k === 'd') cursor.x += step;
    if (k === 'arrowup' || k === 'w') cursor.y -= step;
    if (k === 'arrowdown' || k === 's') cursor.y += step;
    cursor.x = Math.max(8, Math.min(PW - 8, cursor.x));
    cursor.y = Math.max(8, Math.min(PH - 8, cursor.y));
    e.preventDefault();
  } else if ((k === 'enter' || k === ' ') && cursor.show) { tryFind(cursor.x, cursor.y); e.preventDefault(); }
});

// ---------- main loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  buttons = [];
  if (screen === 'play' && !paused && !over && !helpOpen && !shotMode) {
    if (mode !== 'zen') {
      timeLeft -= dt;
      const sec = Math.ceil(timeLeft);
      if (sec <= 10 && sec !== lastTickSec && sec > 0) { lastTickSec = sec; sfx.tick(); }
      if (timeLeft <= 0) { timeLeft = 0; finish(false); }
    }
  }
  if (messageT > 0) messageT -= dt;
  if (toastT > 0) toastT -= dt;
  if (shake > 0) shake -= dt;
  rings = rings.filter((r) => (r.t += dt * 1.6) < 1);
  wrongMarks = wrongMarks.filter((m) => (m.t += dt) < 0.9);
  sparks = sparks.filter((s) => { s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 260 * dt; return s.life > 0; });
  if (hintPulse) { hintPulse.t += dt; if (hintPulse.t > 1.7) hintPulse = null; }
  if (screen === 'title') drawTitle();
  else if (screen === 'map') drawMap();
  else drawPlay(dt);
  if (toastT > 0) {
    g.fillStyle = 'rgba(44,33,72,0.95)'; rr(340, 648, 600, 48, 12); g.fill();
    g.strokeStyle = '#ffd34d'; g.lineWidth = 2.5; g.stroke();
    text(toast, W / 2, 673, 19, '#ffd98a');
  }
  requestAnimationFrame(frame);
}

// ---------- deterministic screenshot states (?shot=1..4) ----------
function setupShot(n) {
  shotMode = n;
  if (n === 1) {           // cover: Winter Market mid-hunt
    startLevel(11, 'campaign');
    [0, 2, 4, 9].forEach((i) => found.add(i));
    combo = 4; score = 1450; timeLeft = 96;
    message = 'Found: the robin swoops down. +300 (combo x3) — 7 remain.';
    messageT = 99; loupeOn = true; mouse = { x: 1146, y: 498 };
  } else if (n === 2) {    // Orbital Garden, deeper hunt
    startLevel(12, 'campaign');
    [1, 2, 5, 7, 11].forEach((i) => found.add(i));
    combo = 5; score = 2300; timeLeft = 71;
    message = 'Found: the drone-bird climbs. +300 (combo x3) — 7 remain.';
    messageT = 99;
  } else if (n === 3) {    // gallery map with progress + badges
    screen = 'map';
    save.unlocked = 10; save.best = 4850;
    save.stars = { 0: 3, 1: 3, 2: 2, 3: 3, 4: 2, 5: 3, 6: 2, 7: 3, 8: 1 };
    save.badges = ['first', 'streak5', 'perfect', 'daily'];
  } else if (n === 4) {    // win screen over the Grand Gala
    startLevel(13, 'campaign');
    targets.forEach((t, i) => found.add(i));
    score = 3950; bestCombo = 9; save.stars[13] = 3; mistakes = 0; hintsUsed = 1; timeLeft = 58;
    over = 'win'; combo = 6; messageT = 0;
  }
}
const shotParam = new URLSearchParams(location.search).get('shot');
if (shotParam) setupShot(Number(shotParam));
window.__museum = { startLevel, tryFind, useHint, get state() { return { screen, mode, level, found: found.size, total: targets.length, score, mistakes, hints, timeLeft, over, paused, cursor: { ...cursor }, targets: targets.map((t) => ({ x: t.x, y: t.y, label: t.label })) }; } };
requestAnimationFrame(frame);
