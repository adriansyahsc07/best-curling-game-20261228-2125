// Sheet geometry, teams, and match format for Garuda House.
export const VIEW = { width: 1280, height: 720 };
export const SHEET = { left: 64, right: 1216, top: 104, bottom: 612, centreY: 358 };
export const HOUSE = { x: 1002, y: 358, radius: 150 };
export const HACK = { x: 178, y: 358 };
export const STONE_RADIUS = 17;
export const ENDS_IN_MATCH = 6;
export const STONES_PER_TEAM = 8;

export const TEAMS = {
  garuda: {
    id: 'garuda', name: 'GARUDA', short: 'GAR', human: true,
    stone: '#d7263d', dark: '#7f1224', light: '#ff8fa0', ink: '#ffffff',
  },
  glacier: {
    id: 'glacier', name: 'GLACIER', short: 'GLA', human: false,
    stone: '#1565c0', dark: '#0a2f5c', light: '#8fc7ff', ink: '#ffffff',
  },
};

// Weight is shown 0..100 and maps to launch speed in pixels per second.
// The named marks are honest: a draw-weight stone really stops at the tee.
export const WEIGHT_MARKS = [
  { key: 'guard', label: 'GUARD', weight: 38 },
  { key: 'draw', label: 'DRAW', weight: 56 },
  { key: 'freeze', label: 'FREEZE', weight: 58 },
  { key: 'takeout', label: 'TAKE-OUT', weight: 86 },
];

export function weightToSpeed(weight) {
  return 168 + weight * 3.35;
}

export function otherTeam(teamId) {
  return teamId === 'garuda' ? 'glacier' : 'garuda';
}
