// 64 hand-drawn vector prop kinds. Every prop is painted with canvas paths in a
// -26..26 box (anchor centre, feet at +24) and scaled by its size, so the same
// library serves sky specks and foreground heroes. Mutations only flip fields
// on the prop (colour, size, flip, rotation, pattern, text, lit, open, shadow,
// cluster count, mirrored twin), which keeps both panels honest.
import { shade, rgba } from './rng.js';

export const PROP_KINDS = ['cloud','sun','moon','star','bird','kite','balloon','mountain','volcano','tree',
  'pine','bamboo','palm','house','shop','hut','tower','lighthouse','temple','bridge','boat','sailboat','ship',
  'ferris','lantern','lamp','window','door','sign','flag','bunting','umbrella','person','child','cat','dog',
  'bicycle','cart','car','train','bus','stall','crate','barrel','jar','basket','flower','bush','grass','rock',
  'mushroom','fish','duck','frog','butterfly','bee','book','shelf','teapot','cup','chair','table','clock',
  'anchor','wheel','ladder','well','fence','gate','statue','fountain','bench'];
export const PROP_LABEL = {};
for (const k of PROP_KINDS) PROP_LABEL[k] = k.replace(/-/g, ' ');

const SKIN = ['#f2c49b', '#c98a5e', '#8a5a3b', '#f7d8b8'];
function circ(g, x, y, r, fill) { g.beginPath(); g.arc(x, y, r, 0, 6.2832); if (fill) g.fill(); }
function rect(g, x, y, w, h, fill) { g.beginPath(); g.rect(x, y, w, h); if (fill) g.fill(); }
function tri(g, x1, y1, x2, y2, x3, y3, fill) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath(); if (fill) g.fill(); }
function line(g, x1, y1, x2, y2, w, col) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
function ell(g, x, y, rx, ry, fill) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 6.2832); if (fill) g.fill(); }
// Pattern overlay clipped to the current path: 1 = stripes, 2 = dots.
function pattern(g, p, col, x, y, w, h) {
  if (!p.pat) return;
  g.save(); g.clip(); g.fillStyle = col;
  if (p.pat === 1) for (let i = -2; i < 6; i++) rect(g, x + i * 9, y - 2, 4, h + 4, 1);
  else for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) circ(g, x + 4 + i * (w / 3.4), y + 4 + j * (h / 2.6), 2.2, 1);
  g.restore();
}
function glow(g, x, y, r, col) {
  const gr = g.createRadialGradient(x, y, 1, x, y, r);
  gr.addColorStop(0, rgba(col, 0.55)); gr.addColorStop(1, rgba(col, 0));
  g.fillStyle = gr; circ(g, x, y, r, 1);
}
function win(g, p, x, y, w, h, accent) {
  g.fillStyle = p.lit ? '#ffe9a3' : '#33415e'; rect(g, x, y, w, h, 1);
  if (p.lit) glow(g, x + w / 2, y + h / 2, w * 1.6, '#ffd93a');
  g.strokeStyle = 'rgba(40,30,20,.55)'; g.lineWidth = 1.4; g.strokeRect(x, y, w, h);
  line(g, x + w / 2, y, x + w / 2, y + h, 1.2, 'rgba(40,30,20,.55)');
  void accent;
}
function roof(g, p, x, y, w, h, col) {
  g.fillStyle = col; tri(g, x - 3, y, x + w / 2, y - h, x + w + 3, y, 1);
  g.fillStyle = shade(col.startsWith('#') ? col : '#888888', 0.78);
  tri(g, x + w / 2, y - h, x + w + 3, y, x + w / 2, y, 1);
  g.fillStyle = col; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + w / 2, y - h); g.lineTo(x + w + 3, y); g.closePath();
  pattern(g, p, 'rgba(255,255,255,.35)', x, y - h, w, h);
}

