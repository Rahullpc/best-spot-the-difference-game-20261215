// STOP THE THIEVES — every difference is a thief walking one stolen object
// off the edge of the picture; ring it before it escapes.
// 144 scenes · 12 worlds · 1,296 thefts · 14 mutation kinds · 6 modes · 48 stamps.
import { generateScene, PW, PH } from './scene-gen.js';
import { WORLDS, TOTAL_SCENES } from './worlds.js';
import { MODES, modeById, tierFor, escapeSeconds, dailySeed } from './modes.js';
import { updateThieves, ringAt, remaining, foundCount, aiCount, thiefPos } from './thieves.js';
import { renderPanels, PANEL_L, PANEL_R } from './render-panels.js';
import { renderHud } from './render-hud.js';
import { renderMenu, renderPause, renderEnd } from './render-screens.js';
import { attachInput } from './input.js';
import { sfx, setMuted } from './audio.js';
import { newlyEarned } from './stamps.js';
import { clamp, hashSeed } from './rng.js';

const canvas = document.getElementById('stage');
const g = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const defaultSave = () => ({
  unlocked: 0, stars: new Array(TOTAL_SCENES).fill(0), stamps: [], muted: false,
  stats: { found: 0, scenes: 0, worlds: 0, flawless: 0, stars3: 0, stars: 0, combo: 0,
    fast: 0, fastScene: 0, photo: 0, freezes: 0, hints: 0, noHint: 0, lens: 0, keys: 0,
    daily: 0, endless: 0, zen: 0, trial: 0, duel: 0, escapedSeen: 0, kinds: {} },
});
function loadSave() {
  try {
    const raw = localStorage.getItem('stop-the-thieves-v1');
    if (!raw) return defaultSave();
    const s = { ...defaultSave(), ...JSON.parse(raw) };
    s.stats = { ...defaultSave().stats, ...s.stats };
    if (!Array.isArray(s.stars) || s.stars.length !== TOTAL_SCENES) s.stars = new Array(TOTAL_SCENES).fill(0);
    return s;
  } catch { return defaultSave(); }
}
const G = {
  screen: 'menu', t: 0, buttons: [], mouse: { x: -99, y: -99, inside: false },
  save: loadSave(), mode: MODES[0], selWorld: 0, selScene: 0,
  scene: null, seedStr: '', sceneLabel: '', worldIdx: 0, sceneIdx: 0, round: 0,
  score: 0, combo: 0, bestCombo: 0, comboT: 0, hearts: 3, timeLeft: 0, elapsed: 0,
  hints: 3, freezes: 2, freezeT: 0, lens: false, paused: false, muted: false,
  wrong: 0, order: 0, marks: [], fx: [], message: '', aiTimer: 10, trialCaught: 0,
  cross: { on: false, side: 'L', x: PW / 2, y: PH / 2 },
  endWin: false, endStars: 0, hasNext: false, newStamps: [], ended: false, hintUsed: false,
  panels: { L: PANEL_L, R: PANEL_R }, shot: !!SHOT,
};
G.muted = !!G.save.muted; setMuted(G.muted);
function persist() { if (!SHOT) try { localStorage.setItem('stop-the-thieves-v1', JSON.stringify(G.save)); } catch { /* private mode */ } }

