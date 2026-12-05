export type Direction = 'down' | 'up' | 'left' | 'right';

export interface ObjectDef {
  id: string;
  x: number;
  y: number;
  /** interaction radius in px; 0 = clickable from anywhere in the room */
  radius?: number;
  label: string;
  description?: string;
  kind?: 'prop' | 'door' | 'container' | 'npc' | 'item' | 'puzzle' | 'exit';
  icon?: string;
  /** item ids you get the first time you interact */
  gives?: string;
  /** item required to interact (checked against inventory) */
  requires?: string;
  /** consume the required item */
  consume?: boolean;
  /** if set, needs the given state flag to work */
  needsFlag?: string;
  setsFlag?: string;
  /** long text shown in a reading panel after interacting */
  text?: string;
  /** image shown in a reading/inspect panel */
  image?: string;
  /** go to another location */
  to?: string;
  /** item required to pass (like a door) */
  lockedIfNo?: string;
  puzzle?: string;
  dialogue?: string;
  /** one-liner used when the object has no text */
  lines?: string[];
  /** hide after use (e.g. a picked-up object) */
  once?: boolean;
  /** hide from the start until this flag exists */
  hiddenUntilFlag?: string;
  /** collision box (for walking) */
  solid?: [number, number, number, number];
  /** depth nudge for props (higher = in front) */
  z?: number;
}

export interface ExitDef {
  id: string;
  x: number;
  y: number;
  to: string;
  label: string;
  /** position in the target location */
  spawn?: { x: number; y: number };
  requiresFlag?: string;
  deadEndLine?: string;
  dir?: Direction;
  hiddenUntilFlag?: string;
}

export interface NpcDef {
  id: string;
  sheet: string;
  name: string;
  x: number;
  y: number;
  dir?: Direction;
  wander?: number;
  scale?: number;
}

export interface LocationDef {
  id: string;
  name: string;
  kind: 'room' | 'outdoor';
  bg: string;
  music: 'theme_home' | 'theme_village' | 'theme_mystery';
  /** where the player can walk: [x, y, w, h] in background pixels */
  bounds: [number, number, number, number];
  spawn: { x: number; y: number };
  objects: ObjectDef[];
  exits: ExitDef[];
  npcs?: NpcDef[];
  ambient?: 'birds' | 'indoor' | 'rain' | 'workshop';
  mapPos?: { x: number; y: number };
  /** vertical position where the floor meets the back wall, for shadows */
  floorY?: number;
  /** camera focus inside the painted background (0..1) + zoom for rooms */
  focus?: { x: number; y: number; zoom?: number };
}

export type Difficulty = 'easy' | 'normal' | 'hard';