const DRAW = {
  cloud(g, p, C) { g.fillStyle = 'rgba(255,255,255,.92)'; ell(g, 0, 2, 20, 9, 1); circ(g, -10, -3, 9, 1); circ(g, 2, -7, 12, 1); circ(g, 13, -2, 8, 1); g.fillStyle = 'rgba(180,200,230,.5)'; ell(g, 2, 7, 17, 5, 1); },
  sun(g, p, C) { glow(g, 0, 0, 30, '#ffd93a'); g.strokeStyle = '#ffb43a'; g.lineWidth = 3; g.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const a = i * 0.785 + p.v; line(g, Math.cos(a) * 15, Math.sin(a) * 15, Math.cos(a) * 21, Math.sin(a) * 21, 3, '#ffb43a'); }
    g.fillStyle = '#ffd93a'; circ(g, 0, 0, 13, 1); g.fillStyle = '#ffb43a'; circ(g, -4, -3, 3, 1); circ(g, 5, 4, 2.4, 1); },
  moon(g, p, C) { glow(g, 0, 0, 28, '#f4f1de'); g.fillStyle = '#f7eec8'; circ(g, 0, 0, 14, 1);
    g.fillStyle = 'rgba(120,110,160,.85)'; circ(g, 7, -4, 12, 1); g.fillStyle = '#e8dba8'; circ(g, -7, 5, 2.6, 1); circ(g, -3, -8, 2, 1); },
  star(g, p, C) { const n = p.n || 3; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 15, y = (i % 2) * 7 - 3;
    g.fillStyle = '#ffe9a3'; g.beginPath();
    for (let k = 0; k < 10; k++) { const a = k * 0.628 - 1.57, r = k % 2 ? 3 : 7.5; g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); }
    g.closePath(); g.fill(); } },
  bird(g, p, C) { const n = p.n || 3; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 16, y = (i % 2) * 8 - 4;
    g.strokeStyle = shade(C, 0.75); g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath();
    g.arc(x - 6, y, 6, 3.6, 5.9); g.stroke(); g.beginPath(); g.arc(x + 6, y, 6, 3.5, 5.8); g.stroke();
    g.fillStyle = C; ell(g, x, y + 1, 4.5, 3, 1); } },
  kite(g, p, C) { line(g, 0, 8, -8, 24, 1.2, 'rgba(60,50,40,.6)');
    g.fillStyle = C; tri(g, 0, -20, 14, 0, 0, 10, 1); g.fillStyle = shade(C, 0.72); tri(g, 0, -20, -14, 0, 0, 10, 1);
    g.fillStyle = '#ffffff'; tri(g, 0, -20, 14, 0, -14, 0, 1);
    for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? C : '#ffd93a'; tri(g, -8 + i * 2, 14 + i * 5, -2 + i * 2, 16 + i * 5, -6 + i * 2, 20 + i * 5, 1); } },
  balloon(g, p, C) { line(g, 0, 12, 0, 24, 1.2, 'rgba(60,50,40,.6)');
    g.fillStyle = C; ell(g, 0, -4, 13, 16, 1);
    g.beginPath(); g.ellipse(0, -4, 13, 16, 0, 0, 6.2832); pattern(g, p, 'rgba(255,255,255,.45)', -13, -20, 26, 32);
    g.fillStyle = 'rgba(255,255,255,.5)'; ell(g, -5, -11, 4, 7, 1); g.fillStyle = shade(C, 0.7); tri(g, -3, 11, 3, 11, 0, 16, 1); },
  mountain(g, p, C) { g.fillStyle = shade(C, 0.85); tri(g, -26, 24, 0, -22, 26, 24, 1);
    g.fillStyle = shade(C, 0.65); tri(g, 0, -22, 26, 24, 4, 24, 1);
    g.fillStyle = '#ffffff'; tri(g, -7, -11, 0, -22, 8, -10, 1); tri(g, -2, -8, 3, -13, 6, -7, 1); },
  volcano(g, p, C) { g.fillStyle = '#7a5a52'; tri(g, -26, 24, -6, -18, 26, 24, 1);
    g.fillStyle = '#5e423c'; tri(g, -6, -18, 8, -18, 26, 24, 1);
    g.fillStyle = '#ff6b35'; ell(g, 1, -18, 8, 3, 1);
    g.strokeStyle = '#ff8c42'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -16); g.quadraticCurveTo(-4, 0, -8, 14); g.stroke();
    g.fillStyle = 'rgba(240,240,240,.75)'; circ(g, 2, -26, 6, 1); circ(g, 9, -30, 8, 1); circ(g, 17, -27, 5, 1); },
  tree(g, p, C) { g.fillStyle = '#7a4a2b'; rect(g, -3, 2, 6, 22, 1);
    g.fillStyle = shade(C, 0.8); circ(g, -11, -4, 11, 1); circ(g, 11, -4, 11, 1);
    g.fillStyle = C; circ(g, 0, -13, 14, 1); circ(g, -8, -8, 10, 1);
    g.fillStyle = '#ff5d5d'; circ(g, -7, -14, 2.4, 1); circ(g, 6, -9, 2.4, 1); circ(g, 1, -19, 2.2, 1); },
  pine(g, p, C) { g.fillStyle = '#6e4525'; rect(g, -2.5, 12, 5, 12, 1);
    for (let i = 0; i < 3; i++) { g.fillStyle = shade(C, 0.75 + i * 0.14); tri(g, -16 + i * 3.5, 14 - i * 11, 0, -8 - i * 11, 16 - i * 3.5, 14 - i * 11, 1); } },
  bamboo(g, p, C) { for (let i = -1; i <= 1; i++) { const x = i * 9;
      g.fillStyle = i ? shade(C, 0.82) : C; rect(g, x - 3, -24, 6, 48, 1);
      g.fillStyle = 'rgba(0,0,0,.22)'; for (let y = -14; y < 22; y += 12) rect(g, x - 3, y, 6, 2.4, 1);
      g.fillStyle = shade(C, 1.15); ell(g, x + 8, -18 + Math.abs(i) * 6, 8, 3, 1); ell(g, x - 8, -8 + Math.abs(i) * 5, 7, 2.6, 1); } },
  palm(g, p, C) { g.strokeStyle = '#8a5a2b'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 24); g.quadraticCurveTo(3, 2, 9, -12); g.stroke();
    g.strokeStyle = C; g.lineWidth = 3.4;
    for (let i = 0; i < 6; i++) { const a = -0.4 - i * 0.5; g.beginPath(); g.moveTo(9, -12);
      g.quadraticCurveTo(9 + Math.cos(a) * 16, -12 + Math.sin(a) * 13 - 5, 9 + Math.cos(a) * 24, -12 + Math.sin(a) * 16 + 6); g.stroke(); }
    g.fillStyle = '#6e4525'; circ(g, 6, -9, 3.4, 1); circ(g, 12, -8, 3.2, 1); },
  house(g, p, C, W) { g.fillStyle = shade(C, 1.12); rect(g, -17, -4, 34, 28, 1);
    g.fillStyle = 'rgba(0,0,0,.1)'; rect(g, 8, -4, 9, 28, 1);
    roof(g, p, -19, -4, 38, 15, shade(C, 0.68));
    win(g, p, -13, 2, 9, 10); win(g, p, 5, 2, 9, 10);
    g.fillStyle = '#6e4525'; rect(g, -4, 10, 8, 14, 1); g.fillStyle = '#ffd93a'; circ(g, 2.4, 17, 1.3, 1);
    g.fillStyle = '#9e9e9e'; rect(g, 10, -20, 5, 9, 1); },
  shop(g, p, C, W) { g.fillStyle = shade(C, 1.15); rect(g, -19, -8, 38, 32, 1);
    g.fillStyle = C; rect(g, -21, -14, 42, 7, 1);
    g.beginPath(); g.rect(-21, -14, 42, 7); pattern(g, p, 'rgba(255,255,255,.5)', -21, -14, 42, 7);
    win(g, p, -16, 0, 13, 13); win(g, p, 4, 0, 13, 13);
    g.fillStyle = '#ffffff'; rect(g, -14, -24, 28, 9, 1); g.strokeStyle = shade(C, 0.7); g.lineWidth = 1.6; g.strokeRect(-14, -24, 28, 9);
    g.fillStyle = '#33304a'; g.font = 'bold 7px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(p.text || 'TOKO', 0, -19.2); },
  hut(g, p, C) { g.fillStyle = '#c9a86a'; rect(g, -14, 0, 28, 24, 1);
    g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 4; y < 24; y += 5) rect(g, -14, y, 28, 1.6, 1);
    g.fillStyle = '#a8843e'; tri(g, -20, 2, 0, -18, 20, 2, 1);
    g.fillStyle = '#8a6a30'; tri(g, 0, -18, 20, 2, 2, 2, 1);
    g.fillStyle = p.open ? '#2a1e10' : '#6e4525'; rect(g, -5, 8, 10, 16, 1);
    if (p.open) { g.fillStyle = '#8a5a2b'; rect(g, 5, 8, 4, 16, 1); }
    win(g, p, -12, 6, 6, 7); },
  tower(g, p, C) { g.fillStyle = shade(C, 1.05); rect(g, -9, -16, 18, 40, 1);
    g.fillStyle = 'rgba(0,0,0,.14)'; rect(g, 3, -16, 6, 40, 1);
    roof(g, p, -12, -16, 24, 12, shade(C, 0.62));
    win(g, p, -5, -10, 10, 9); win(g, p, -5, 3, 10, 9);
    g.fillStyle = '#6e4525'; rect(g, -4, 14, 8, 10, 1); line(g, 0, -28, 0, -34, 2, '#555'); },
  lighthouse(g, p, C) { g.fillStyle = '#f4f1de'; tri(g, -10, 24, -6, -16, 6, -16, 1); tri(g, 10, 24, 6, -16, -6, -16, 1);
    g.fillStyle = C; g.beginPath(); g.moveTo(-8.4, 8); g.lineTo(8.4, 8); g.lineTo(7.2, -4); g.lineTo(-7.2, -4); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-9.6, 20); g.lineTo(9.6, 20); g.lineTo(8.8, 13); g.lineTo(-8.8, 13); g.closePath(); g.fill();
    if (p.lit) { glow(g, 0, -20, 26, '#ffd93a'); g.fillStyle = 'rgba(255,233,163,.35)';
      tri(g, 0, -20, 30, -28, 30, -12, 1); }
    g.fillStyle = p.lit ? '#ffe9a3' : '#33415e'; rect(g, -5, -25, 10, 9, 1);
    g.fillStyle = '#33304a'; tri(g, -7, -25, 0, -32, 7, -25, 1); rect(g, -3, 14, 6, 10, 1); },
  temple(g, p, C) { g.fillStyle = shade(C, 1.1); rect(g, -18, 8, 36, 16, 1);
    for (let i = 0; i < 3; i++) { const w = 42 - i * 10, y = 8 - i * 10;
      g.fillStyle = shade(C, 0.62 + i * 0.1); tri(g, -w / 2, y, 0, y - 9, w / 2, y, 1);
      g.fillStyle = shade(C, 1.05); rect(g, -w / 2 + 5, y, w - 10, 3.4, 1); }
    g.fillStyle = '#ffd93a'; circ(g, 0, -24, 3, 1);
    g.fillStyle = '#4a2e1a'; rect(g, -4, 13, 8, 11, 1); win(g, p, -14, 12, 7, 8); win(g, p, 8, 12, 7, 8); },
  bridge(g, p, C) { g.strokeStyle = shade(C, 0.8); g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.arc(0, 26, 26, 3.5, 5.93); g.stroke();
    g.strokeStyle = C; g.lineWidth = 2.4;
    for (let i = -2; i <= 2; i++) line(g, i * 10, 8 - Math.abs(i) * -2, i * 10, 20, 2.2, shade(C, 0.75));
    line(g, -26, 2, 26, 2, 3, shade(C, 0.9)); },
  boat(g, p, C) { g.fillStyle = shade(C, 0.8); g.beginPath(); g.moveTo(-22, 8); g.lineTo(22, 8); g.lineTo(15, 20); g.lineTo(-15, 20); g.closePath(); g.fill();
    g.fillStyle = C; rect(g, -22, 4, 44, 5, 1);
    g.beginPath(); g.rect(-22, 4, 44, 5); pattern(g, p, 'rgba(255,255,255,.5)', -22, 4, 44, 5);
    g.fillStyle = '#8a5a2b'; rect(g, -8, -4, 16, 8, 1); win(g, p, -5, -2, 9, 5);
    line(g, 12, 4, 12, -16, 2.4, '#6e4525'); g.fillStyle = '#ffd93a'; tri(g, 12, -16, 22, -12, 12, -8, 1);
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.beginPath(); g.arc(-8, 23, 7, 3.4, 6); g.stroke();
    g.beginPath(); g.arc(10, 23, 7, 3.4, 6); g.stroke(); },
  sailboat(g, p, C) { line(g, 0, 10, 0, -24, 2.6, '#6e4525');
    g.fillStyle = '#ffffff'; tri(g, 2, -23, 2, 6, 19, 6, 1);
    g.beginPath(); g.moveTo(2, -23); g.lineTo(2, 6); g.lineTo(19, 6); g.closePath(); pattern(g, p, rgba(C, 0.55), 2, -23, 17, 29);
    g.fillStyle = C; tri(g, -2, -18, -2, 6, -15, 6, 1);
    g.fillStyle = shade(C, 0.7); g.beginPath(); g.moveTo(-20, 10); g.lineTo(20, 10); g.lineTo(13, 20); g.lineTo(-13, 20); g.closePath(); g.fill(); },
  ship(g, p, C) { g.fillStyle = shade(C, 0.72); g.beginPath(); g.moveTo(-24, 10); g.lineTo(24, 10); g.lineTo(17, 22); g.lineTo(-18, 22); g.closePath(); g.fill();
    g.fillStyle = '#f4f1de'; rect(g, -16, -2, 30, 12, 1); rect(g, -10, -12, 18, 10, 1);
    for (let i = 0; i < 4; i++) win(g, p, -13 + i * 8, 2, 5, 5);
    g.fillStyle = '#33304a'; rect(g, 10, -20, 6, 12, 1); g.fillStyle = 'rgba(240,240,240,.8)';
    circ(g, 15, -24, 4.5, 1); circ(g, 20, -27, 3.6, 1); },
  ferris(g, p, C) { g.strokeStyle = shade(C, 0.85); g.lineWidth = 2.6;
    circ(g, 0, -4, 20, 0); g.stroke();
    for (let i = 0; i < 8; i++) { const a = i * 0.785 + p.v;
      line(g, 0, -4, Math.cos(a) * 20, -4 + Math.sin(a) * 20, 1.8, shade(C, 0.85));
      g.fillStyle = ['#ff5d5d', '#ffd93a', '#4ecdc4', '#ff8fab'][i % 4];
      rect(g, Math.cos(a) * 20 - 4, -4 + Math.sin(a) * 20 - 2, 8, 7, 1); }
    line(g, 0, -4, -12, 24, 3, '#55506e'); line(g, 0, -4, 12, 24, 3, '#55506e');
    g.fillStyle = '#ffd93a'; circ(g, 0, -4, 3.4, 1); },
  lantern(g, p, C) { line(g, 0, -24, 0, -15, 1.6, 'rgba(60,50,40,.7)');
    if (p.lit) glow(g, 0, 0, 24, '#ffb43a');
    g.fillStyle = p.lit ? C : shade(C, 0.55); ell(g, 0, 0, 12, 15, 1);
    g.strokeStyle = 'rgba(90,40,20,.45)'; g.lineWidth = 1.4;
    for (const k of [-0.6, 0, 0.6]) { g.beginPath(); g.ellipse(0, 0, Math.abs(k) * 12 + 2, 15, 0, 0, 6.2832); g.stroke(); }
    g.fillStyle = '#8a5a2b'; rect(g, -6, -17, 12, 3.4, 1); rect(g, -6, 13.6, 12, 3.4, 1);
    line(g, 0, 17, 0, 24, 2, '#d64550'); },
  lamp(g, p, C) { line(g, 0, 24, 0, -12, 3.4, '#3a4258'); line(g, 0, -12, 9, -16, 3, '#3a4258');
    if (p.lit) glow(g, 11, -13, 22, '#ffd93a');
    g.fillStyle = p.lit ? '#ffe9a3' : '#8a94a8'; circ(g, 11, -12, 5.4, 1);
    g.strokeStyle = '#3a4258'; g.lineWidth = 1.8; circ(g, 11, -12, 5.4, 0); g.stroke();
    g.fillStyle = '#3a4258'; rect(g, -6, 21, 12, 3.4, 1); },
  window(g, p, C) { g.fillStyle = shade(C, 1.08); rect(g, -14, -16, 28, 34, 1);
    if (p.open) { g.fillStyle = '#2a3248'; rect(g, -10, -12, 20, 26, 1);
      g.fillStyle = 'rgba(160,210,240,.75)'; tri(g, -10, -12, -18, -8, -18, 16, 1); tri(g, 10, -12, 18, -8, 18, 16, 1); }
    else win(g, p, -10, -12, 20, 26);
    g.fillStyle = C; rect(g, -16, 16, 32, 4, 1);
    g.fillStyle = '#ff8fab'; circ(g, -9, 14, 3, 1); circ(g, 0, 13, 3.2, 1); circ(g, 9, 14, 3, 1);
    g.fillStyle = '#5e9e6f'; ell(g, -4, 15, 5, 2.4, 1); ell(g, 5, 15, 5, 2.4, 1); },
  door(g, p, C) { g.fillStyle = shade(C, 1.1); rect(g, -13, -18, 26, 42, 1);
    g.fillStyle = p.open ? '#241a10' : shade(C, 0.72); rect(g, -8, -13, 16, 37, 1);
    if (p.open) { g.fillStyle = shade(C, 0.85); g.beginPath(); g.moveTo(8, -13); g.lineTo(17, -8); g.lineTo(17, 24); g.lineTo(8, 24); g.closePath(); g.fill();
      g.fillStyle = '#ffe9a3'; circ(g, 2, 2, 4, 1); }
    else { g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1.6; g.strokeRect(-5, -9, 10, 13); g.strokeRect(-5, 8, 10, 12);
      g.fillStyle = '#ffd93a'; circ(g, 5, 6, 1.8, 1); }
    roof(g, p, -15, -18, 30, 8, shade(C, 0.6)); },
  sign(g, p, C) { line(g, -9, 24, -9, -6, 3.4, '#6e4525'); line(g, 9, 24, 9, -6, 3.4, '#6e4525');
    g.fillStyle = C; rect(g, -20, -18, 40, 15, 1);
    g.beginPath(); g.rect(-20, -18, 40, 15); pattern(g, p, 'rgba(255,255,255,.35)', -20, -18, 40, 15);
    g.strokeStyle = shade(C, 0.65); g.lineWidth = 2; g.strokeRect(-20, -18, 40, 15);
    g.fillStyle = '#ffffff'; g.font = 'bold 8.5px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(p.text || 'SIGN', 0, -10.2); },
  flag(g, p, C) { line(g, -8, 24, -8, -22, 3, '#6e4525');
    g.fillStyle = C; g.beginPath(); g.moveTo(-8, -22); g.quadraticCurveTo(4, -26, 18, -20);
    g.quadraticCurveTo(5, -15, -8, -12); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-8, -22); g.quadraticCurveTo(4, -26, 18, -20); g.quadraticCurveTo(5, -15, -8, -12); g.closePath();
    pattern(g, p, 'rgba(255,255,255,.5)', -8, -26, 26, 14);
    g.fillStyle = '#ffd93a'; circ(g, -8, -24, 2.6, 1); },
  bunting(g, p, C) { g.strokeStyle = 'rgba(60,50,40,.65)'; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(-26, -14); g.quadraticCurveTo(0, 0, 26, -14); g.stroke();
    const cols = ['#ff5d5d', '#ffd93a', '#4ecdc4', '#ff8fab', '#7bd88a', '#5da9ff'];
    for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6, x = -26 + t * 52;
      const y = -14 + Math.sin(t * 3.1416) * 10;
      g.fillStyle = cols[(i + (p.c || 0)) % 6]; tri(g, x - 5, y - 2, x + 5, y - 2, x, y + 9, 1); } },
  umbrella(g, p, C) { line(g, 0, 24, 0, -2, 2.8, '#6e4525');
    if (p.open === false) { g.fillStyle = C; tri(g, -5, 8, 0, -20, 5, 8, 1); }
    else { g.fillStyle = C; g.beginPath(); g.arc(0, 0, 22, 3.1416, 0); g.closePath(); g.fill();
      g.beginPath(); g.arc(0, 0, 22, 3.1416, 0); g.closePath(); pattern(g, p, 'rgba(255,255,255,.45)', -22, -22, 44, 22);
      g.fillStyle = shade(C, 0.78); for (let i = 0; i < 4; i++) ell(g, -16 + i * 10.6, 0, 5.4, 3, 1);
      line(g, 0, -22, 0, -26, 2.4, '#6e4525'); } },
  person(g, p, C) { const skin = SKIN[p.v % 4];
    line(g, -3, 8, -6, 23, 4.6, shade(C, 0.55)); line(g, 3, 8, 7, 23, 4.6, shade(C, 0.55));
    g.fillStyle = C; g.beginPath(); g.moveTo(-8, 10); g.lineTo(-6, -8); g.lineTo(6, -8); g.lineTo(8, 10); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-8, 10); g.lineTo(-6, -8); g.lineTo(6, -8); g.lineTo(8, 10); g.closePath();
    pattern(g, p, 'rgba(255,255,255,.4)', -8, -8, 16, 18);
    line(g, -6, -5, -13, 5, 4, skin); line(g, 6, -5, 13, -1, 4, skin);
    g.fillStyle = skin; circ(g, 0, -14, 6.4, 1);
    g.fillStyle = '#3a2a1e'; g.beginPath(); g.arc(0, -15.4, 6.4, 3.3, 6.1); g.closePath(); g.fill();
    g.fillStyle = '#ffd93a'; rect(g, -7, -19, 14, 3, 1); },
  child(g, p, C) { const skin = SKIN[(p.v + 1) % 4];
    line(g, -2.6, 10, -5, 23, 4, shade(C, 0.6)); line(g, 2.6, 10, 6, 23, 4, shade(C, 0.6));
    g.fillStyle = C; rect(g, -7, -4, 14, 15, 1);
    g.beginPath(); g.rect(-7, -4, 14, 15); pattern(g, p, 'rgba(255,255,255,.45)', -7, -4, 14, 15);
    line(g, -6, -1, -12, -8, 3.6, skin); line(g, 6, -1, 12, 4, 3.6, skin);
    g.fillStyle = skin; circ(g, 0, -10, 6, 1);
    g.fillStyle = '#241a10'; circ(g, -4, -15, 3.4, 1); circ(g, 4, -15, 3.4, 1); circ(g, 0, -16, 3.6, 1); },
  cat(g, p, C) { g.strokeStyle = shade(C, 0.85); g.lineWidth = 3.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-12, 12); g.quadraticCurveTo(-20, 2, -15, -8); g.stroke();
    g.fillStyle = C; ell(g, 0, 12, 13, 8, 1); circ(g, 11, 2, 7.6, 1);
    tri(g, 5, -3, 7, -11, 10, -4, 1); tri(g, 12, -4, 16, -11, 17, -2, 1);
    g.fillStyle = '#ff8fab'; tri(g, 6.4, -4.6, 7.4, -9, 9.4, -4.8, 1);
    g.fillStyle = 'rgba(0,0,0,.35)'; rect(g, -8, 6, 3, 9, 1); rect(g, 0, 5, 3, 10, 1);
    g.fillStyle = '#241a10'; circ(g, 13.4, 1, 1.3, 1);
    line(g, -6, 19, -6, 24, 3.4, shade(C, 0.8)); line(g, 7, 19, 7, 24, 3.4, shade(C, 0.8)); },
  dog(g, p, C) { g.strokeStyle = shade(C, 0.85); g.lineWidth = 3.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-13, 8); g.quadraticCurveTo(-20, 0, -17, -6); g.stroke();
    g.fillStyle = C; ell(g, 0, 10, 14, 8.4, 1); circ(g, 13, 1, 7.4, 1);
    g.fillStyle = shade(C, 0.7); ell(g, 9, -2, 3.6, 7, 1);
    g.fillStyle = shade(C, 1.15); ell(g, 18, 4, 5, 3.6, 1);
    g.fillStyle = '#241a10'; circ(g, 22, 3, 1.8, 1); circ(g, 14.6, -1, 1.4, 1);
    g.fillStyle = '#d64550'; rect(g, 7, 5, 8, 3.4, 1);
    line(g, -8, 17, -8, 24, 3.8, shade(C, 0.8)); line(g, 8, 17, 8, 24, 3.8, shade(C, 0.8)); },
  bicycle(g, p, C) { g.strokeStyle = '#33304a'; g.lineWidth = 2.6;
    circ(g, -13, 14, 9, 0); g.stroke(); circ(g, 14, 14, 9, 0); g.stroke();
    g.strokeStyle = C; g.lineWidth = 3;
    line(g, -13, 14, -2, -2, 3, C); line(g, -2, -2, 11, -4, 3, C); line(g, 11, -4, 14, 14, 3, C);
    line(g, -13, 14, 2, 13, 3, C); line(g, 2, 13, -2, -2, 3, C);
    line(g, -6, -6, 1, -6, 3.4, '#6e4525'); line(g, 11, -4, 15, -9, 2.6, '#33304a');
    g.fillStyle = '#c9a86a'; rect(g, 13, -6, 9, 7, 1); },
  cart(g, p, C) { g.fillStyle = C; rect(g, -18, -6, 36, 16, 1);
    g.beginPath(); g.rect(-18, -6, 36, 16); pattern(g, p, 'rgba(255,255,255,.35)', -18, -6, 36, 16);
    g.fillStyle = shade(C, 0.7); rect(g, -18, -10, 36, 5, 1);
    for (const x of [-11, 11]) { g.fillStyle = '#6e4525'; circ(g, x, 16, 7.6, 1);
      g.fillStyle = '#c9a86a'; circ(g, x, 16, 3, 1);
      line(g, x - 7, 16, x + 7, 16, 1.8, '#c9a86a'); line(g, x, 9, x, 23, 1.8, '#c9a86a'); }
    g.fillStyle = '#ff8fab'; circ(g, -10, -13, 5, 1); g.fillStyle = '#ffd93a'; circ(g, 0, -15, 5.4, 1);
    g.fillStyle = '#7bd88a'; circ(g, 10, -13, 5, 1);
    line(g, 18, 2, 26, -4, 3, '#6e4525'); },
  car(g, p, C) { g.fillStyle = C; g.beginPath(); g.moveTo(-23, 12); g.lineTo(-20, 0); g.lineTo(-8, -2);
    g.lineTo(-3, -13); g.lineTo(10, -13); g.lineTo(16, -2); g.lineTo(23, 2); g.lineTo(23, 12); g.closePath(); g.fill();
    g.fillStyle = 'rgba(190,230,250,.9)'; rect(g, -2, -11, 11, 8, 1); rect(g, -14, -9, 9, 7, 1);
    g.fillStyle = '#33304a'; circ(g, -13, 14, 7, 1); circ(g, 14, 14, 7, 1);
    g.fillStyle = '#e8e8e8'; circ(g, -13, 14, 3, 1); circ(g, 14, 14, 3, 1);
    g.fillStyle = p.lit ? '#ffe9a3' : '#c9c9c9'; circ(g, 21, 6, 2.8, 1);
    if (p.lit) glow(g, 23, 6, 14, '#ffd93a'); },
  train(g, p, C) { g.fillStyle = C; rect(g, -25, -12, 42, 24, 1);
    g.beginPath(); g.rect(-25, -12, 42, 24); pattern(g, p, 'rgba(255,255,255,.3)', -25, -12, 42, 24);
    g.fillStyle = shade(C, 0.7); rect(g, -25, -17, 42, 6, 1); rect(g, 17, -6, 8, 18, 1);
    for (let i = 0; i < 4; i++) win(g, p, -21 + i * 10, -8, 7, 8);
    g.fillStyle = '#33304a'; rect(g, -25, 12, 50, 4, 1);
    for (const x of [-16, -2, 12]) { circ(g, x, 19, 5.4, 1); g.fillStyle = '#9e9e9e'; circ(g, x, 19, 2, 1); g.fillStyle = '#33304a'; }
    g.fillStyle = p.lit ? '#ffe9a3' : '#c9c9c9'; circ(g, 23, 2, 3.4, 1);
    if (p.lit) glow(g, 25, 2, 16, '#ffd93a'); },
  bus(g, p, C) { g.fillStyle = C; rect(g, -24, -16, 48, 28, 1);
    g.beginPath(); g.rect(-24, -16, 48, 28); pattern(g, p, 'rgba(255,255,255,.3)', -24, -16, 48, 28);
    for (let i = 0; i < 4; i++) win(g, p, -20 + i * 11, -12, 8.6, 9);
    g.fillStyle = '#ffffff'; rect(g, -12, 1, 24, 6, 1);
    g.fillStyle = '#33304a'; g.font = 'bold 5.4px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(p.text || 'BUS', 0, 4.2);
    g.fillStyle = '#33304a'; circ(g, -14, 15, 6.4, 1); circ(g, 14, 15, 6.4, 1);
    g.fillStyle = '#e8e8e8'; circ(g, -14, 15, 2.6, 1); circ(g, 14, 15, 2.6, 1); },
  stall(g, p, C) { line(g, -16, 24, -16, -6, 3.4, '#6e4525'); line(g, 16, 24, 16, -6, 3.4, '#6e4525');
    g.fillStyle = C; g.beginPath(); g.moveTo(-22, -6); g.lineTo(-17, -19); g.lineTo(17, -19); g.lineTo(22, -6); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-22, -6); g.lineTo(-17, -19); g.lineTo(17, -19); g.lineTo(22, -6); g.closePath();
    pattern(g, p, 'rgba(255,255,255,.55)', -22, -19, 44, 13);
    g.fillStyle = '#8a5a2b'; rect(g, -18, 8, 36, 6, 1); rect(g, -16, 14, 4, 10, 1); rect(g, 12, 14, 4, 10, 1);
    const goods = ['#ff5d5d', '#ffb43a', '#7bd88a', '#ff8fab', '#ffd93a'];
    for (let i = 0; i < 5; i++) { g.fillStyle = goods[(i + p.c) % 5]; circ(g, -13 + i * 6.6, 4, 3.6, 1); circ(g, -10 + i * 6.6, 0, 3, 1); }
    if (p.lit) glow(g, 0, -2, 22, '#ffb43a'); },
  crate(g, p, C) { g.fillStyle = '#c9a86a'; rect(g, -15, -8, 30, 30, 1);
    g.strokeStyle = '#8a6a30'; g.lineWidth = 2.6; g.strokeRect(-15, -8, 30, 30);
    line(g, -15, -8, 15, 22, 2.2, '#a8843e'); line(g, 15, -8, -15, 22, 2.2, '#a8843e');
    g.fillStyle = C; circ(g, -7, -12, 5, 1); circ(g, 2, -14, 5.4, 1); circ(g, 10, -11, 4.6, 1); },
  barrel(g, p, C) { g.fillStyle = shade(C, 0.95); g.beginPath(); g.moveTo(-11, -14); g.quadraticCurveTo(-16, 4, -11, 22);
    g.lineTo(11, 22); g.quadraticCurveTo(16, 4, 11, -14); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(70,45,20,.6)'; g.lineWidth = 2.4;
    for (const y of [-8, 4, 16]) { g.beginPath(); g.moveTo(-13.4, y); g.quadraticCurveTo(0, y + 3, 13.4, y); g.stroke(); }
    g.fillStyle = shade(C, 1.15); ell(g, 0, -14, 11, 3.6, 1); },
  jar(g, p, C) { g.fillStyle = C; g.beginPath(); g.moveTo(-6, -16); g.quadraticCurveTo(-15, -6, -13, 8);
    g.quadraticCurveTo(-11, 22, 0, 22); g.quadraticCurveTo(11, 22, 13, 8); g.quadraticCurveTo(15, -6, 6, -16); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-6, -16); g.quadraticCurveTo(-15, -6, -13, 8); g.quadraticCurveTo(-11, 22, 0, 22);
    g.quadraticCurveTo(11, 22, 13, 8); g.quadraticCurveTo(15, -6, 6, -16); g.closePath();
    pattern(g, p, 'rgba(255,255,255,.45)', -14, -10, 28, 30);
    g.fillStyle = shade(C, 0.7); rect(g, -7, -20, 14, 5, 1);
    g.fillStyle = 'rgba(255,255,255,.45)'; ell(g, -6, 0, 3, 9, 1); },
  basket(g, p, C) { g.fillStyle = '#c9a86a'; g.beginPath(); g.moveTo(-16, -2); g.lineTo(16, -2); g.lineTo(11, 22); g.lineTo(-11, 22); g.closePath(); g.fill();
    g.strokeStyle = '#8a6a30'; g.lineWidth = 2;
    for (const y of [4, 11, 18]) line(g, -15 + (y / 4), y, 15 - (y / 4), y, 2, '#a8843e');
    g.strokeStyle = '#8a6a30'; g.lineWidth = 2.8; g.beginPath(); g.arc(0, -2, 13, 3.3, 6.1); g.stroke();
    const goods = ['#ff5d5d', '#ffb43a', '#7bd88a', '#ff8fab'];
    for (let i = 0; i < 4; i++) { g.fillStyle = goods[(i + p.c) % 4]; circ(g, -10 + i * 6.8, -5, 4.4, 1); } },
  flower(g, p, C) { const n = p.n || 3; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 14, h = 12 + (i % 2) * 6;
      line(g, x, 24, x, 24 - h, 2.4, '#3e8e5a');
      g.fillStyle = '#5e9e6f'; ell(g, x + 4, 20 - h / 2, 4.6, 2.2, 1);
      g.fillStyle = C; for (let k = 0; k < 5; k++) { const a = k * 1.257; circ(g, x + Math.cos(a) * 4.6, 22 - h + Math.sin(a) * 4.6, 3.6, 1); }
      g.fillStyle = '#ffd93a'; circ(g, x, 22 - h, 3, 1); } },
  bush(g, p, C) { g.fillStyle = shade(C, 0.8); circ(g, -12, 12, 11, 1); circ(g, 12, 12, 11, 1);
    g.fillStyle = C; circ(g, 0, 4, 14, 1); circ(g, -8, 8, 10, 1);
    g.fillStyle = '#ff8fab'; circ(g, -9, 2, 2.6, 1); circ(g, 5, -2, 2.6, 1); circ(g, 11, 9, 2.4, 1); circ(g, -2, 11, 2.4, 1); },
  grass(g, p, C) { const n = p.n || 5; g.strokeStyle = C; g.lineCap = 'round';
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 7;
      g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, 24);
      g.quadraticCurveTo(x + (i % 2 ? 4 : -4), 12, x + (i % 2 ? 8 : -8), 4 + (i % 3) * 4); g.stroke(); } },
  rock(g, p, C) { g.fillStyle = '#8a8fa3'; g.beginPath(); g.moveTo(-18, 22); g.lineTo(-13, 2); g.lineTo(-2, -8);
    g.lineTo(11, -4); g.lineTo(18, 10); g.lineTo(16, 22); g.closePath(); g.fill();
    g.fillStyle = '#aab0c2'; g.beginPath(); g.moveTo(-13, 2); g.lineTo(-2, -8); g.lineTo(6, 6); g.lineTo(-6, 12); g.closePath(); g.fill();
    g.fillStyle = '#5e9e6f'; ell(g, 8, -3, 6, 3, 1); },
  mushroom(g, p, C) { g.fillStyle = '#f4ead8'; rect(g, -5, 2, 10, 20, 1);
    g.fillStyle = C; g.beginPath(); g.arc(0, 4, 18, 3.1416, 0); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; circ(g, -8, -6, 3.4, 1); circ(g, 4, -11, 4, 1); circ(g, 11, -3, 2.8, 1);
    g.fillStyle = shade(C, 0.8); circ(g, 14, 16, 6, 1); g.fillStyle = '#f4ead8'; rect(g, 12, 16, 4, 7, 1); },
  fish(g, p, C) { const n = p.n || 3; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 17, y = (i % 2) * 9 - 4;
      g.fillStyle = C; ell(g, x, y, 8.4, 4.6, 1); tri(g, x + 7, y, x + 13, y - 5, x + 13, y + 5, 1);
      g.fillStyle = shade(C, 0.75); tri(g, x - 1, y - 4, x + 3, y - 8, x + 5, y - 3, 1);
      g.fillStyle = '#ffffff'; circ(g, x - 5, y - 1, 1.8, 1); g.fillStyle = '#241a10'; circ(g, x - 5.4, y - 1, 0.95, 1); } },
  duck(g, p, C) { g.fillStyle = '#ffffff'; ell(g, 0, 12, 14, 8.6, 1);
    g.fillStyle = shade(C, 1.0); ell(g, -2, 10, 8, 5, 1);
    g.fillStyle = '#ffffff'; circ(g, 12, 1, 6.6, 1);
    g.fillStyle = '#ffb43a'; ell(g, 19, 3.4, 5, 2.8, 1);
    g.fillStyle = '#241a10'; circ(g, 13.6, -1, 1.4, 1);
    g.strokeStyle = 'rgba(120,180,220,.8)'; g.lineWidth = 2;
    g.beginPath(); g.arc(0, 22, 13, 3.5, 5.9); g.stroke(); },
  frog(g, p, C) { g.fillStyle = C; ell(g, 0, 13, 14, 9, 1);
    circ(g, -7, 3, 5, 1); circ(g, 7, 3, 5, 1);
    g.fillStyle = '#ffffff'; circ(g, -7, 2, 3.6, 1); circ(g, 7, 2, 3.6, 1);
    g.fillStyle = '#241a10'; circ(g, -7, 2, 1.8, 1); circ(g, 7, 2, 1.8, 1);
    g.strokeStyle = shade(C, 0.65); g.lineWidth = 2; g.beginPath(); g.arc(0, 12, 7, 0.4, 2.7); g.stroke();
    g.fillStyle = shade(C, 1.18); ell(g, 0, 17, 8, 4.6, 1);
    ell(g, -15, 20, 6, 3.4, 1); ell(g, 15, 20, 6, 3.4, 1); },
  butterfly(g, p, C) { const n = p.n || 2; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 22, y = (i % 2) * 10 - 5;
      g.fillStyle = C; ell(g, x - 7, y - 4, 7.6, 5.4, 1); ell(g, x + 7, y - 4, 7.6, 5.4, 1);
      g.fillStyle = shade(C, 0.72); ell(g, x - 6, y + 4, 5.6, 4.2, 1); ell(g, x + 6, y + 4, 5.6, 4.2, 1);
      g.fillStyle = '#ffffff'; circ(g, x - 8, y - 5, 2, 1); circ(g, x + 8, y - 5, 2, 1);
      g.fillStyle = '#33304a'; ell(g, x, y, 2.2, 7.6, 1);
      line(g, x, y - 7, x - 5, y - 13, 1.6, '#33304a'); line(g, x, y - 7, x + 5, y - 13, 1.6, '#33304a'); } },
  bee(g, p, C) { const n = p.n || 2; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 22, y = (i % 2) * 9 - 4;
      g.fillStyle = 'rgba(255,255,255,.75)'; ell(g, x - 2, y - 7, 6, 3.6, 1); ell(g, x + 4, y - 7, 5.4, 3.2, 1);
      g.fillStyle = '#ffd93a'; ell(g, x, y, 9, 6.4, 1);
      g.fillStyle = '#33304a'; rect(g, x - 4, y - 6, 3.4, 12, 1); rect(g, x + 2, y - 6, 3.4, 12, 1);
      circ(g, x - 7, y - 2, 1.5, 1); } },
  book(g, p, C) { if (p.open) { g.fillStyle = '#f7efdc';
        g.beginPath(); g.moveTo(0, -10); g.quadraticCurveTo(-12, -15, -20, -11); g.lineTo(-20, 14);
        g.quadraticCurveTo(-10, 10, 0, 14); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(0, -10); g.quadraticCurveTo(12, -15, 20, -11); g.lineTo(20, 14);
        g.quadraticCurveTo(10, 10, 0, 14); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(90,70,50,.55)'; g.lineWidth = 1.6;
        for (let i = 0; i < 4; i++) { line(g, -16, -6 + i * 5, -4, -8 + i * 5, 1.5, 'rgba(90,70,50,.55)');
          line(g, 4, -8 + i * 5, 16, -6 + i * 5, 1.5, 'rgba(90,70,50,.55)'); }
        g.fillStyle = C; rect(g, -21, 13, 42, 4, 1); }
      else { g.fillStyle = C; rect(g, -13, -18, 26, 38, 1);
        g.beginPath(); g.rect(-13, -18, 26, 38); pattern(g, p, 'rgba(255,255,255,.35)', -13, -18, 26, 38);
        g.fillStyle = '#f7efdc'; rect(g, 9, -15, 4, 32, 1);
        g.fillStyle = '#ffffff'; rect(g, -9, -12, 15, 10, 1);
        g.fillStyle = '#33304a'; g.font = 'bold 6px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(p.text || 'BUKU', -1.5, -6.8);
        g.fillStyle = '#ffd93a'; circ(g, -1, 8, 3.4, 1); } },
  shelf(g, p, C) { g.fillStyle = '#6e4525'; rect(g, -19, -24, 38, 48, 1);
    const cols = ['#d64550', '#f2a541', '#4ecdc4', '#5da9ff', '#7bd88a', '#ff8fab', '#ffd93a'];
    for (let r = 0; r < 3; r++) { const y = -20 + r * 15;
      g.fillStyle = '#4a2e1a'; rect(g, -16, y, 32, 12, 1);
      let x = -15; for (let i = 0; i < 6; i++) { const w = 3.6 + ((i * 7 + r * 3 + p.c) % 3);
        g.fillStyle = cols[(i + r * 2 + p.c) % 7]; rect(g, x, y + 1.6, w, 10.4, 1); x += w + 1.2; }
      g.fillStyle = '#8a5a2b'; rect(g, -19, y + 12, 38, 3, 1); } },
  teapot(g, p, C) { g.fillStyle = C; ell(g, 0, 8, 15, 12, 1);
    g.beginPath(); g.ellipse(0, 8, 15, 12, 0, 0, 6.2832); pattern(g, p, 'rgba(255,255,255,.4)', -15, -4, 30, 24);
    g.strokeStyle = shade(C, 0.75); g.lineWidth = 3.4; g.lineCap = 'round';
    g.beginPath(); g.arc(15, 6, 7, -1.2, 1.5); g.stroke();
    g.fillStyle = shade(C, 0.8); tri(g, -13, 2, -23, -6, -12, 10, 1);
    rect(g, -7, -7, 14, 4.4, 1); circ(g, 0, -10, 3.4, 1);
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-19, -10); g.quadraticCurveTo(-23, -16, -19, -21); g.stroke(); },
  cup(g, p, C) { g.fillStyle = C; g.beginPath(); g.moveTo(-11, -8); g.lineTo(11, -8); g.lineTo(8, 14);
      g.quadraticCurveTo(0, 18, -8, 14); g.closePath(); g.fill();
    g.strokeStyle = shade(C, 0.75); g.lineWidth = 3; g.beginPath(); g.arc(13, 2, 6, -1.3, 1.4); g.stroke();
    g.fillStyle = '#6e4525'; ell(g, 0, -8, 11, 3.2, 1);
    g.fillStyle = shade(C, 0.8); ell(g, 0, 19, 14, 3.4, 1);
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-4, -13); g.quadraticCurveTo(-7, -18, -4, -23); g.stroke();
    g.beginPath(); g.moveTo(4, -13); g.quadraticCurveTo(1, -18, 4, -23); g.stroke(); },
  chair(g, p, C) { g.fillStyle = C; rect(g, -11, -18, 5, 26, 1); rect(g, -11, -18, 22, 5, 1); rect(g, -11, -8, 22, 4.4, 1);
    rect(g, -13, 6, 27, 5, 1);
    line(g, -10, 11, -11, 24, 3.6, shade(C, 0.75)); line(g, 11, 11, 12, 24, 3.6, shade(C, 0.75));
    g.fillStyle = '#ff8fab'; rect(g, -11, 1.6, 23, 5, 1); },
  table(g, p, C) { g.fillStyle = C; rect(g, -21, -6, 42, 5.4, 1);
    g.beginPath(); g.rect(-21, -6, 42, 5.4); pattern(g, p, 'rgba(255,255,255,.4)', -21, -6, 42, 5.4);
    line(g, -16, 0, -18, 24, 3.8, shade(C, 0.7)); line(g, 16, 0, 18, 24, 3.8, shade(C, 0.7));
    g.fillStyle = '#ffffff'; ell(g, -8, -9, 7, 2.6, 1);
    g.fillStyle = '#ff5d5d'; circ(g, -10, -12, 3, 1); circ(g, -5, -12.4, 3, 1);
    g.fillStyle = '#4ecdc4'; rect(g, 6, -14, 7, 8, 1); },
  clock(g, p, C) { line(g, 0, 24, 0, 10, 4, '#5a4632');
    g.fillStyle = '#f7efdc'; circ(g, 0, -6, 16, 1);
    g.strokeStyle = C; g.lineWidth = 4; circ(g, 0, -6, 16, 0); g.stroke();
    for (let i = 0; i < 12; i++) { const a = i * 0.524;
      line(g, Math.cos(a) * 12.4, -6 + Math.sin(a) * 12.4, Math.cos(a) * 14.4, -6 + Math.sin(a) * 14.4, 1.8, '#55506e'); }
    const ha = (p.v % 12) * 0.524 - 1.57, ma = ((p.v * 7) % 60) * 0.105 - 1.57;
    line(g, 0, -6, Math.cos(ha) * 8, -6 + Math.sin(ha) * 8, 3, '#33304a');
    line(g, 0, -6, Math.cos(ma) * 12, -6 + Math.sin(ma) * 12, 2.2, '#d64550');
    g.fillStyle = '#33304a'; circ(g, 0, -6, 2, 1); },
  anchor(g, p, C) { g.strokeStyle = shade(C, 0.8); g.lineWidth = 4.4; g.lineCap = 'round';
    circ(g, 0, -17, 5, 0); g.stroke();
    line(g, 0, -12, 0, 18, 4.4, shade(C, 0.8));
    line(g, -11, -6, 11, -6, 3.6, shade(C, 0.8));
    g.beginPath(); g.arc(0, 2, 17, 0.35, 2.79); g.stroke();
    g.fillStyle = shade(C, 0.8); tri(g, -19, 6, -11, 2, -13, 12, 1); tri(g, 19, 6, 11, 2, 13, 12, 1); },
  wheel(g, p, C) { g.strokeStyle = '#5a4632'; g.lineWidth = 4.4; circ(g, 0, 0, 19, 0); g.stroke();
    g.strokeStyle = C; g.lineWidth = 3;
    for (let i = 0; i < 6; i++) { const a = i * 1.047 + p.v * 0.2;
      line(g, 0, 0, Math.cos(a) * 18, Math.sin(a) * 18, 3, C); }
    g.fillStyle = '#8a5a2b'; circ(g, 0, 0, 5.4, 1); g.fillStyle = '#ffd93a'; circ(g, 0, 0, 2.2, 1); },
  ladder(g, p, C) { line(g, -9, 24, -6, -22, 3.6, shade(C, 0.85)); line(g, 9, 24, 6, -22, 3.6, shade(C, 0.85));
    for (let i = 0; i < 6; i++) { const y = 17 - i * 7.4, w = 9 - i * 0.5;
      line(g, -w, y, w, y, 3, C); } },
  well(g, p, C) { g.fillStyle = '#9e8a7a'; rect(g, -15, 4, 30, 19, 1);
    g.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 9; y < 22; y += 6) rect(g, -15, y, 30, 2, 1);
    g.fillStyle = '#2a3248'; ell(g, 0, 4, 15, 4.4, 1);
    line(g, -14, 6, -14, -14, 3.6, '#6e4525'); line(g, 14, 6, 14, -14, 3.6, '#6e4525');
    roof(g, p, -18, -13, 36, 11, C);
    line(g, 0, -12, 0, 0, 1.8, 'rgba(60,50,40,.7)');
    g.fillStyle = '#8a5a2b'; rect(g, -5, -1, 10, 8, 1); },
  fence(g, p, C) { for (let i = 0; i < 5; i++) { const x = -20 + i * 10;
      g.fillStyle = i % 2 ? shade(C, 0.88) : C;
      g.beginPath(); g.moveTo(x - 3.4, 22); g.lineTo(x - 3.4, -8); g.lineTo(x, -14); g.lineTo(x + 3.4, -8); g.lineTo(x + 3.4, 22); g.closePath(); g.fill(); }
    g.fillStyle = shade(C, 0.72); rect(g, -24, -2, 48, 3.6, 1); rect(g, -24, 11, 48, 3.6, 1); },
  gate(g, p, C) { line(g, -17, 24, -17, -16, 4.4, '#6e4525'); line(g, 17, 24, 17, -16, 4.4, '#6e4525');
    roof(g, p, -21, -15, 42, 10, C);
    if (p.open) { g.strokeStyle = shade(C, 0.8); g.lineWidth = 3;
      g.beginPath(); g.moveTo(-17, 22); g.lineTo(-26, 14); g.lineTo(-26, -6); g.lineTo(-17, -10); g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(17, 22); g.lineTo(26, 14); g.lineTo(26, -6); g.lineTo(17, -10); g.closePath(); g.stroke(); }
    else { g.fillStyle = shade(C, 0.92); rect(g, -15, -10, 14, 33, 1); rect(g, 1, -10, 14, 33, 1);
      g.fillStyle = 'rgba(0,0,0,.2)'; rect(g, -15, 2, 30, 3, 1); rect(g, -15, 14, 30, 3, 1);
      g.fillStyle = '#ffd93a'; circ(g, -3, 8, 2, 1); circ(g, 3, 8, 2, 1); }
    if (p.lit) { glow(g, -17, -18, 15, '#ffb43a'); glow(g, 17, -18, 15, '#ffb43a'); } },
  statue(g, p, C) { g.fillStyle = '#9e9eb2'; rect(g, -13, 14, 26, 10, 1); rect(g, -9, 8, 18, 7, 1);
    g.fillStyle = shade(C, 0.9); ell(g, 0, -2, 8, 12, 1); circ(g, 0, -17, 6, 1);
    line(g, -6, -6, -15, 3, 4.4, shade(C, 0.9)); line(g, 6, -6, 14, -13, 4.4, shade(C, 0.9));
    g.fillStyle = '#ffd93a'; circ(g, 15, -15, 3.6, 1);
    if (p.lit) glow(g, 15, -15, 15, '#ffd93a'); },
  fountain(g, p, C) { g.fillStyle = '#aab0c2'; ell(g, 0, 17, 21, 7, 1);
    g.fillStyle = '#5ec8e8'; ell(g, 0, 15, 18, 5.4, 1);
    g.fillStyle = '#9e9eb2'; rect(g, -3.4, -6, 6.8, 20, 1); ell(g, 0, -7, 10, 3.6, 1);
    g.strokeStyle = 'rgba(140,220,250,.9)'; g.lineWidth = 2.2; g.lineCap = 'round';
    for (const dx of [-13, -6, 6, 13]) { g.beginPath(); g.moveTo(0, -12);
      g.quadraticCurveTo(dx * 0.7, -20, dx, 12); g.stroke(); }
    g.fillStyle = C; circ(g, 0, -14, 3.6, 1); },
  bench(g, p, C) { g.fillStyle = C; rect(g, -21, -4, 42, 4.6, 1); rect(g, -21, -15, 42, 4.2, 1); rect(g, -21, -9, 42, 3.6, 1);
    g.beginPath(); g.rect(-21, -4, 42, 4.6); pattern(g, p, 'rgba(255,255,255,.4)', -21, -4, 42, 4.6);
    line(g, -17, 1, -18, 24, 3.8, '#4a3a2a'); line(g, 17, 1, 18, 24, 3.8, '#4a3a2a');
    line(g, -19, -15, -19, 1, 3.4, '#4a3a2a'); line(g, 19, -15, 19, 1, 3.4, '#4a3a2a'); },
};