function syncThiefPositions() {
  for (const d of G.scene.diffs) {
    const rp = G.scene.propsR.find(p => p.id === d.propId);
    if (rp && d.state === 'hiding') {
      rp.x = rp.baseX + d.dirx * d.escape * d.edgeDist;
      rp.y = rp.baseY + d.diry * d.escape * d.edgeDist;
    }
  }
}
function startScene(worldIdx, sceneIdx, seedStr) {
  G.worldIdx = worldIdx; G.sceneIdx = sceneIdx; G.seedStr = seedStr;
  const tier = G.mode.id === 'endless' ? Math.min(4, Math.floor(G.round / 3)) : tierFor(worldIdx, sceneIdx);
  G.scene = generateScene(worldIdx, sceneIdx, seedStr, tier);
  G.sceneLabel = G.mode.id === 'daily' ? `Daily Theft · ${new Date().toLocaleDateString('en-GB')}`
    : G.mode.id === 'endless' ? `Endless round ${G.round + 1}`
    : `Scene ${sceneIdx + 1}/12 · #${worldIdx * 12 + sceneIdx + 1} of 144`;
  G.hearts = G.mode.hearts || 0;
  if (G.mode.id !== 'timetrial') G.timeLeft = G.mode.time || 0;
  G.hints = G.mode.hints; G.freezes = G.mode.freezes; G.freezeT = 0;
  G.combo = 0; G.comboT = 0; G.wrong = 0; G.order = 0; G.elapsed = 0;
  G.marks = []; G.fx = []; G.paused = false; G.ended = false; G.hintUsed = false;
  G.aiTimer = 9 + Math.random() * 4;
  G.message = 'The thieves are already walking. Ring every difference before it reaches an edge!';
  G.screen = 'play';
}
function startMode(modeId) {
  G.mode = modeById(modeId);
  G.score = 0; G.bestCombo = 0; G.round = 0; G.trialCaught = 0;
  if (G.mode.id === 'daily') {
    const seed = dailySeed(), h = hashSeed(seed);
    startScene(h % 12, Math.floor(h / 12) % 12, seed);
  } else if (G.mode.id === 'timetrial') {
    G.timeLeft = G.mode.time;
    startScene(G.selWorld, G.selScene, `trial-${Date.now()}`);
  } else if (G.mode.id === 'endless') {
    startScene(G.selWorld, G.selScene, `endless-0-${G.selWorld}-${G.selScene}`);
  } else {
    startScene(G.selWorld, G.selScene, `campaign-${G.selWorld}-${G.selScene}`);
  }
  sfx.click();
}
function nextScene() {
  if (G.mode.id === 'endless' || G.mode.id === 'timetrial') {
    G.round++;
    const w = (G.worldIdx + 1) % 12, s = (G.sceneIdx + 5) % 12;
    const keepScore = G.score, keepTrial = G.trialCaught, keepTime = G.timeLeft;
    startScene(w, s, `${G.mode.id}-${G.round}-${Date.now()}`);
    G.score = keepScore; G.trialCaught = keepTrial;
    if (G.mode.id === 'timetrial') G.timeLeft = keepTime;
    if (G.mode.id === 'endless') { G.hearts = Math.min(3, G.hearts + 1); G.message = `Round ${G.round + 1} — the thieves walk faster now.`; }
    return;
  }
  let w = G.worldIdx, s = G.sceneIdx + 1;
  if (s >= 12) { s = 0; w = Math.min(11, w + 1); }
  G.selWorld = w; G.selScene = s;
  const keepScore = G.score;
  startScene(w, s, `campaign-${w}-${s}`);
  G.score = keepScore;
}

