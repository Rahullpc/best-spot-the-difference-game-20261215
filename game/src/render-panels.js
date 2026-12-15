// Panel rendering: layered backdrop per world, ~118 props, thief footprints
// and escape meters, gold rings on caught thieves, magnifier lens.
import { Rng, shade, rgba, clamp } from './rng.js';
import { drawProp } from './props.js';
import { PW, PH } from './scene-gen.js';
import { thiefPos } from './thieves.js';

export const PANEL_L = { x: 16, y: 106, w: PW, h: PH };
export const PANEL_R = { x: 654, y: 106, w: PW, h: PH };
const offL = document.createElement('canvas'); offL.width = PW; offL.height = PH;
const offR = document.createElement('canvas'); offR.width = PW; offR.height = PH;

export function drawBackdrop(g, world, seedStr) {
  const rng = new Rng(seedStr + '-back');
  const sky = g.createLinearGradient(0, 0, 0, PH * 0.62);
  sky.addColorStop(0, world.sky[0]); sky.addColorStop(1, world.sky[1]);
  g.fillStyle = sky; g.fillRect(0, 0, PW, PH);
  // distant silhouette skyline
  g.fillStyle = world.far;
  if (world.back === 'roofs') {
    let x = -10;
    while (x < PW) { const w = rng.range(46, 86), h = rng.range(58, 128);
      g.fillRect(x, 228 - h, w, h + 30);
      g.beginPath(); g.moveTo(x - 4, 228 - h); g.lineTo(x + w / 2, 228 - h - rng.range(16, 30)); g.lineTo(x + w + 4, 228 - h); g.closePath(); g.fill();
      g.fillStyle = rgba(world.accent, 0.5);
      for (let i = 0; i < 5; i++) if (rng.chance(0.6)) g.fillRect(x + 7 + rng.range(0, w - 16), 228 - h + 12 + rng.range(0, h - 30), 5, 7);
      g.fillStyle = world.far; x += w + rng.range(2, 14); }
  } else if (world.back === 'shelves') {
    for (let r = 0; r < 3; r++) { const y = 36 + r * 66;
      g.fillRect(0, y + 44, PW, 7);
      let x = 6; while (x < PW - 12) { const w = rng.range(9, 20);
        g.fillStyle = rgba(world.cols[rng.int(0, 7)], 0.55); g.fillRect(x, y + rng.range(0, 8), w, 44); x += w + 3; }
      g.fillStyle = world.far; }
  } else if (world.back === 'forest') {
    for (let i = 0; i < 26; i++) { const x = rng.range(-10, PW), h = rng.range(90, 190), w = h * 0.34;
      g.beginPath(); g.moveTo(x - w / 2, 238); g.lineTo(x, 238 - h); g.lineTo(x + w / 2, 238); g.closePath(); g.fill(); }
  } else if (world.back === 'volcano') {
    g.beginPath(); g.moveTo(90, 238); g.lineTo(290, 44); g.lineTo(360, 44); g.lineTo(540, 238); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,120,60,.8)'; g.beginPath(); g.ellipse(325, 46, 36, 8, 0, 0, 6.2832); g.fill();
    g.fillStyle = world.far;
    g.beginPath(); g.moveTo(-20, 238); g.lineTo(120, 130); g.lineTo(250, 238); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(430, 238); g.lineTo(560, 140); g.lineTo(650, 238); g.closePath(); g.fill();
  } else { // hills / terraces
    for (let layer = 0; layer < 3; layer++) {
      g.fillStyle = layer === 0 ? world.far : shade(world.far, 1 + layer * 0.22);
      g.beginPath(); g.moveTo(0, 238);
      for (let x = 0; x <= PW; x += 38) g.lineTo(x, 196 - layer * 26 - Math.sin(x * 0.011 + layer * 2.2 + rng.range(0, 0.4)) * 34);
      g.lineTo(PW, 238); g.closePath(); g.fill();
    }
  }
  // ground
  const gr = g.createLinearGradient(0, 222, 0, PH);
  gr.addColorStop(0, world.mid); gr.addColorStop(0.35, world.groundC); gr.addColorStop(1, shade(world.groundC, 0.72));
  g.fillStyle = gr; g.fillRect(0, 222, PW, PH - 222);
  if (world.ground === 'water') {
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.lineCap = 'round';
    for (let i = 0; i < 46; i++) { const y = rng.range(232, PH - 12), x = rng.range(0, PW - 40), w = rng.range(14, 42);
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 3.4, x + w, y); g.stroke(); }
    g.fillStyle = rgba(world.accent, 0.2);
    for (let i = 0; i < 26; i++) g.fillRect(rng.range(0, PW), rng.range(230, PH - 8), rng.range(8, 30), 2.4);
  } else if (world.ground === 'terraces') {
    for (let i = 0; i < 6; i++) { const y = 238 + i * 40;
      g.fillStyle = i % 2 ? 'rgba(255,255,255,.13)' : 'rgba(0,0,0,.13)';
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= PW; x += 46) g.lineTo(x, y + Math.sin(x * 0.008 + i * 1.7) * 9);
      g.lineTo(PW, y + 22); g.lineTo(0, y + 22); g.closePath(); g.fill(); }
  } else if (world.ground === 'plaza') {
    g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 1.6;
    for (let i = 0; i < 7; i++) { const y = 244 + i * 36; g.beginPath(); g.moveTo(0, y); g.lineTo(PW, y); g.stroke(); }
    for (let i = 0; i < 13; i++) { g.beginPath(); g.moveTo(i * 52, 226); g.lineTo(i * 52 - 26, PH); g.stroke(); }
  } else {
    g.fillStyle = 'rgba(0,0,0,.18)';
    for (let i = 0; i < 60; i++) { g.beginPath(); g.ellipse(rng.range(0, PW), rng.range(232, PH), rng.range(8, 26), rng.range(3, 7), 0, 0, 6.2832); g.fill(); }
  }
  // texture speckle + soft vignette
  for (let i = 0; i < 240; i++) {
    g.fillStyle = rng.chance(0.5) ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.08)';
    g.fillRect(rng.range(0, PW), rng.range(0, PH), 2, 2);
  }
}

