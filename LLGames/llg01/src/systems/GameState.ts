import { bus, EV } from '../game/EventBus';
import { ITEMS, type ItemId } from '../game/data/items';
import { QUESTS, type QuestDef } from '../game/data/quests';
import { ACHIEVEMENTS } from '../game/data/achievements';
import type { Difficulty } from '../game/data/types';

export interface Settings {
  music: boolean;
  sfx: boolean;
  musicVolume: number;
  sfxVolume: number;
  reducedMotion: boolean;
}

export interface SaveData {
  version: number;
  startedAt: number;
  updatedAt: number;
  location: string;
  player: { x: number; y: number; dir: 'down' | 'up' | 'left' | 'right' };
  items: ItemId[];
  flags: string[];
  visited: string[];
  achievements: string[];
  puzzlesSolved: string[];
  conversations: string[];
  seenObjects: string[];
  questsDone: string[];
  settings: Settings;
  stats: { interactions: number; steps: number; minutes: number };
  difficulty: Difficulty;
}

const SAVE_KEY = 'lwa.save.v1';
const SETTINGS_KEY = 'lwa.settings.v1';

export const DEFAULT_SETTINGS: Settings = {
  music: true,
  sfx: true,
  musicVolume: 0.5,
  sfxVolume: 0.7,
  reducedMotion: false,
};

function freshData(): SaveData {
  return {
    version: 1,
    startedAt: Date.now(),
    updatedAt: Date.now(),
    location: 'bedroom',
    player: { x: 640, y: 600, dir: 'down' },
    items: [],
    flags: [],
    visited: ['bedroom'],
    achievements: [],
    puzzlesSolved: [],
    conversations: [],
    seenObjects: [],
    questsDone: [],
    settings: { ...DEFAULT_SETTINGS },
    stats: { interactions: 0, steps: 0, minutes: 0 },
    difficulty: 'normal',
  };
}

/**
 * The single source of truth for progress. Plain TypeScript on purpose:
 * it is exercised by the headless test-suite without Phaser or a browser.
 */
export class GameState {
  data: SaveData = freshData();
  private listeners: Array<() => void> = [];

  /* ------------------------------------------------------------- basics --- */
  onChange(fn: () => void): void { this.listeners.push(fn); }

  private changed(reason = 'state'): void {
    this.data.updatedAt = Date.now();
    this.listeners.forEach((l) => l());
    bus.emit(EV.STATE_CHANGED, reason);
  }

  get location(): string { return this.data.location; }

  newGame(difficulty: Difficulty = 'normal'): void {
    const settings = this.data.settings ? { ...this.data.settings } : { ...DEFAULT_SETTINGS };
    this.data = freshData();
    this.data.settings = settings;
    this.data.difficulty = difficulty;
    this.save();
    this.changed('new-game');
    bus.emit(EV.LOCATION, this.data.location);
  }

  /* -------------------------------------------------------------- world --- */
  moveTo(location: string, spawn?: { x: number; y: number }): void {
    this.data.location = location;
    if (spawn) this.data.player = { ...this.data.player, x: spawn.x, y: spawn.y };
    if (!this.data.visited.includes(location)) {
      this.data.visited.push(location);
      this.achievementsCheck();
    }
    this.changed('location');
    bus.emit(EV.LOCATION, location);
    this.save();
  }

  setPlayerPos(x: number, y: number, dir?: SaveData['player']['dir']): void {
    this.data.player = { x, y, dir: dir ?? this.data.player.dir };
  }

  /* -------------------------------------------------------------- flags --- */
  has(flag: string): boolean { return this.data.flags.includes(flag); }

  setFlag(flag: string, value = true): void {
    const has = this.data.flags.includes(flag);
    if (value && !has) {
      this.data.flags.push(flag);
      this.changed(`flag:${flag}`);
      this.checkQuests();
      this.achievementsCheck();
      this.save();
    } else if (!value && has) {
      this.data.flags = this.data.flags.filter((f) => f !== flag);
      this.changed(`flag:${flag}`);
      this.save();
    }
  }

