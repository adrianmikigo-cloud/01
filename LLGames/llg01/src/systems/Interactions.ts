import { bus, EV } from '../game/EventBus';
import { ITEMS, type ItemId } from '../game/data/items';
import type { ObjectDef, ExitDef, LocationDef } from '../game/data/types';
import { locationById } from '../game/data/locations';
import { state } from './GameState';
import { sfx } from './Audio';

export type UiRequest =
  | { type: 'reading'; title: string; text: string; image?: string; photo?: boolean }
  | { type: 'text'; title: string; text: string }
  | { type: 'dialogue'; id: string; npcLabel: string; sheet: string }
  | { type: 'puzzle'; id: string }
  | { type: 'toast'; title: string; text: string; icon?: string };

/**
 * Central resolver for "what happens when you click that".
 * Keeps every skill/flag rule in one auditable place.
 */
export class Interactions {
  /** item currently held in hand (from the inventory) */
  selectedItem: ItemId | null = null;

  request(ui: UiRequest): void {
    bus.emit(EV.UI_REQUEST, ui);
  }

  pickLine(lines: string[]): string {
    return lines[Math.floor(Math.random() * lines.length)];
  }

  /* ----------------------------------------------------------- objects --- */
  inspect(obj: ObjectDef, loc: LocationDef): void {
    state.data.stats.interactions++;
    state.markSeen(obj.id);

    // ---- held item used on an object
    if (this.selectedItem) {
      this.applyItem(obj, this.selectedItem);
      state.save();
      return;
    }

    // ---- door
    if (obj.kind === 'door' && obj.id === 'front-door') { this.frontDoor(obj); return; }

    // ---- npc
    if (obj.kind === 'npc' && obj.dialogue) {
      this.request({ type: 'dialogue', id: obj.dialogue, npcLabel: obj.label, sheet: 'gramps' });
      return;
    }

    // ---- puzzle
    if (obj.kind === 'puzzle' && obj.puzzle) {
      if (obj.needsFlag && state.has(obj.needsFlag)) {
        this.request({ type: 'text', title: obj.label, text: (obj.lines && obj.lines[0]) ?? 'Already done.' });
        return;
      }
      if (obj.puzzle === 'clock' && !state.hasItem('gear')) {
        this.request({
          type: 'text', title: obj.label,
          text: 'The clock has three empty sockets and there is a brass gear lying beside it. You need a spare gear before you can mend it.',
        });
        return;
      }
      this.request({ type: 'puzzle', id: obj.puzzle });
      return;
    }

    // ---- rewards
    let gaveSomething = false;
    if (obj.gives && !state.has(obj.gives as ItemId)) {
      state.addItem(obj.gives as ItemId);
      gaveSomething = true;
    }

    if (obj.setsFlag) state.setFlag(obj.setsFlag);

    // ---- special per-object rules
    const special = this.specialRules(obj, gaveSomething);
    if (special) return;

    if (obj.text) {
      this.request({ type: 'reading', title: obj.label, text: obj.text, image: obj.image });
      bus.emit(EV.SFX, gaveSomething ? 'unlock' : 'page');
      this.afterInteract(obj);
      return;
    }

    if (obj.lines && obj.lines.length) {
      this.request({ type: 'text', title: obj.label, text: this.pickLine(obj.lines) });
      bus.emit(EV.SFX, 'click');
      this.afterInteract(obj);
      return;
    }

    this.request({
      type: 'text', title: obj.label,
      text: obj.description ?? 'You look at it for a while. It looks back.',
    });
    bus.emit(EV.SFX, 'click');
    this.afterInteract(obj);
  }

  private afterInteract(obj: ObjectDef): void {
    state.markSeen(obj.id);
    state.checkQuests();
    state.achievementsCheck();
    state.save();
  }

