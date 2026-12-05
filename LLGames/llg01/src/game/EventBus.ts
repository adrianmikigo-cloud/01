/**
 * Shared event bus. The logic layer (plain TS) and the Phaser scenes talk
 * through this so neither has to know about the other.
 */
type Handler = (...args: any[]) => void;

class Bus {
  private map = new Map<string, Set<Handler>>();

  on(evt: string, fn: Handler): () => void {
    if (!this.map.has(evt)) this.map.set(evt, new Set());
    this.map.get(evt)!.add(fn);
    return () => this.off(evt, fn);
  }

  once(evt: string, fn: Handler): void {
    const off = this.on(evt, (...a) => { off(); fn(...a); });
  }

  off(evt: string, fn: Handler): void {
    this.map.get(evt)?.delete(fn);
  }

  emit(evt: string, ...args: any[]): void {
    this.map.get(evt)?.forEach((fn) => {
      try { fn(...args); } catch (err) { console.error(`[bus] ${evt}`, err); }
    });
  }

  clear(): void { this.map.clear(); }
}

export const bus = new Bus();

export const EV = {
  STATE_CHANGED: 'state:changed',
  ITEM_ADDED: 'item:added',
  ITEM_REMOVED: 'item:removed',
  ITEM_USED: 'item:used',
  QUEST_UPDATED: 'quest:updated',
  QUEST_COMPLETED: 'quest:completed',
  ACHIEVEMENT: 'achievement:unlocked',
  TOAST: 'ui:toast',
  LOCATION: 'world:location',
  OBJECT_CHANGED: 'world:object',
  SAVE: 'save:written',
  SFX: 'audio:sfx',
  MUSIC: 'audio:music',
  INTERACT: 'world:interact',
  PLAYER_POS: 'player:pos',
  HINT: 'ui:hint',
  GAME_WON: 'game:won',
  DIALOGUE: 'ui:dialogue',
  PUZZLE: 'ui:puzzle',
  SELECT_ITEM: 'ui:select-item',
  /** a scene/system asks the UI layer to open something */
  UI_REQUEST: 'ui:request',
  UI_CLOSE: 'ui:close',
  ASSETS_READY: 'assets:ready',
  NPC_INTERACT: 'world:npc',
} as const;
