// HUD: title + hook strip, the big REMAINING counter, timer/hearts/score/combo,
// tool buttons, and the CASE FILE ledger strip under the panels.
import { clamp } from './rng.js';
import { remaining, foundCount, escapedCount, aiCount } from './thieves.js';
import { MUTATIONS } from './scene-gen.js';

export function rr(g, x, y, w, h, r, fill, stroke) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.6; g.stroke(); }
}
export function txt(g, s, x, y, size, col, align = 'left', weight = 'bold') {
  g.fillStyle = col; g.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y);
}
export function button(g, G, x, y, w, h, label, action, opts = {}) {
  const hov = G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  rr(g, x, y, w, h, 9, opts.fill || (hov ? '#4a3a7e' : '#33265e'), opts.stroke || 'rgba(255,217,58,.5)');
  txt(g, label, x + w / 2, y + h / 2 + 0.5, opts.size || 14, opts.col || '#ffffff', 'center');
  if (!opts.disabled) G.buttons.push({ x, y, w, h, action });
  return hov;
}
const fmtTime = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;

export function renderHud(g, G) {
  // top bar
  const grad = g.createLinearGradient(0, 0, 1280, 0);
  grad.addColorStop(0, '#1c1440'); grad.addColorStop(0.55, '#33265e'); grad.addColorStop(1, '#4a2450');
  g.fillStyle = grad; g.fillRect(0, 0, 1280, 98);
  g.fillStyle = '#ffd93a'; g.fillRect(0, 96, 1280, 3);
  txt(g, 'STOP THE THIEVES', 18, 24, 25, '#ffd93a');
  txt(g, 'every difference is a thief walking a stolen object off the edge — ring it!',
    18, 50, 13.5, '#e8e2ff', 'left', 'normal');
  const w = G.scene.world;
  txt(g, `${w.name} · ${w.gloss}`, 18, 76, 15, '#9fe8e0');
  txt(g, G.sceneLabel, 508, 76, 14, '#cbbcf5', 'right', 'normal');

  // THE counter: thieves still at large
  const left = remaining(G.scene);
  rr(g, 520, 10, 196, 78, 13, left <= 2 ? '#7e1f2e' : '#241a4e', '#ffd93a');
  txt(g, `${left} LEFT`, 618, 40, 40, '#ffffff', 'center');
  txt(g, left === 1 ? 'ONE THIEF AT LARGE' : 'THIEVES AT LARGE', 618, 72, 11.5, '#ffd93a', 'center');

  // timer / hearts / score / combo
  const timeDanger = G.mode.time && G.timeLeft < 20;
  txt(g, G.mode.time ? `⏱ ${fmtTime(G.timeLeft)}` : '⏱ ∞', 742, 28, 21, timeDanger ? '#ff8a8a' : '#ffffff');
  let hearts = '';
  if (G.mode.hearts) { for (let i = 0; i < G.mode.hearts; i++) hearts += i < G.hearts ? '♥' : '♡'; }
  txt(g, hearts || '♥ ∞', 742, 58, 20, '#ff8fab');
  txt(g, `SCORE ${G.score.toLocaleString('en-US')}`, 742, 83, 15, '#ffe9a3');
  if (G.combo >= 2) {
    rr(g, 900, 12, 104, 34, 9, '#d64550', '#ffd93a');
    txt(g, `COMBO ×${G.combo}`, 952, 29.5, 16, '#ffffff', 'center');
  } else txt(g, 'ring fast for combos', 952, 29, 12, '#9a8fc7', 'center', 'normal');
  if (G.freezeT > 0) {
    rr(g, 900, 52, 104, 30, 9, '#1a5e7e', '#aee9ff');
    txt(g, `❄ FROZEN ${G.freezeT.toFixed(0)}s`, 952, 67.5, 14, '#d8f4ff', 'center');
  }
  // tool buttons
  button(g, G, 1016, 10, 122, 36, `💡 Hint ×${G.hints}`, 'hint', { disabled: G.hints <= 0, fill: G.hints > 0 ? undefined : '#241a40', col: G.hints > 0 ? '#fff' : '#776' });
  button(g, G, 1146, 10, 118, 36, `❄ Freeze ×${G.freezes}`, 'freeze', { disabled: G.freezes <= 0, fill: G.freezes > 0 ? undefined : '#241a40', col: G.freezes > 0 ? '#fff' : '#776' });
  button(g, G, 1016, 52, 74, 36, G.lens ? '🔍 ON' : '🔍 Lens', 'lens', { size: 13.5 });
  button(g, G, 1096, 52, 74, 36, G.paused ? '▶ Play' : '⏸ Pause', 'pause', { size: 13.5 });
  button(g, G, 1176, 52, 88, 36, '☰ Map', 'menu', { size: 13.5 });

  renderLedger(g, G);
}