  /** Object-specific progression logic. Returns true when it handled the UI. */
  private specialRules(obj: ObjectDef, gaveSomething: boolean): boolean {
    switch (obj.id) {
      case 'bed':
        if (gaveSomething) state.setFlag('read_note');
        if (state.hasItem('note') && !gaveSomething) {
          this.request({ type: 'text', title: 'The Bed', text: 'Just fluff, and one extremely old sock. The note is already safely in your pocket.' });
          return true;
        }
        break;

      case 'wardrobe':
        if (state.hasItem('tin')) {
          this.request({
            type: 'text', title: 'The Wardrobe',
            text: 'Coats, hats and — at the very back — the shelf where the biscuit tin used to sit. It is dusty back there.',
          });
          return true;
        }
        // the tin starts a small clue thread
        this.request({
          type: 'reading', title: 'The Wardrobe',
          text: 'Coats, hats, a raincoat with one sleeve inside-out — and at the very back, a biscuit tin with a tiny lock.\n\nSomething rattles inside when you shake it.',
        });
        state.setFlag('seen_tin');
        bus.emit(EV.SFX, 'drawer');
        return true;

      case 'drawer':
        state.setFlag('seen_drawer_lock');
        if (state.has('drawer_unlocked')) {
          if (!state.hasItem('flashlight')) state.addItem('flashlight');
          this.request({
            type: 'text', title: 'Bottom Drawer',
            text: 'The drawer slides open. Inside: a working flashlight, a pocket knife and a photograph of the village fete.',
          });
          return true;
        }
        this.request({
          type: 'puzzle', id: 'drawer-code',
        });
        return true;

      case 'toy-chest':
        if (!state.has('found_cat')) {
          state.setFlag('found_cat');
          this.request({
            type: 'reading', title: 'Toy Chest',
            text: 'Two teddy bears, a wooden train… and a warm, purring lump under the quilt.\n\nSir Whiskers blinks at you from inside the chest, deeply unbothered about being "missing".',
          });
          bus.emit(EV.TOAST, { kind: 'quest', ico: '🐈', title: 'Found', text: 'Sir Whiskers was in the toy chest' });
          return true;
        }
        break;

      case 'console':
        if (!state.has('seen_empty_bowl')) {
          this.request({
            type: 'reading', title: 'Console Table',
            text: 'The wooden bowl is empty — apart from three acorns and a note that says "KEY — DO NOT LOSE".\n\nSomeone lost it.',
          });
          state.setFlag('seen_empty_bowl');
          state.setFlag('quest_side_revealed');
          return true;
        }
        break;

      case 'photo-frame':
        this.request({
          type: 'reading', title: 'Bedroom Drawing', photo: true,
          text: 'A crayon drawing of Sir Whiskers, the cat. The sun is enormous. The cat is mostly a circle.\n\nOn the back, in wobbly letters: "Best cat. Best summer."',
          image: 'assets/items/photo.png',
        });
        return true;

      case 'compost':
        if (state.hasItem('feather')) {
          this.request({ type: 'text', title: 'Compost Heap', text: 'Warm, steaming, and full of worms. The feather is already in your pocket.' });
          return true;
        }
        this.request({
          type: 'reading', title: 'Compost Heap',
          text: 'You poke the compost with a stick. A magpie feather is sticking out of the pile — black, white and very shiny.',
        });
        state.setFlag('found_feather');
        bus.emit(EV.TOAST, { kind: 'quest', ico: '🪶', title: 'Clue', text: 'The magpie has been digging here' });
        return true;

      case 'apple-tree':
        if (state.has('magpie_done') || state.hasItem('key')) {
          this.request({
            type: 'text', title: 'Apple Tree',
            text: 'The magpie’s nest is empty now. The branch still has a very fine view of the village.',
          });
          return true;
        }
        this.request({ type: 'puzzle', id: 'magpie' });
        return true;

      case 'shed':
        this.request({ type: 'puzzle', id: 'shed-lock' });
        return true;

      case 'pond':
        this.request({
          type: 'text', title: 'Duck Pond',
          text: state.has('fed_ducks')
            ? 'The ducks are having a very good day. The goose is having a better one.'
            : 'The ducks look at you hopefully. They would very much like some bread.',
        });
        return true;

      case 'clock-puzzle':
        this.request({ type: 'puzzle', id: 'clock' });
        return true;

      case 'notice-board':
        this.request({
          type: 'reading', title: 'Notice Board',
          text: 'LOST: one cat, answers to Sir Whiskers, "may be in a bucket".\n\nCHOIR PRACTICE, Thursday, bring biscuits.\n\nThe Summer Fete is on Saturday — "Mind the magpies, they have been at it again."',
        });
        state.setFlag('read_notice');
        return true;

      case 'chalkboard':
        this.request({
          type: 'reading', title: 'Chalkboard',
          text: '"Today: cinnamon buns. Tomorrow: more cinnamon buns. — Klara"\n\nBelow, in smaller chalk: "Lost something shiny? Ask the magpie. They take everything shiny."',
        });
        state.setFlag('read_chalkboard');
        state.setFlag('quest_ducks_revealed');
        return true;

      case 'crossword':
        break;
      case 'coffee-table':
        this.request({
          type: 'reading', title: 'Coffee Table',
          text: 'A book open on a crossword. Seven across: "Shiny object thief (6)".\n\nSomeone has written MAGPIE in pencil and underlined it three times.',
        });
        state.setFlag('crossword_magpie');
        return true;

      case 'diary-cabinet':
        this.request({
          type: 'reading', title: 'Cabinet of Records',
          text: 'Old newspapers: "MAGPIE RETURNS WATCH TO BAKER — APOLOGY PENDING".\n\nTucked in the drawer is Grandpa’s old diary.',
          image: 'assets/items/diary.png',
        });
        state.setFlag('found_diary');
        return true;

      case 'front-door':
        return this.frontDoor(obj) || true;

      case 'blueprints':
        this.request({
          type: 'reading', title: 'Blueprints',
          text: 'A blueprint labelled "MAGPIE-PROOF BIRD FEEDER, Mk IV".\n\nGrandpa has been at war with the magpies for years, and the magpies are winning.',
        });
        state.setFlag('saw_blueprint');
        return true;

      case 'clockmaker':
        return this.talkToGramps();

      case 'counter':
        this.request({
          type: 'text', title: 'Shop Counter',
          text: 'You ring the brass bell. Klara appears from behind a mountain of flour sacks, wiping her hands on her apron.',
        });
        state.setFlag('quest_ducks_revealed');
        return true;

      case 'dark-corner': {
        if (state.has('corner_lit')) {
          this.request({
            type: 'text', title: 'Dark Corner',
            text: 'Now that the corner is lit, all you can see is dust, a dead spider, and your own very brave face.',
          });
          return true;
        }
        const hasLight = state.hasItem('flashlight') && state.has('flashlight_ready');
        if (state.hasItem('flashlight') && !state.has('flashlight_ready')) {
          this.request({
            type: 'text', title: 'Dark Corner',
            text: 'You click the flashlight. It is completely dead. It needs a battery.',
          });
          return true;
        }
        if (!hasLight) {
          this.request({
            type: 'text', title: 'Dark Corner',
            text: 'It is far too dark to see into. Something down there sparkles, though. Just a little. You need a light.',
          });
          return true;
        }
        this.request({ type: 'puzzle', id: 'dark-corner' });
        return true;
      }
    }
    return false;
  }