export function drawProp(g, p, world) {
  if (p.hidden) return;
  const C = world.cols[((p.c % world.cols.length) + world.cols.length) % world.cols.length];
  const u = p.s / 50;
  g.save();
  g.translate(p.x, p.y);
  if (p.shadow !== false && p.layer >= 2) {
    g.fillStyle = 'rgba(20,16,40,.22)';
    g.beginPath(); g.ellipse(3 * u, 25 * u, 17 * u, 4.4 * u, 0, 0, 6.2832); g.fill();
  }
  g.rotate(p.rot || 0);
  g.scale((p.flip ? -1 : 1) * u, u);
  const fn = DRAW[p.kind] || DRAW.crate;
  fn(g, p, C, world);
  if (p.pair) { // mirrored twin standing beside the original
    g.save(); g.translate(p.pairSide ? -34 : 34, 4); g.scale(-0.82, 0.82);
    fn(g, { ...p, pair: 0 }, C, world); g.restore();
  }
  g.restore();
}
export const CLUSTER_KINDS = ['flower', 'bird', 'fish', 'star', 'grass', 'butterfly', 'bee'];
export const LIT_KINDS = ['lamp', 'lantern', 'window', 'house', 'shop', 'lighthouse', 'stall', 'train', 'car', 'gate', 'statue'];
export const OPEN_KINDS = ['door', 'window', 'umbrella', 'book', 'gate', 'hut'];
export const SIGN_KINDS = ['sign', 'shop', 'bus', 'book'];