function renderLedger(g, G) {
  const y = 580, h = 126;
  rr(g, 16, y, 1248, h, 13, '#1e1745', 'rgba(255,217,58,.45)');
  txt(g, '📁 CASE FILE', 32, y + 20, 16, '#ffd93a');
  const found = foundCount(G.scene), esc = escapedCount(G.scene), ai = aiCount(G.scene);
  txt(g, `${G.mode.name} · caught ${found}/9${esc ? ` · escaped ${esc}` : ''}${ai ? ` · ghost ${ai}` : ''}`,
    32, y + 44, 13.5, '#cbbcf5', 'left', 'normal');
  // scene progress bar
  rr(g, 32, y + 58, 300, 13, 6, '#120d30');
  const doneFrac = (found + esc + ai) / 9;
  if (doneFrac > 0) rr(g, 32, y + 58, Math.max(12, 300 * doneFrac), 13, 6, '#7bd88a');
  txt(g, G.message || 'Click a difference in either panel to ring the thief.',
    32, y + 90, 13.5, '#ffffff', 'left', 'normal');
  txt(g, 'Arrows + Enter ring · H hint · F freeze · M lens · Esc pause',
    32, y + 110, 11.5, '#9a8fc7', 'left', 'normal');
  if (G.mode.id === 'duel') {
    rr(g, 32, y + 58, 300, 13, 6, '#120d30');
    rr(g, 32, y + 58, Math.max(4, 300 * found / 9), 6.5, 3, '#ffd93a');
    rr(g, 32, y + 64.5, Math.max(4, 300 * ai / 9), 6.5, 3, '#b8b8d8');
    txt(g, `race: you ${found} — ghost ${ai}`, 344, y + 65, 12.5, '#e8e2ff');
  }
  // caught-thief chips (kind + object), 3 x 3
  const caught = G.scene.diffs.filter(d => d.state !== 'hiding')
    .sort((a, b) => (a.foundOrder || 99) - (b.foundOrder || 99));
  const kindName = (id) => MUTATIONS.find(m => m.id === id).name;
  for (let i = 0; i < 9; i++) {
    const cx = 470 + (i % 3) * 262, cy = y + 12 + Math.floor(i / 3) * 38;
    const d = caught[i];
    if (!d) { rr(g, cx, cy, 252, 32, 8, 'rgba(255,255,255,.05)', 'rgba(255,255,255,.12)');
      txt(g, `${i + 1}.  — still at large —`, cx + 12, cy + 16.5, 12.5, '#6a5f9e', 'left', 'normal'); continue; }
    const col = d.state === 'found' ? '#ffd93a' : d.state === 'ai' ? '#b8b8d8' : '#ff8a8a';
    rr(g, cx, cy, 252, 32, 8, 'rgba(255,255,255,.08)', col);
    const mark = d.state === 'found' ? '⭕' : d.state === 'ai' ? '👻' : '💨';
    txt(g, `${mark} ${kindName(d.kind)}: the ${d.label}`, cx + 12, cy + 16.5, 13, '#ffffff');
  }
  void clamp;
}
