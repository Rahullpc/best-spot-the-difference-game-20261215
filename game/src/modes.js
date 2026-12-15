// The 6 modes. Each is a real rule set over the same theft engine:
// escape speed, clock, hearts, scene flow and scoring differ.
export const MODES = [
  { id: 'campaign', name: 'Campaign', key: '1', icon: 'MAP',
    blurb: '144 scenes, 12 worlds, 1,296 thefts. Unlock the road.',
    hearts: 3, time: 150, escape: 1, hints: 3, freezes: 2 },
  { id: 'daily', name: 'Daily Theft', key: '2', icon: 'DATE',
    blurb: 'One seeded scene per day. Same thieves for everyone.',
    hearts: 3, time: 150, escape: 1, hints: 2, freezes: 2 },
  { id: 'endless', name: 'Endless Escape', key: '3', icon: '∞',
    blurb: 'Scene after scene; the thieves get faster every round.',
    hearts: 3, time: 0, escape: 1, hints: 3, freezes: 2 },
  { id: 'zen', name: 'Zen Gallery', key: '4', icon: 'ZEN',
    blurb: 'No clock, no hearts. Thieves stroll but never leave.',
    hearts: 0, time: 0, escape: 0.25, hints: 9, freezes: 9 },
  { id: 'timetrial', name: 'Time Trial', key: '5', icon: '90s',
    blurb: '90 seconds total. Ring as many thieves as you can.',
    hearts: 0, time: 90, escape: 1.15, hints: 2, freezes: 1 },
  { id: 'duel', name: 'Duel of Eyes', key: '6', icon: 'VS',
    blurb: 'Race the AI ghost: it rings a thief every few seconds.',
    hearts: 3, time: 150, escape: 0.8, hints: 2, freezes: 2 },
];
export const modeById = (id) => MODES.find(m => m.id === id) || MODES[0];
// Difficulty tier 0..4 from campaign position; drives escape speed + subtlety.
export const tierFor = (worldIdx, sceneIdx) => Math.min(4, Math.floor((worldIdx * 12 + sceneIdx) / 30));
export const escapeSeconds = (tier, mode, round = 0) =>
  Math.max(16, (52 - tier * 6 - round * 2.2)) / mode.escape;
export function dailySeed(date = new Date()) {
  return `daily-${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}