function ringAttempt(side, x, y, viaKeys) {
  if (G.screen !== 'play' || G.paused || G.ended) return;
  const d = ringAt(G.scene, x, y);
  if (!d) {
    G.wrong++; G.combo = 0; G.comboT = 0;
    if (G.mode.time && G.mode.id !== 'timetrial') G.timeLeft = Math.max(0, G.timeLeft - 5);
    G.marks.push({ side, x, y, t: 0.7 });
    G.message = 'No thief there — wrong ring! (−5s, combo lost)';
    sfx.wrong();
    return;
  }
  d.state = 'found'; d.foundOrder = ++G.order; d.hintGlow = 0;
  G.combo = G.comboT > 0 ? G.combo + 1 : 1;
  G.comboT = 7; G.bestCombo = Math.max(G.bestCombo, G.combo);
  const pts = 100 + (G.combo - 1) * 25 + Math.round(d.escape * 100);
  G.score += pts;
  if (G.mode.id === 'timetrial') G.trialCaught++;
  const st = G.save.stats;
  st.found++; st.kinds[d.kind] = (st.kinds[d.kind] || 0) + 1;
  st.combo = Math.max(st.combo, G.combo);
  if (G.elapsed < 3) st.fast++;
  if (d.escape > 0.9) st.photo++;
  if (G.lens) st.lens++;
  if (viaKeys) st.keys++;
  if (G.combo > 0 && G.combo % 5 === 0) { G.hints++; G.message = `Combo ×${G.combo}! Bonus hint earned.`; }
  else G.message = `Caught! The ${d.label} ${d.verb}. +${pts}${d.escape > 0.75 ? ' — photo finish!' : ''}`;
  G.fx.push({ side, x, y, t: 0, text: `+${pts}` });
  sfx.ring(G.combo);
  checkSceneEnd();
}
function useHint() {
  if (G.screen !== 'play' || G.paused || G.hints <= 0) return;
  const hiding = G.scene.diffs.filter(d => d.state === 'hiding');
  if (!hiding.length) return;
  const d = hiding.reduce((a, b) => (b.escape > a.escape ? b : a));
  d.hintGlow = 3; G.hints--; G.hintUsed = true; G.save.stats.hints++;
  G.message = `Hint: a thief is escaping with the ${d.label} — follow the footprints!`;
  sfx.hint();
}
function useFreeze() {
  if (G.screen !== 'play' || G.paused || G.freezes <= 0 || G.freezeT > 0) return;
  G.freezes--; G.freezeT = 5; G.save.stats.freezes++;
  G.message = '❄ FREEZE! Every thief is stuck for 5 seconds.';
  sfx.freeze();
}
function endScene(win, reason) {
  if (G.ended) return;
  G.ended = true; G.endWin = win; G.screen = 'end';
  const found = foundCount(G.scene), esc = G.scene.diffs.filter(d => d.state === 'escaped').length;
  const ai = aiCount(G.scene);
  G.endStars = !win ? 0 : (esc === 0 && ai === 0 && G.wrong <= 1) ? 3 : found >= 7 ? 2 : 1;
  if (G.mode.id === 'timetrial') G.endStars = G.trialCaught >= 27 ? 3 : G.trialCaught >= 18 ? 2 : G.trialCaught >= 9 ? 1 : 0;
  const st = G.save.stats;
  st.scenes++; st.escapedSeen += esc;
  if (win && esc === 0 && G.wrong === 0) st.flawless++;
  if (win && !G.hintUsed) st.noHint++;
  if (win && G.elapsed < 45) st.fastScene++;
  if (G.mode.id === 'daily') st.daily++;
  if (G.mode.id === 'zen' && win) st.zen++;
  if (G.mode.id === 'endless') st.endless = Math.max(st.endless, G.round);
  if (G.mode.id === 'timetrial') st.trial = Math.max(st.trial, G.trialCaught);
  if (G.mode.id === 'duel' && found > ai) st.duel++;
  if (G.mode.id === 'campaign' || G.mode.id === 'zen') {
    const gi = G.worldIdx * 12 + G.sceneIdx;
    if (win) {
      G.save.stars[gi] = Math.max(G.save.stars[gi], G.endStars);
      G.save.unlocked = Math.max(G.save.unlocked, Math.min(TOTAL_SCENES - 1, gi + 1));
    }
  }
  st.stars = G.save.stars.reduce((a, b) => a + b, 0);
  st.stars3 = G.save.stars.filter(s => s === 3).length;
  st.worlds = WORLDS.filter((_, wi) => G.save.stars.slice(wi * 12, wi * 12 + 12).every(s => s > 0)).length;
  G.newStamps = newlyEarned(st, G.save.stamps);
  G.save.stamps.push(...G.newStamps);
  G.hasNext = G.mode.id !== 'daily' && !(G.worldIdx === 11 && G.sceneIdx === 11 && G.mode.id === 'campaign');
  G.message = reason || '';
  persist();
  if (win) sfx.fanfare(G.endStars); else sfx.escape();
  if (G.newStamps.length) setTimeout(() => sfx.stamp(), 450);
}
function checkSceneEnd() {
  if (remaining(G.scene) > 0 || G.ended) return;
  if (G.mode.id === 'timetrial' || G.mode.id === 'endless') { nextScene(); return; }
  const found = foundCount(G.scene), ai = aiCount(G.scene);
  const win = G.mode.id === 'duel' ? found > ai : found >= 5;
  endScene(win, win ? 'Every thief accounted for.' : 'Too many got away this time.');
}

