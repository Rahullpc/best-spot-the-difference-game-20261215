// Procedural scene generator. A scene is ~118 layered vector props; exactly 9
// of them are stolen. Each theft applies one of 14 mutation kinds to the right
// panel copy, and that copy then walks toward the nearest edge (thieves.js).
import { Rng } from './rng.js';
import { WORLDS, THEFTS_PER_SCENE } from './worlds.js';
import { CLUSTER_KINDS, LIT_KINDS, OPEN_KINDS, SIGN_KINDS, PROP_LABEL } from './props.js';

export const PW = 610, PH = 466; // panel design size

export const MUTATIONS = [
  { id: 'vanished', name: 'Vanished', verb: 'vanished into a sack' },
  { id: 'appeared', name: 'Appeared', verb: 'appeared from nowhere' },
  { id: 'recolored', name: 'Recolored', verb: 'changed colour' },
  { id: 'resized', name: 'Resized', verb: 'grew or shrank' },
  { id: 'flipped', name: 'Flipped', verb: 'faces the other way' },
  { id: 'rotated', name: 'Rotated', verb: 'is tilted' },
  { id: 'swapped-pattern', name: 'Swapped Pattern', verb: 'swapped its pattern' },
  { id: 'count-changed', name: 'Count Changed', verb: 'lost members of its group' },
  { id: 'moved-slightly', name: 'Moved Slightly', verb: 'shifted position' },
  { id: 'sign-text-changed', name: 'Sign Text Changed', verb: 'rewrote its sign' },
  { id: 'lit-unlit', name: 'Lit / Unlit', verb: 'went dark (or lit up)' },
  { id: 'opened-closed', name: 'Opened / Closed', verb: 'opened or shut' },
  { id: 'mirrored-pair', name: 'Mirrored Pair', verb: 'its twin swapped sides' },
  { id: 'shadow-missing', name: 'Shadow Missing', verb: 'lost its shadow' },
];
const PATTERN_KINDS = ['stall', 'balloon', 'jar', 'umbrella', 'person', 'child', 'boat', 'flag', 'kite', 'cart', 'book', 'bench', 'table', 'bus', 'train', 'sign'];
const ASYMMETRIC = ['cat', 'dog', 'bicycle', 'flag', 'lamp', 'sailboat', 'boat', 'person', 'child', 'duck', 'teapot', 'chair', 'kite', 'cart', 'car', 'train', 'bus', 'anchor', 'palm'];

let nextId = 1;
function makeProp(rng, world, kind, x, y, s, layer) {
  return {
    id: nextId++, kind, x, y, baseX: x, baseY: y, s, layer,
    c: rng.int(0, world.cols.length - 1), v: rng.int(0, 11),
    flip: SIGN_KINDS.includes(kind) ? false : rng.chance(0.35), rot: 0, pat: rng.pick([0, 0, 1, 2]),
    text: rng.pick(world.signs), lit: rng.chance(0.78), open: rng.chance(0.5),
    shadow: true, n: CLUSTER_KINDS.includes(kind) ? rng.int(3, 5) : 0,
    pair: 0, pairSide: 0, hidden: false, ghost: false,
  };
}
function scatter(rng, world, kinds, count, y0, y1, s0, s1, layer, out) {
  const cols = Math.ceil(Math.sqrt(count * 1.9));
  const cells = [];
  for (let i = 0; i < count; i++) cells.push(i);
  for (const i of rng.shuffle(cells)) {
    const cx = (i % cols + 0.5) / cols, cy = Math.floor(i / cols);
    const rows = Math.ceil(count / cols);
    const x = 26 + cx * (PW - 52) + rng.range(-17, 17);
    const y = y0 + (rows <= 1 ? 0.5 : cy / (rows - 1)) * (y1 - y0) + rng.range(-11, 11);
    const depth = (y - y0) / Math.max(1, y1 - y0);
    out.push(makeProp(rng, world, rng.pick(kinds), x, y, (s0 + (s1 - s0) * depth) * rng.range(0.85, 1.12), layer));
  }
}
// Guarantee the special mutation kinds always have honest targets in-scene.
function ensureKinds(rng, world, props) {
  const mid = props.filter(p => p.layer >= 2);
  const force = (kinds, count) => {
    let have = mid.filter(p => kinds.includes(p.kind)).length;
    let guard = 0;
    while (have < count && guard++ < 40) {
      const p = rng.pick(mid);
      if (kinds.includes(p.kind)) continue;
      p.kind = rng.pick(kinds);
      p.text = rng.pick(world.signs);
      if (CLUSTER_KINDS.includes(p.kind)) p.n = rng.int(3, 5);
      have++;
    }
  };
  force(SIGN_KINDS, 3); force(LIT_KINDS, 5); force(OPEN_KINDS, 4);
  force(CLUSTER_KINDS, 4); force(PATTERN_KINDS, 6); force(ASYMMETRIC, 8);
  for (const p of rng.shuffle(mid).slice(0, 7)) { p.pair = 1; p.pairSide = rng.int(0, 1); }
}