  /** Item used on another item from the bag. */
  useItemOnItem(a: ItemId, b: ItemId): { ok: boolean; message: string } {
    if ((a === 'tin' && b === 'tin_key') || (a === 'tin_key' && b === 'tin')) {
      state.setFlag('tin_opened');
      state.removeItem('tin_key');
      state.addItem('coin', true);
      state.addItem('feather', true);
      bus.emit(EV.SFX, 'unlock');
      state.checkQuests();
      state.save();
      const msg = 'The tiny pewter key turns with a click. Inside the tin: three stale biscuits, a sunflower coin and a black-and-white feather.\n\nWritten inside the lid: “MAGPIE. APPLE TREE. SHINY THINGS.”';
      this.request({ type: 'reading', title: 'Biscuit Tin', text: msg });
      return { ok: true, message: msg };
    }
    if ((a === 'tin' || a === 'tin_key') && !(a === 'tin' && b === 'tin_key')) {
      const res = state.useItem(a, b);
      return res;
    }
    const res = state.useItem(a, b);
    return { ok: res.ok, message: res.message };
  }

  /** Using an item on an object. Returns true when handled. */
  private applyItem(obj: ObjectDef, item: ItemId): void {
    const use = (msg: string, ok = true): void => {
      this.selectedItem = null;
      bus.emit(EV.SELECT_ITEM, null);
      bus.emit(EV.SFX, ok ? 'correct' : 'wrong');
      this.request({ type: 'text', title: ITEMS[item]?.name ?? 'Item', text: msg });
    };

    switch (obj.id) {
      case 'tin':
        if (item === 'tin_key') {
          state.setFlag('tin_opened');
          state.removeItem('tin_key');
          state.addItem('coin', true);
          state.addItem('feather', true);
          this.selectedItem = null;
          bus.emit(EV.SELECT_ITEM, null);
          bus.emit(EV.SFX, 'unlock');
          state.checkQuests();
          this.request({
            type: 'reading', title: 'Biscuit Tin',
            text: 'The tiny pewter key turns with a click. Inside the tin: three stale biscuits, a sunflower coin and a black-and-white feather.\n\nWritten on the inside of the lid in pencil: “MAGPIE. APPLE TREE. SHINY THINGS.”',
          });
          return;
        }
        use('The tin has a tiny lock. A tiny key would probably do it.');
      case 'front-door':
        if (item === 'key') {
          state.setFlag('door_unlocked');
          state.markPuzzleSolved('front-door');
          bus.emit(EV.SFX, 'unlock');
          this.request({
            type: 'text', title: 'Front Door',
            text: 'The brass key turns. The door swings open onto the garden, and the whole sunny village beyond it.',
          });
          bus.emit(EV.TOAST, { kind: 'quest', ico: '🔑', title: 'Unlocked', text: 'The front door is open' });
          return;
        }
        use('That does not fit this lock.');
      case 'shed':
        if (item === 'crowbar') {
          state.setFlag('shed_open');
          state.markPuzzleSolved('shed-lock');
          bus.emit(EV.SFX, 'unlock');
          this.request({
            type: 'reading', title: 'Garden Shed',
            text: 'You wedge the crowbar under the padlock and lean on it. The padlock gives up with a rusty clank.\n\nInside: a shelf of tools, a bicycle pump, and a long shiny magpie feather.',
          });
          return;
        }
        use('The padlock will not budge for that.');
      case 'apple-tree':
      case 'magpie-nest-spot':
        if (state.has('magpie_done')) {
          use('The nest is empty now. Even the magpie has moved on to newer crimes.');
        }
        this.request({ type: 'puzzle', id: 'magpie' });
        return;
      case 'drawer':
        if (item === 'lens') {
          state.setFlag('lens_used');
          this.request({ type: 'puzzle', id: 'drawer-code' });
          return;
        }
        use('The drawer is locked. The little keyhole has scratches around it.');
      case 'dark-corner':
        if (item === 'flashlight') {
          if (!state.has('flashlight_ready')) {
            use('It is completely dead. It needs a battery.');
          }
          this.request({ type: 'puzzle', id: 'dark-corner' });
          return;
        }
        use('That will not help you see in the dark.');
      default:
        use(`${ITEMS[item]?.name ?? 'That'} does not seem to help here.`, false);
    }
  }