  markSeen(objectId: string): void {
    if (!this.data.seenObjects.includes(objectId)) {
      this.data.seenObjects.push(objectId);
      this.achievementsCheck();
      this.save();
    }
  }

  seen(objectId: string): boolean { return this.data.seenObjects.includes(objectId); }

  /* -------------------------------------------------------------- items --- */
  hasItem(id: ItemId): boolean { return this.data.items.includes(id); }

  addItem(id: ItemId, silent = false): boolean {
    if (!ITEMS[id]) return false;
    if (this.data.items.includes(id)) return false;
    this.data.items.push(id);
    this.changed('item');
    if (!silent) {
      bus.emit(EV.ITEM_ADDED, id);
      bus.emit(EV.SFX, 'pickup');
      bus.emit(EV.TOAST, {
        kind: 'item',
        icon: ITEMS[id].icon,
        title: 'Found',
        text: ITEMS[id].name,
      });
    }
    this.achievementsCheck();
    this.save();
    return true;
  }

  removeItem(id: ItemId): boolean {
    const i = this.data.items.indexOf(id);
    if (i < 0) return false;
    this.data.items.splice(i, 1);
    this.changed('item');
    bus.emit(EV.ITEM_REMOVED, id);
    this.save();
    return true;
  }

  /**
   * Use an item. Returns a short message for the UI.
   * Handles combining with another item and "cannot use that" fallback text.
   */
  useItem(id: ItemId, onItem?: ItemId): { ok: boolean; message: string; consumed?: boolean } {
    const def = ITEMS[id];
    if (!def) return { ok: false, message: 'You do not have that.' };
    if (onItem) {
      const combo = def.combine?.find((c) => c.with === onItem);
      const reverse = ITEMS[onItem]?.combine?.find((c) => c.with === id);
      const found = combo ?? reverse;
      if (found) {
        this.removeItem(id);
        this.removeItem(onItem);
        if (found.result === 'flashlight') {
          this.addItem('flashlight', true);
          this.setFlag('flashlight_ready');
          bus.emit(EV.TOAST, { kind: 'item', icon: ITEMS.flashlight.icon, title: 'Combined', text: 'Working Fl…' });
        } else {
          this.addItem(found.result, true);
        }
        bus.emit(EV.SFX, 'correct');
        bus.emit(EV.TOAST, { kind: 'item', icon: ITEMS[found.result]?.icon ?? def.icon, title: 'Combined', text: found.message });
        return { ok: true, message: found.message, consumed: true };
      }
      return { ok: false, message: `${def.name} does not seem to work with that.` };
    }
    return { ok: true, message: def.useLine ?? `You turn the ${def.name.toLowerCase()} over in your hands.` };
  }

  /* ------------------------------------------------------------- quests --- */
  questDone(id: string): boolean { return this.data.questsDone.includes(id); }

  questStatus(id: string): { def: QuestDef; done: string[]; complete: boolean } | undefined {
    const def = QUESTS.find((q) => q.id === id);
    if (!def) return undefined;
    const done = def.objectives.filter((o) => o.isDone(this)).map((o) => o.id);
    return { def, done, complete: done.length === def.objectives.length };
  }

  activeQuests(): QuestDef[] {
    return QUESTS.filter((q) => {
      if (q.hidden && !this.data.flags.includes(`quest_${q.id}_revealed`)) return false;
      if (q.requires && !this.has(q.requires)) return false;
      return !this.questDone(q.id) || q.showWhenDone;
    });
  }

  /** Current objective text for the HUD tracker. */
  currentObjective(): { quest: string; text: string } | null {
    for (const q of this.activeQuests()) {
      if (this.questDone(q.id)) continue;
      const next = q.objectives.find((o) => !o.isDone(this));
      if (next) return { quest: q.title, text: next.text };
    }
    return null;
  }

  checkQuests(): void {
    for (const q of QUESTS) {
      if (this.questDone(q.id)) continue;
      if (q.requires && !this.has(q.requires)) continue;
      const all = q.objectives.every((o) => o.isDone(this));
      if (all) {
        this.data.questsDone.push(q.id);
        bus.emit(EV.QUEST_COMPLETED, q);
        bus.emit(EV.TOAST, { kind: 'quest', ico: '🗺️', title: 'Quest complete', text: q.title });
        bus.emit(EV.SFX, 'achievement');
        if (q.reward) {
          q.reward.forEach((r) => this.addItem(r as ItemId));
        }
        if (q.id === 'main-key') this.markWon();
      }
    }
    bus.emit(EV.QUEST_UPDATED);
    this.changed('quests');
  }