export function generateScene(worldIdx, sceneIdx, seedStr, tier) {
  const world = WORLDS[worldIdx % WORLDS.length];
  const rng = new Rng(seedStr);
  nextId = 1;
  const props = [];
  scatter(rng, world, world.skyProps, 15, 26, 108, 30, 52, 0, props);
  scatter(rng, world, world.farProps, 24, 138, 218, 58, 92, 1, props);
  scatter(rng, world, world.midProps, 42, 222, 348, 50, 84, 2, props);
  scatter(rng, world, world.foreProps, 34, 352, 436, 46, 80, 3, props);
  ensureKinds(rng, world, props);
  props.sort((a, b) => a.layer - b.layer || a.y - b.y);

  const left = props.map(p => ({ ...p }));
  const right = props.map(p => ({ ...p }));
  const byIdR = new Map(right.map(p => [p.id, p]));
  const byIdL = new Map(left.map(p => [p.id, p]));

  // Pick 9 theft targets, spread apart, big enough to ring fairly.
  const candidates = rng.shuffle(left.filter(p => p.layer >= 1 && p.s >= 44));
  const targets = [];
  for (const p of candidates) {
    if (targets.length >= THEFTS_PER_SCENE) break;
    if (targets.some(t => Math.hypot(t.x - p.x, t.y - p.y) < 88)) continue;
    targets.push(p);
  }
  for (const p of candidates) { if (targets.length >= THEFTS_PER_SCENE) break; if (!targets.includes(p)) targets.push(p); }

  const kinds = rng.shuffle(MUTATIONS.map(m => m.id));
  const subtle = 1 - tier * 0.11; // higher tiers: smaller tells
  const diffs = targets.map((lp, i) => {
    const kind = kinds[i % kinds.length];
    const rp = byIdR.get(lp.id);
    // Convert both copies when a special kind needs a specific prop family.
    const convert = (family) => {
      if (family.includes(lp.kind)) return;
      lp.kind = rp.kind = rng.pick(family);
      lp.text = rp.text = rng.pick(world.signs);
      if (CLUSTER_KINDS.includes(lp.kind)) lp.n = rp.n = rng.int(4, 5);
      lp.lit = rp.lit = true;
    };
    if (kind === 'sign-text-changed') convert(['sign', 'shop']);
    if (kind === 'lit-unlit') convert(['lamp', 'lantern', 'window']);
    if (kind === 'opened-closed') convert(['door', 'window', 'umbrella', 'book', 'gate']);
    if (kind === 'count-changed') convert(CLUSTER_KINDS);
    if (kind === 'swapped-pattern') convert(PATTERN_KINDS);
    if (kind === 'flipped') convert(ASYMMETRIC);
    if (kind === 'mirrored-pair') { lp.pair = rp.pair = 1; lp.pairSide = rp.pairSide = rng.int(0, 1); }
    if (kind === 'shadow-missing') { lp.layer = rp.layer = Math.max(2, lp.layer); lp.shadow = true; }
    if (kind === 'appeared') { lp.hidden = true; rp.hidden = false; }
    applyMutation(rng, world, kind, lp, rp, subtle);
    // Escape vector: toward the nearest panel edge.
    const dl = lp.x, dr = PW - lp.x, dt = lp.y, db = PH - lp.y;
    const m = Math.min(dl, dr, dt, db);
    const dir = m === dl ? [-1, 0] : m === dr ? [1, 0] : m === dt ? [0, -1] : [0, 1];
    return {
      id: i, kind, propId: lp.id, label: PROP_LABEL[lp.kind],
      verb: MUTATIONS.find(mm => mm.id === kind).verb,
      x: lp.x, y: lp.y, r: Math.max(30, lp.s * 0.62),
      dirx: dir[0], diry: dir[1], edgeDist: Math.max(60, m + 30),
      escape: 0, state: 'hiding', foundOrder: 0, hintGlow: 0,
    };
  });
  void byIdL;
  return { world, worldIdx, sceneIdx, propsL: left, propsR: right, diffs, tier };
}

function applyMutation(rng, world, kind, lp, rp, subtle) {
  switch (kind) {
    case 'vanished': rp.ghost = true; break; // a translucent thief carries it off
    case 'appeared': break; // left copy hidden above; right copy is the intruder
    case 'recolored': rp.c = (lp.c + rng.pick([2, 3, 5])) % world.cols.length; break;
    case 'resized': rp.s = lp.s * (rng.chance(0.5) ? 1 + 0.5 * subtle : 1 - 0.38 * subtle); break;
    case 'flipped': rp.flip = !lp.flip; break;
    case 'rotated': rp.rot = lp.rot + (rng.chance(0.5) ? 1 : -1) * 0.42 * subtle; break;
    case 'swapped-pattern': lp.pat = lp.pat || 1; rp.pat = lp.pat === 1 ? 2 : 1; break;
    case 'count-changed': lp.n = Math.max(4, lp.n || 4); rp.n = Math.max(1, lp.n - 2); break;
    case 'moved-slightly': {
      const a = rng.range(0, 6.283), d = 20 * subtle + 6;
      rp.baseX = lp.x + Math.cos(a) * d; rp.baseY = lp.y + Math.sin(a) * d * 0.7;
      rp.x = rp.baseX; rp.y = rp.baseY; break;
    }
    case 'sign-text-changed': {
      const others = world.signs.filter(s => s !== lp.text);
      rp.text = rng.pick(others.length ? others : ['???']); break;
    }
    case 'lit-unlit': lp.lit = true; rp.lit = false; break;
    case 'opened-closed': rp.open = !lp.open; break;
    case 'mirrored-pair': rp.pairSide = lp.pairSide ? 0 : 1; break;
    case 'shadow-missing': rp.shadow = false; break;
  }
}