  /** The front door: unlock + travel to the garden when possible. */
  frontDoor(obj: ObjectDef): boolean {
    if (state.has('door_unlocked')) {
      state.moveTo('garden', { x: 640, y: 560 });
      bus.emit(EV.SFX, 'door');
      return true;
    }
    if (state.hasItem('key')) {
      state.setFlag('door_unlocked');
      state.markPuzzleSolved('front-door');
      bus.emit(EV.SFX, 'unlock');
      this.request({
        type: 'text', title: 'Front Door',
        text: 'You slide the brass key into the lock. It turns with a satisfying clunk — and the door swings open onto the garden.',
      });
      state.moveTo('garden', { x: 640, y: 560 });
      return true;
    }
    bus.emit(EV.SFX, 'locked');
    this.request({
      type: 'reading', title: 'Front Door',
      text: 'Locked tight.\n\nGrandma has gone to open the shop and taken the key — or lost it, which is much more like Grandma.\n\nThe key must be somewhere in the cottage. Or somewhere worse.',
    });
    state.setFlag('door_checked');
    return true;
  }

  exitTo(exit: ExitDef, loc: LocationDef): void {
    if (exit.requiresFlag && !state.has(exit.requiresFlag)) {
      bus.emit(EV.SFX, 'locked');
      this.request({ type: 'text', title: exit.label, text: exit.deadEndLine ?? 'That way is closed for now.' });
      return;
    }
    const target = locationById(exit.to);
    if (!target) return;
    const spawn = exit.spawn ?? target.spawn;
    bus.emit(EV.SFX, 'door');
    state.moveTo(exit.to, spawn);
  }

  talkToGramps(): boolean {
    this.request({ type: 'dialogue', id: 'gramps', npcLabel: 'Grandpa', sheet: 'gramps' });
    return true;
  }
}

export const interactions = new Interactions();
export const sfxBus = sfx;
