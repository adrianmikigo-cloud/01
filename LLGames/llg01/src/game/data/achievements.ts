export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first-discovery', name: 'First Discovery', description: 'Found your very first clue in the cottage.', icon: '🔎' },
  { id: 'curious-explorer', name: 'Curious Explorer', description: 'Examined 15 different things. Nothing escapes you.', icon: '🧭' },
  { id: 'master-detective', name: 'Master Detective', description: 'Examined 40 different things. The village has no secrets.', icon: '🕵️' },
  { id: 'puzzle-solver', name: 'Puzzle Solver', description: 'Solved three puzzles in a single afternoon.', icon: '🧩' },
  { id: 'key-finder', name: 'Key Finder', description: 'Got the missing house key back.', icon: '🔑' },
  { id: 'episode-completed', name: 'Episode Completed', description: 'Finished Episode 01 — The Missing Key.', icon: '🏆' },
  { id: 'wanderer', name: 'Little Wanderer', description: 'Visited ten different places in Sunny Hill.', icon: '🗺️' },
  { id: 'duck-friend', name: 'Friend of Ducks', description: 'Shared your bread with the park ducks.', icon: '🦆' },
  { id: 'best-friend', name: 'Everybody’s Friend', description: 'Talked with five different villagers.', icon: '💬' },
];
