// Screens: world map + mode select + stamp collection, pause, scene-complete.
import { WORLDS, TOTAL_SCENES, TOTAL_THEFTS } from './worlds.js';
import { MODES } from './modes.js';
import { stampProgress } from './stamps.js';
import { drawBackdrop } from './render-panels.js';
import { generateScene } from './scene-gen.js';
import { drawProp } from './props.js';
import { rr, txt, button } from './render-hud.js';
import { foundCount, escapedCount, aiCount } from './thieves.js';

const miniCache = new Map();
function miniWorld(world) {
  if (!miniCache.has(world.id)) {
    const c = document.createElement('canvas'); c.width = 610; c.height = 466;
    const cg = c.getContext('2d');
    const wi = WORLDS.indexOf(world);
    const sc = generateScene(wi, 0, `campaign-${wi}-0`, 0);
    drawBackdrop(cg, world, `campaign-${wi}-0`);
    for (const p of sc.propsL) drawProp(cg, p, world);
    miniCache.set(world.id, c);
  }
  return miniCache.get(world.id);
}
function bg(g, G) {
  const grad = g.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, '#241a4e'); grad.addColorStop(0.6, '#1c1440'); grad.addColorStop(1, '#2e1a44');
  g.fillStyle = grad; g.fillRect(0, 0, 1280, 720);
  g.fillStyle = 'rgba(255,233,163,.5)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % 1280, y = (i * 97) % 700;
    g.fillRect(x, y, 2, 2);
  }
  void G;
}

export function renderMenu(g, G) {
  bg(g, G);
  txt(g, 'STOP THE THIEVES', 640, 40, 46, '#ffd93a', 'center');
  txt(g, 'every difference is a thief walking one stolen object off the edge of the picture — ring it before it escapes',
    640, 74, 16.5, '#e8e2ff', 'center', 'normal');
  txt(g, `144 scenes · 12 worlds · ${TOTAL_THEFTS.toLocaleString('en-US')} thefts · 14 mutation kinds · 6 modes · 48 stamps`,
    640, 100, 15, '#9fe8e0', 'center');
  txt(g, 'CHOOSE A WORLD', 16, 132, 15, '#ffd93a');
  const unlocked = G.save.unlocked;
  WORLDS.forEach((w, i) => {
    const x = 16 + (i % 4) * 192, y = 146 + Math.floor(i / 4) * 118;
    const locked = i * 12 > unlocked;
    const sel = G.selWorld === i;
    g.save();
    g.beginPath(); g.roundRect(x, y, 182, 108, 11); g.clip();
    g.drawImage(miniWorld(w), 0, 60, 610, 330, x, y, 182, 108);
    if (locked) { g.fillStyle = 'rgba(10,8,26,.72)'; g.fillRect(x, y, 182, 108); }
    g.fillStyle = 'rgba(12,9,32,.78)'; g.fillRect(x, y + 72, 182, 36);
    g.restore();
    rr(g, x, y, 182, 108, 11, null, sel ? '#ffd93a' : 'rgba(255,255,255,.25)');
    if (sel) { g.strokeStyle = '#ffd93a'; g.lineWidth = 3; g.beginPath(); g.roundRect(x, y, 182, 108, 11); g.stroke(); }
    txt(g, `${i + 1}. ${w.name}`, x + 9, y + 84, 13.5, '#ffffff');
    const stars = G.save.stars.slice(i * 12, i * 12 + 12).reduce((a, b) => a + b, 0);
    txt(g, locked ? '🔒 finish the world before' : `${w.gloss} · ★ ${stars}/36`, x + 9, y + 100, 11.5,
      locked ? '#9a8fc7' : '#ffe9a3', 'left', 'normal');
    if (!locked) G.buttons.push({ x, y, w: 182, h: 108, action: `world:${i}` });
  });
  // scene select for chosen world
  const sy = 512;
  txt(g, `${WORLDS[G.selWorld].name} — pick a scene:`, 16, sy, 15, '#ffffff');
  for (let s = 0; s < 12; s++) {
    const gi = G.selWorld * 12 + s, x = 16 + s * 62, locked = gi > unlocked;
    const st = G.save.stars[gi] || 0;
    rr(g, x, sy + 16, 54, 48, 9, G.selScene === s ? '#d64550' : locked ? '#241a40' : '#33265e',
      G.selScene === s ? '#ffd93a' : 'rgba(255,255,255,.3)');
    txt(g, locked ? '🔒' : String(s + 1), x + 27, sy + 34, 17, locked ? '#776' : '#ffffff', 'center');
    txt(g, '★★★'.slice(0, st) + '☆☆☆'.slice(0, 3 - st), x + 27, sy + 54, 11, '#ffd93a', 'center');
    if (!locked) G.buttons.push({ x, y: sy + 16, w: 54, h: 48, action: `scene:${s}` });
  }
  button(g, G, 16, 592, 300, 58, `▶  PLAY ${G.mode.name.toUpperCase()}`, 'play',
    { fill: '#d64550', stroke: '#ffd93a', size: 19 });
  const totalStars = G.save.stars.reduce((a, b) => a + b, 0);
  const stamps = stampProgress(G.save.stats);
  const owned = stamps.filter(s => s.done).length;
  txt(g, `Scene ${Math.min(unlocked + 1, TOTAL_SCENES)}/${TOTAL_SCENES} · ★ ${totalStars}/432 · ringed ${G.save.stats.found || 0} · stamps ${owned}/48`,
    336, 612, 14, '#cbbcf5', 'left', 'normal');
  txt(g, 'Keys 1–6 pick a mode · Enter plays · click a world, then a scene',
    336, 638, 13, '#9a8fc7', 'left', 'normal');
  button(g, G, 336, 652, 150, 40, G.muted ? '🔇 Sound off' : '🔊 Sound on', 'mute', { size: 14 });
  txt(g, 'Progress saves on this device. Fully offline.', 500, 672, 12.5, '#776ca8', 'left', 'normal');

  // modes column
  txt(g, 'SIX WAYS TO HUNT', 800, 132, 15, '#ffd93a');
  MODES.forEach((m, i) => {
    const x = 800, y = 146 + i * 59, sel = G.mode.id === m.id;
    rr(g, x, y, 464, 52, 11, sel ? '#4a2450' : '#241a4e', sel ? '#ffd93a' : 'rgba(255,255,255,.22)');
    rr(g, x + 10, y + 9, 54, 34, 8, sel ? '#d64550' : '#33265e');
    txt(g, m.icon, x + 37, y + 26.5, 13, '#ffffff', 'center');
    txt(g, `${m.key}. ${m.name}`, x + 76, y + 17, 16, '#ffffff');
    txt(g, m.blurb, x + 76, y + 37, 12.5, '#cbbcf5', 'left', 'normal');
    G.buttons.push({ x, y, w: 464, h: 52, action: `mode:${m.id}` });
  });
  // stamps grid
  const gy = 512;
  txt(g, `🏅 CASE STAMPS ${owned}/48`, 800, gy, 15, '#ffd93a');
  let hoverStamp = null;
  stamps.forEach((s, i) => {
    const x = 800 + (i % 12) * 39.5, y = gy + 16 + Math.floor(i / 12) * 39.5;
    rr(g, x, y, 34, 34, 8, s.done ? '#7a5a1e' : 'rgba(255,255,255,.06)',
      s.done ? '#ffd93a' : 'rgba(255,255,255,.16)');
    txt(g, s.done ? '★' : '·', x + 17, y + 17.5, 16, s.done ? '#ffd93a' : '#554a86', 'center');
    if (G.mouse.x >= x && G.mouse.x <= x + 34 && G.mouse.y >= y && G.mouse.y <= y + 34) hoverStamp = s;
  });
  txt(g, hoverStamp ? `${hoverStamp.name} — ${hoverStamp.hint} (${hoverStamp.value}/${hoverStamp.need})`
    : 'Hover a stamp to see how to earn it.',
    800, gy + 16 + 4 * 39.5 + 12, 13, '#e8e2ff', 'left', 'normal');
}