  /* -------------------------------------------------------- achievements --- */
  unlock(id: string, silent = false): boolean {
    if (this.data.achievements.includes(id)) return false;
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return false;
    this.data.achievements.push(id);
    if (!silent) {
      bus.emit(EV.ACHIEVEMENT, def);
      bus.emit(EV.TOAST, { kind: 'achievement', ico: def.icon, title: 'Achievement', text: def.name });
      bus.emit(EV.SFX, 'achievement');
    }
    this.changed('achievement');
    this.save();
    return true;
  }

  achievementsCheck(): void {
    if (this.data.visited.length >= 1) this.unlock('first-discovery');
    if (this.data.seenObjects.length >= 15) this.unlock('curious-explorer');
    if (this.data.seenObjects.length >= 40) this.unlock('master-detective');
    if (this.data.puzzlesSolved.length >= 3) this.unlock('puzzle-solver');
    if (this.data.visited.length >= 10) this.unlock('wanderer');
    if (this.has('fed_ducks')) this.unlock('duck-friend');
    if (this.data.conversations.length >= 5) this.unlock('best-friend');
    if (this.hasItem('key')) this.unlock('key-finder');
  }

  markPuzzleSolved(id: string): void {
    if (!this.data.puzzlesSolved.includes(id)) {
      this.data.puzzlesSolved.push(id);
      this.changed('puzzle');
      this.achievementsCheck();
      this.save();
    }
  }

  puzzleSolved(id: string): boolean { return this.data.puzzlesSolved.includes(id); }

  markConversation(id: string): void {
    if (!this.data.conversations.includes(id)) {
      this.data.conversations.push(id);
      this.achievementsCheck();
      this.save();
    }
  }

  /* ----------------------------------------------------------------- end --- */
  markWon(): void {
    this.unlock('episode-completed');
    bus.emit(EV.GAME_WON);
    this.save();
  }

  get won(): boolean { return this.data.achievements.includes('episode-completed'); }

  /* ---------------------------------------------------------------- save --- */
  save(): boolean {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.data));
      bus.emit(EV.SAVE, this.data.updatedAt);
      return true;
    } catch (err) {
      console.warn('save failed', err);
      return false;
    }
  }

  static hasSave(): boolean {
    try { return !!localStorage.getItem(SAVE_KEY); } catch { return false; }
  }

  static peek(): SaveData | null {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw) as SaveData;
      if (!data || typeof data !== 'object' || !data.location) return null;
      return data;
    } catch { return null; }
  }

  load(): boolean {
    const data = GameState.peek();
    if (!data) return false;
    const base = freshData();
    this.data = {
      ...base,
      ...data,
      settings: { ...DEFAULT_SETTINGS, ...(data.settings ?? {}) },
      player: { ...base.player, ...(data.player ?? {}) },
      stats: { ...base.stats, ...(data.stats ?? {}) },
    };
    // make sure every saved id still exists in the current content
    this.data.items = this.data.items.filter((i) => !!ITEMS[i]);
    this.changed('load');
    bus.emit(EV.LOCATION, this.data.location);
    return true;
  }

  reset(): void {
    try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
    this.data = freshData();
    this.data.settings = GameState.loadSettings();
    this.changed('reset');
    bus.emit(EV.LOCATION, this.data.location);
  }

  /* ------------------------------------------------------------ settings --- */
  static loadSettings(): Settings {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<Settings>) };
    } catch { return { ...DEFAULT_SETTINGS }; }
  }

  applySettings(patch: Partial<Settings>): void {
    this.data.settings = { ...this.data.settings, ...patch };
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.data.settings)); } catch { /* ignore */ }
    bus.emit('settings:changed', this.data.settings);
    this.changed('settings');
    this.save();
  }
}

export const state = new GameState();