function paintScene(g, scene, props, seedStr) {
  drawBackdrop(g, scene.world, seedStr);
  for (const p of props) {
    if (p.ghost) { // vanished: translucent thief-shape carrying the object
      g.save(); g.globalAlpha = 0.5; drawProp(g, p, scene.world); g.restore();
      g.save(); g.translate(p.x, p.y - p.s * 0.42);
      g.fillStyle = 'rgba(40,32,60,.85)';
      g.beginPath(); g.ellipse(0, 0, p.s * 0.2, p.s * 0.24, 0, 0, 6.2832); g.fill();
      g.fillStyle = '#ffd93a'; g.font = `bold ${Math.max(9, p.s * 0.24)}px sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, 1);
      g.restore();
    } else drawProp(g, p, scene.world);
  }
}

function ring(g, x, y, r, col, num) {
  g.save();
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 7;
  g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.stroke();
  g.strokeStyle = col; g.lineWidth = 4.4;
  g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.stroke();
  g.fillStyle = col; g.beginPath(); g.arc(x + r * 0.72, y - r * 0.72, 11, 0, 6.2832); g.fill();
  g.fillStyle = '#241a10'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(num), x + r * 0.72, y - r * 0.72 + 0.5);
  g.restore();
}

export function renderPanels(g, G) {
  const scene = G.scene;
  paintScene(offL.getContext('2d'), scene, scene.propsL, G.seedStr);
  paintScene(offR.getContext('2d'), scene, scene.propsR, G.seedStr);
  for (const [panel, off, label, side] of [
    [PANEL_L, offL, 'ORIGINAL', 'L'], [PANEL_R, offR, "THE THIEVES' COPY", 'R']]) {
    g.save();
    g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 18; g.shadowOffsetY = 6;
    g.fillStyle = '#141126'; g.fillRect(panel.x - 3, panel.y - 3, panel.w + 6, panel.h + 6);
    g.restore();
    g.drawImage(off, panel.x, panel.y);
    if (side === 'R' && G.freezeT > 0) {
      g.fillStyle = 'rgba(140,220,255,.2)'; g.fillRect(panel.x, panel.y, panel.w, panel.h);
      g.strokeStyle = 'rgba(190,240,255,.9)'; g.lineWidth = 3; g.strokeRect(panel.x + 2, panel.y + 2, panel.w - 4, panel.h - 4);
    }
    // label tab
    g.fillStyle = side === 'L' ? '#2e8e8a' : '#d64550';
    g.beginPath(); g.roundRect(panel.x + 10, panel.y + 8, side === 'L' ? 104 : 168, 24, 7); g.fill();
    g.fillStyle = '#ffffff'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(label, panel.x + 10 + (side === 'L' ? 52 : 84), panel.y + 20.5);
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1.6;
    g.strokeRect(panel.x, panel.y, panel.w, panel.h);
    // thief traces on the copy
    if (side === 'R') {
      for (const d of scene.diffs) {
        if (d.state !== 'hiding') continue;
        const tp = thiefPos(scene, d);
        // footprints from the theft spot to the thief
        const steps = Math.max(2, Math.floor(d.escape * 9));
        for (let i = 1; i <= steps; i++) {
          const t = i / (steps + 1);
          const fx = d.x + (tp.x - d.x) * t + (i % 2 ? 4 : -4) * Math.abs(d.diry);
          const fy = d.y + (tp.y - d.y) * t + (i % 2 ? 4 : -4) * Math.abs(d.dirx);
          g.fillStyle = `rgba(255,240,200,${0.16 + t * 0.3})`;
          g.beginPath(); g.ellipse(panel.x + fx, panel.y + fy, 3.4, 2.2, Math.atan2(d.diry, d.dirx), 0, 6.2832); g.fill();
        }
        // escape meter
        const mw = 54, mx = panel.x + clamp(tp.x, 42, PW - 42) - mw / 2;
        const my = panel.y + clamp(tp.y - d.r - 16, 34, PH - 20);
        g.fillStyle = 'rgba(16,12,34,.72)';
        g.beginPath(); g.roundRect(mx - 3, my - 3, mw + 6, 14, 6); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 1.2; g.stroke();
        g.fillStyle = d.escape > 0.78 ? '#ff5d5d' : d.escape > 0.5 ? '#ffb43a' : '#7bd88a';
        g.beginPath(); g.roundRect(mx, my, Math.max(4, mw * d.escape), 8, 4); g.fill();
        g.fillStyle = '#fff'; g.font = 'bold 8px sans-serif'; g.textAlign = 'right';
        g.fillText('🏃', mx - 5, my + 3.4);
        if (d.hintGlow > 0) {
          g.strokeStyle = `rgba(255,217,58,${0.55 + 0.4 * Math.sin(G.t * 9)})`; g.lineWidth = 4;
          g.beginPath(); g.arc(panel.x + tp.x, panel.y + tp.y, d.r + 8 + Math.sin(G.t * 9) * 4, 0, 6.2832); g.stroke();
        }
      }
    }
    // rings for caught thieves, both panels
    for (const d of scene.diffs) {
      if (d.state === 'found' || d.state === 'ai') {
        const tp = thiefPos(scene, d);
        const px = side === 'L' ? d.x : tp.x, py = side === 'L' ? d.y : tp.y;
        ring(g, panel.x + px, panel.y + Math.min(py, PH - 34), Math.min(40, Math.max(23, d.r * 0.74)),
          d.state === 'found' ? '#ffd93a' : '#b8b8d8', d.foundOrder || 'AI');
      } else if (d.state === 'escaped' && side === 'L') {
        const x = panel.x + d.x, y = panel.y + d.y;
        g.strokeStyle = 'rgba(255,93,93,.85)'; g.lineWidth = 3.4; g.setLineDash([6, 5]);
        g.beginPath(); g.arc(x, y, Math.max(22, d.r * 0.8), 0, 6.2832); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#ff5d5d'; g.font = 'bold 11px sans-serif'; g.textAlign = 'center';
        g.fillText('ESCAPED', x, y - d.r - 6);
      }
    }
    // wrong-click marks
    for (const m of G.marks) {
      if (m.side !== side) continue;
      const a = clamp(m.t / 0.7, 0, 1);
      g.strokeStyle = `rgba(255,70,70,${a})`; g.lineWidth = 4; g.lineCap = 'round';
      const x = panel.x + m.x, y = panel.y + m.y, r = 13;
      g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x + r, y + r);
      g.moveTo(x + r, y - r); g.lineTo(x - r, y + r); g.stroke();
    }
    // expanding catch fx
    for (const f of G.fx) {
      if (f.side !== side) continue;
      g.strokeStyle = `rgba(255,217,58,${clamp(1 - f.t / 0.55, 0, 1)})`; g.lineWidth = 4;
      g.beginPath(); g.arc(panel.x + f.x, panel.y + f.y, 18 + f.t * 90, 0, 6.2832); g.stroke();
      g.fillStyle = `rgba(255,255,255,${clamp(1 - f.t / 0.55, 0, 1)})`;
      g.font = 'bold 17px sans-serif'; g.textAlign = 'center';
      g.fillText(f.text, panel.x + f.x, panel.y + f.y - 34 - f.t * 36);
    }
  }
  // keyboard crosshair
  if (G.cross.on && G.screen === 'play') {
    const panel = G.cross.side === 'L' ? PANEL_L : PANEL_R;
    const x = panel.x + G.cross.x, y = panel.y + G.cross.y;
    g.strokeStyle = '#ffffff'; g.lineWidth = 2.6;
    g.beginPath(); g.arc(x, y, 20, 0, 6.2832); g.stroke();
    g.strokeStyle = '#ffd93a'; g.lineWidth = 2;
    g.beginPath(); g.arc(x, y, 20, G.t * 2, G.t * 2 + 4.4); g.stroke();
    line2(g, x - 28, y, x - 10, y); line2(g, x + 10, y, x + 28, y);
    line2(g, x, y - 28, x, y - 10); line2(g, x, y + 10, x, y + 28);
    g.fillStyle = '#ffd93a'; g.beginPath(); g.arc(x, y, 2.6, 0, 6.2832); g.fill();
  }
  // magnifier lens over whichever panel the mouse is on
  if (G.lens && G.mouse.inside && G.screen === 'play') {
    const panel = G.mouse.x < PANEL_R.x ? PANEL_L : PANEL_R;
    const off = panel === PANEL_L ? offL : offR;
    const lx = clamp(G.mouse.x - panel.x, 0, PW), ly = clamp(G.mouse.y - panel.y, 0, PH);
    const R = 96, zoom = 2.0;
    g.save();
    g.beginPath(); g.arc(G.mouse.x, G.mouse.y, R, 0, 6.2832); g.clip();
    g.fillStyle = '#141126'; g.fillRect(G.mouse.x - R, G.mouse.y - R, R * 2, R * 2);
    g.drawImage(off, lx - R / zoom, ly - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
      G.mouse.x - R, G.mouse.y - R, R * 2, R * 2);
    g.restore();
    g.strokeStyle = '#ffd93a'; g.lineWidth = 5;
    g.beginPath(); g.arc(G.mouse.x, G.mouse.y, R, 0, 6.2832); g.stroke();
    g.strokeStyle = '#8a5a2b'; g.lineWidth = 11; g.lineCap = 'round';
    g.beginPath(); g.moveTo(G.mouse.x + R * 0.68, G.mouse.y + R * 0.68);
    g.lineTo(G.mouse.x + R * 1.06, G.mouse.y + R * 1.06); g.stroke();
    g.fillStyle = '#ffd93a'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center';
    g.fillText('×2', G.mouse.x, G.mouse.y - R - 9);
  }
}
function line2(g, x1, y1, x2, y2) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