function update(dt) {
  G.t += dt;
  for (const m of G.marks) m.t -= dt;
  G.marks = G.marks.filter(m => m.t > 0);
  for (const f of G.fx) f.t += dt;
  G.fx = G.fx.filter(f => f.t < 0.55);
  if (G.screen !== 'play' || G.paused || G.ended) return;
  G.elapsed += dt;
  if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) G.combo = 0; }
  if (G.freezeT > 0) G.freezeT -= dt;
  for (const d of G.scene.diffs) if (d.hintGlow > 0) d.hintGlow -= dt;
  const secs = escapeSeconds(G.scene.tier, G.mode, G.mode.id === 'endless' ? G.round : 0);
  const escaped = updateThieves(G.scene, dt, secs, G.freezeT > 0, G.mode.id === 'zen');
  for (const d of escaped) {
    if (G.mode.hearts) G.hearts--;
    G.combo = 0;
    G.message = `💨 The ${d.label} escaped off the edge!${G.mode.hearts ? ` Hearts left: ${G.hearts}` : ''}`;
    sfx.escape();
  }
  if (escaped.length && G.mode.hearts && G.hearts <= 0) { endScene(false, 'No hearts left — the gang got away.'); return; }
  if (escaped.length) checkSceneEnd();
  if (G.mode.id === 'duel' && G.freezeT <= 0) {
    G.aiTimer -= dt;
    if (G.aiTimer <= 0) {
      const hiding = G.scene.diffs.filter(d => d.state === 'hiding');
      if (hiding.length) {
        const d = hiding[Math.floor(Math.random() * hiding.length)];
        d.state = 'ai'; d.foundOrder = ++G.order;
        G.message = `👻 The ghost ringed the ${d.label}! Race: you ${foundCount(G.scene)} — ghost ${aiCount(G.scene)}`;
        sfx.hint();
        checkSceneEnd();
      }
      G.aiTimer = Math.max(5.5, 11 - G.scene.tier * 1.1) + Math.random() * 3.5;
    }
  }
  if (G.mode.time) {
    G.timeLeft -= dt;
    if (G.timeLeft <= 0) {
      G.timeLeft = 0;
      if (G.mode.id === 'timetrial') endScene(G.trialCaught >= 9, `Time! ${G.trialCaught} thieves ringed in 90 seconds.`);
      else endScene(foundCount(G.scene) >= 5, 'Time up!');
    }
  }
}