export function renderPause(g, G) {
  g.fillStyle = 'rgba(10,8,28,.72)'; g.fillRect(0, 0, 1280, 720);
  rr(g, 440, 210, 400, 300, 18, '#241a4e', '#ffd93a');
  txt(g, '⏸ PAUSED', 640, 262, 34, '#ffd93a', 'center');
  txt(g, 'The thieves are holding their breath…', 640, 300, 15, '#cbbcf5', 'center', 'normal');
  button(g, G, 510, 330, 260, 50, '▶ Resume', 'pause', { size: 18 });
  button(g, G, 510, 392, 260, 50, '↻ Restart scene', 'restart', { size: 17 });
  button(g, G, 510, 454, 260, 50, '☰ World map', 'menu', { size: 17 });
}

export function renderEnd(g, G) {
  g.fillStyle = 'rgba(10,8,28,.66)'; g.fillRect(0, 0, 1280, 720);
  const win = G.endWin;
  rr(g, 340, 92, 600, 536, 20, '#241a4e', '#ffd93a');
  txt(g, win ? '🎉 CASE CLOSED!' : '💨 THE THIEVES GOT AWAY', 640, 140, 33, win ? '#ffd93a' : '#ff8a8a', 'center');
  txt(g, `${G.scene.world.name} · ${G.sceneLabel} · ${G.mode.name}`, 640, 172, 15, '#cbbcf5', 'center', 'normal');
  for (let i = 0; i < 3; i++) {
    txt(g, i < G.endStars ? '★' : '☆', 640 + (i - 1) * 74, 224, 58,
      i < G.endStars ? '#ffd93a' : '#554a86', 'center');
  }
  const found = foundCount(G.scene), esc = escapedCount(G.scene), ai = aiCount(G.scene);
  const lines = [
    `Thieves ringed: ${found}/9${ai ? `   ·   ghost ringed: ${ai}` : ''}${esc ? `   ·   escaped: ${esc}` : ''}`,
    `Wrong rings: ${G.wrong}   ·   best combo: ×${Math.max(1, G.bestCombo)}   ·   time: ${G.elapsed.toFixed(0)}s`,
    `Score: ${G.score.toLocaleString('en-US')}${G.mode.id === 'timetrial' ? `   ·   thieves in 90s: ${G.trialCaught}` : ''}`,
  ];
  lines.forEach((l, i) => txt(g, l, 640, 272 + i * 27, 16, '#ffffff', 'center', 'normal'));
  if (G.newStamps.length) {
    rr(g, 440, 356, 400, 44, 11, '#7a5a1e', '#ffd93a');
    txt(g, `🏅 NEW STAMP: ${G.newStamps.join(', ')}`, 640, 379, 15, '#ffe9a3', 'center');
  }
  const by = G.newStamps.length ? 424 : 392;
  if (G.hasNext) button(g, G, 470, by, 340, 56, '▶ Next scene', 'next', { fill: '#d64550', stroke: '#ffd93a', size: 19 });
  button(g, G, 470, by + (G.hasNext ? 68 : 0), 164, 50, '↻ Replay', 'restart', { size: 16 });
  button(g, G, 646, by + (G.hasNext ? 68 : 0), 164, 50, '☰ Map', 'menu', { size: 16 });
  txt(g, 'Enter = next · Esc = map', 640, 600, 13, '#9a8fc7', 'center', 'normal');
}
