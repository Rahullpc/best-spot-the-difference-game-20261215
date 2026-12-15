// The escape engine: every unfound difference in the right panel walks toward
// its nearest edge, leaving footprints. Ring it before escape reaches 1.
import { clamp } from './rng.js';

export function thiefPos(scene, diff) {
  const rp = scene.propsR.find(p => p.id === diff.propId);
  return rp ? { x: rp.x, y: rp.y } : { x: diff.x, y: diff.y };
}
// Advance all hiding thieves. Returns diffs that escaped this tick.
export function updateThieves(scene, dt, secondsToEscape, frozen, zenCap) {
  const escaped = [];
  if (frozen) return escaped;
  for (const d of scene.diffs) {
    if (d.state !== 'hiding') continue;
    d.escape = clamp(d.escape + dt / secondsToEscape, 0, 1);
    if (zenCap) d.escape = Math.min(d.escape, 0.85);
    const rp = scene.propsR.find(p => p.id === d.propId);
    if (rp) {
      rp.x = rp.baseX + d.dirx * d.escape * d.edgeDist;
      rp.y = rp.baseY + d.diry * d.escape * d.edgeDist;
    }
    if (d.escape >= 1) { d.state = 'escaped'; if (rp) rp.hidden = true; escaped.push(d); }
  }
  return escaped;
}
// Resolve a ring attempt at panel-local (x, y). Works on either panel: the
// original spot and the thief's current spot both count.
export function ringAt(scene, x, y) {
  let best = null, bestD = 1e9;
  for (const d of scene.diffs) {
    if (d.state !== 'hiding') continue;
    const tp = thiefPos(scene, d);
    const dist = Math.min(Math.hypot(x - d.x, y - d.y), Math.hypot(x - tp.x, y - tp.y));
    if (dist < d.r && dist < bestD) { best = d; bestD = dist; }
  }
  return best;
}
export const remaining = (scene) => scene.diffs.filter(d => d.state === 'hiding').length;
export const foundCount = (scene) => scene.diffs.filter(d => d.state === 'found').length;
export const escapedCount = (scene) => scene.diffs.filter(d => d.state === 'escaped').length;
export const aiCount = (scene) => scene.diffs.filter(d => d.state === 'ai').length;