function action(a) {
  if (a.startsWith('world:')) { G.selWorld = +a.slice(6); G.selScene = Math.min(G.selScene, Math.max(0, G.save.unlocked - G.selWorld * 12)); sfx.click(); }
  else if (a.startsWith('scene:')) { G.selScene = +a.slice(6); sfx.click(); }
  else if (a.startsWith('mode:')) { G.mode = modeById(a.slice(5)); sfx.click(); }
  else if (a === 'play') startMode(G.mode.id);
  else if (a === 'hint') useHint();
  else if (a === 'freeze') useFreeze();
  else if (a === 'lens') { G.lens = !G.lens; sfx.click(); }
  else if (a === 'pause') { G.paused = !G.paused; sfx.click(); }
  else if (a === 'menu') { G.screen = 'menu'; G.paused = false; sfx.click(); }
  else if (a === 'mute') { G.muted = !G.muted; G.save.muted = G.muted; setMuted(G.muted); persist(); }
  else if (a === 'restart') { const keep = G.mode.id; startMode(keep); }
  else if (a === 'next') nextScene();
}
attachInput(canvas, {
  move(p) { G.mouse = { ...p, inside: true }; },
  leave() { G.mouse.inside = false; },
  click(p) {
    G.mouse = { ...p, inside: true };
    const b = [...G.buttons].reverse().find(b => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    if (b) { action(b.action); return; }
    if (G.screen !== 'play' || G.paused) return;
    for (const [side, panel] of [['L', PANEL_L], ['R', PANEL_R]]) {
      if (p.x >= panel.x && p.x <= panel.x + panel.w && p.y >= panel.y && p.y <= panel.y + panel.h) {
        ringAttempt(side, p.x - panel.x, p.y - panel.y, false);
        return;
      }
    }
  },
  key(k) {
    if (G.screen === 'menu') {
      const m = MODES.find(mm => mm.key === k);
      if (m) G.mode = m;
      else if (k === 'Enter') startMode(G.mode.id);
      else if (k === 'ArrowRight') G.selWorld = Math.min(11, G.selWorld + 1);
      else if (k === 'ArrowLeft') G.selWorld = Math.max(0, G.selWorld - 1);
      return;
    }
    if (G.screen === 'end') {
      if (k === 'Enter' && G.hasNext) nextScene();
      else if (k === 'Escape') { G.screen = 'menu'; }
      return;
    }
    const c = G.cross, step = 26;
    if (k.startsWith('Arrow')) {
      c.on = true;
      if (k === 'ArrowLeft') { c.x -= step; if (c.x < 0 && c.side === 'R') { c.side = 'L'; c.x = PW - 10; } }
      if (k === 'ArrowRight') { c.x += step; if (c.x > PW && c.side === 'L') { c.side = 'R'; c.x = 10; } }
      if (k === 'ArrowUp') c.y -= step;
      if (k === 'ArrowDown') c.y += step;
      c.x = clamp(c.x, 0, PW); c.y = clamp(c.y, 0, PH);
    }
    else if (k === 'Enter' || k === ' ') ringAttempt(c.side, c.x, c.y, true);
    else if (k === 'h' || k === 'H') useHint();
    else if (k === 'f' || k === 'F') useFreeze();
    else if (k === 'm' || k === 'M') G.lens = !G.lens;
    else if (k === 'u' || k === 'U') action('mute');
    else if (k === 'Escape' || k === 'p' || k === 'P') G.paused = !G.paused;
  },
});

// ---- deterministic screenshot states (?shot=cover|map|play|end) ----
function preFind(n, escapes) {
  G.scene.diffs.forEach((d, i) => {
    if (i < n) { d.state = 'found'; d.foundOrder = i + 1; d.escape = 0.3; }
    else d.escape = escapes[i - n] ?? 0.4;
  });
  G.order = n; syncThiefPositions();
}
function setupShot() {
  if (!SHOT) return;
  if (SHOT === 'map') {
    G.save.unlocked = 41;
    G.save.stars = G.save.stars.map((_, i) => i < 30 ? 2 + (i % 2) : i < 41 ? 1 : 0);
    G.save.stats.found = 318; G.save.stats.scenes = 41; G.save.stats.combo = 6;
    G.save.stats.fast = 4; G.save.stats.freezes = 9; G.save.stats.hints = 6;
    G.save.stats.lens = 3; G.save.stats.daily = 2; G.save.stats.flawless = 2;
    G.selWorld = 3; G.selScene = 5; G.mode = MODES[0]; G.screen = 'menu';
    G.scene = generateScene(0, 0, 'campaign-0-0', 0); G.seedStr = 'campaign-0-0';
    return;
  }
  if (SHOT === 'cover') {
    G.mode = MODES[0]; startScene(0, 2, 'campaign-0-2');
    preFind(4, [0.34, 0.52, 0.66, 0.44, 0.78]);
    G.score = 1450; G.combo = 3; G.comboT = 5; G.timeLeft = 104; G.hints = 2; G.freezes = 1;
    G.message = 'Caught! The lantern went dark. 5 thieves still walking…';
    return;
  }
  if (SHOT === 'play') {
    G.mode = MODES[0]; startScene(1, 4, 'campaign-1-4');
    preFind(3, [0.28, 0.46, 0.58, 0.7, 0.38, 0.82]);
    G.score = 1980; G.combo = 5; G.comboT = 6; G.timeLeft = 88; G.freezeT = 4; G.hints = 1; G.freezes = 0;
    G.lens = true;
    const d = G.scene.diffs.slice(3).find(x => x.y > 150 && x.y < 330 && x.x > 90 && x.x < 470) || G.scene.diffs[4], tp = thiefPos(G.scene, d);
    G.mouse = { x: Math.min(PANEL_R.x + tp.x, 1115), y: Math.max(225, Math.min(PANEL_R.y + tp.y, 475)), inside: true };
    G.message = '❄ FREEZE! Every thief is stuck for 5 seconds.';
    return;
  }
  if (SHOT === 'end') {
    G.mode = MODES[0]; startScene(0, 0, 'campaign-0-0');
    preFind(9, []); G.score = 1675; G.bestCombo = 6; G.elapsed = 63; G.wrong = 0;
    G.screen = 'end'; G.ended = true; G.endWin = true; G.endStars = 3; G.hasNext = true;
    G.newStamps = ['Flawless'];
  }
}
setupShot();
if (!G.scene) { G.scene = generateScene(0, 0, 'campaign-0-0', 0); G.seedStr = 'campaign-0-0'; G.sceneLabel = 'Scene 1/12'; }

window.__game = G; // read-only debug handle for playtests
let last = performance.now(), frames = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!SHOT) update(dt); else G.t += 0.016;
  G.buttons = [];
  if (G.screen === 'menu') renderMenu(g, G);
  else {
    renderHud(g, G);
    renderPanels(g, G);
    if (G.paused) renderPause(g, G);
    if (G.screen === 'end') renderEnd(g, G);
  }
  if (SHOT && ++frames >= 3) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
