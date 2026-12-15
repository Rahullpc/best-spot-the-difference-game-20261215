// 48 collectible case stamps. Each has a named condition over lifetime stats;
// the grid lives on the world map and new stamps toast on the end screen.
const S = (name, cond, need, hint) => ({ name, cond, need, hint });
export const STAMPS = [
  S('First Ring', 'found', 1, 'Ring your first thief'),
  S('Ten Caught', 'found', 10, 'Ring 10 thieves'),
  S('Fifty Caught', 'found', 50, 'Ring 50 thieves'),
  S('Century Case', 'found', 100, 'Ring 100 thieves'),
  S('Quarter of the City', 'found', 324, 'Ring 324 thieves'),
  S('Half the Underworld', 'found', 648, 'Ring 648 thieves'),
  S('Master Detective', 'found', 1296, 'Ring all 1,296 campaign thieves'),
  S('First Scene Closed', 'scenes', 1, 'Finish a scene'),
  S('Ten Scenes Closed', 'scenes', 10, 'Finish 10 scenes'),
  S('One World Clean', 'worlds', 1, 'Finish every scene of a world'),
  S('Six Worlds Clean', 'worlds', 6, 'Finish 6 worlds'),
  S('All Twelve Worlds', 'worlds', 12, 'Finish all 12 worlds'),
  S('Flawless', 'flawless', 1, 'Finish a scene, no escapes, no wrong rings'),
  S('Flawless Five', 'flawless', 5, '5 flawless scenes'),
  S('Triple Star', 'stars3', 1, 'Earn a 3-star scene'),
  S('Star Collector', 'stars', 36, 'Collect 36 stars'),
  S('Star Vault', 'stars', 144, 'Collect 144 stars'),
  S('Every Star', 'stars', 432, 'Collect all 432 stars'),
  S('Combo x3', 'combo', 3, 'Reach a x3 combo'),
  S('Combo x5', 'combo', 5, 'Reach a x5 combo'),
  S('Combo x9', 'combo', 9, 'Ring all 9 in one streak'),
  S('Speed Ring', 'fast', 1, 'Ring a thief within 3 seconds'),
  S('Lightning Ledger', 'fastScene', 1, 'Close a scene under 45 seconds'),
  S('Photo Finish', 'photo', 1, 'Ring a thief above 90% escape'),
  S('Last Second Save', 'photo', 5, '5 photo-finish rings'),
  S('Freeze Frame', 'freezes', 1, 'Use Freeze once'),
  S('Deep Freeze', 'freezes', 20, 'Use Freeze 20 times'),
  S('Hint Hunter', 'hints', 1, 'Use a Hint'),
  S('No Help Needed', 'noHint', 1, 'Close a scene without hints'),
  S('Magnifier Eye', 'lens', 1, 'Ring a thief with the lens on'),
  S('Keyboard Sleuth', 'keys', 10, 'Ring 10 thieves by keyboard'),
  S('Daily Duty', 'daily', 1, 'Play a Daily Theft'),
  S('Daily Regular', 'daily', 7, 'Play 7 Daily Thefts'),
  S('Endless Runner', 'endless', 5, 'Clear 5 Endless rounds'),
  S('Endless Marathon', 'endless', 15, 'Clear 15 Endless rounds'),
  S('Zen Master', 'zen', 3, 'Close 3 Zen scenes'),
  S('Trial Sprinter', 'trial', 20, 'Ring 20 thieves in one Time Trial'),
  S('Trial Champion', 'trial', 40, 'Ring 40 thieves in one Time Trial'),
  S('Ghost Beater', 'duel', 1, 'Beat the AI ghost'),
  S('Ghost Bane', 'duel', 5, 'Beat the AI ghost 5 times'),
  S('Vanished Hunter', 'kind:vanished', 5, 'Ring 5 Vanished thieves'),
  S('Sign Reader', 'kind:sign-text-changed', 5, 'Ring 5 sign rewrites'),
  S('Shadow Spotter', 'kind:shadow-missing', 5, 'Ring 5 missing shadows'),
  S('Twin Watcher', 'kind:mirrored-pair', 5, 'Ring 5 mirrored pairs'),
  S('Pattern Eye', 'kind:swapped-pattern', 5, 'Ring 5 swapped patterns'),
  S('Lamplighter', 'kind:lit-unlit', 5, 'Ring 5 lit/unlit thieves'),
  S('Door Keeper', 'kind:opened-closed', 5, 'Ring 5 opened/closed thieves'),
  S('Escape Artist Foiled', 'escapedSeen', 10, 'See 10 thieves escape and keep playing'),
];
export function stampProgress(stats) {
  return STAMPS.map(s => {
    const v = s.cond.startsWith('kind:') ? (stats.kinds?.[s.cond.slice(5)] || 0) : (stats[s.cond] || 0);
    return { ...s, value: Math.min(v, s.need), done: v >= s.need };
  });
}
export function newlyEarned(stats, owned) {
  return stampProgress(stats).filter(s => s.done && !owned.includes(s.name)).map(s => s.name);
}
