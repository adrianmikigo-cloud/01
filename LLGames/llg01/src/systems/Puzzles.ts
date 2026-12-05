import { bus, EV } from '../game/EventBus';
import { state } from './GameState';
import type { ItemId } from '../game/data/items';

export interface PuzzleClue {
  text: string;
  /** only visible once this is true */
  show?: () => boolean;
}

export interface PuzzleDef {
  id: string;
  title: string;
  kind: 'code' | 'sequence' | 'hidden-object' | 'quiz';
  intro: string;
  clues: PuzzleClue[];
  done: () => boolean;
  /** called once the puzzle is finished */
  onSolved: () => void;
  /** optional: what happens on a wrong answer */
  onFail?: () => void;
  hint?: string;
  data?: any;
}

export const DIGITS = (single: number, double: number, triple: number, quad: number) => ({
  single, double, triple, quad,
});

/**
 * Puzzle definitions. Answer checking lives here so the headless test-suite
 * can drive a complete solution without a browser.
 */
export const PUZZLES: Record<string, PuzzleDef> = {
  /* ---------------------------------------------------- 1. the drawer code */
  'drawer-code': {
    id: 'drawer-code',
    title: 'The Locked Bottom Drawer',
    kind: 'code',
    intro:
      'Three little brass wheels and a tiny scratched instruction: “The answer is written all over this room.”',
    clues: [
      { text: '<b>On the back of the framed drawing:</b> “3 cats in the picture.”' },
      { text: '<b>Scratched inside the toy chest lid:</b> “7 bears live here.”', show: () => state.seen('toy-chest') },
      { text: '<b>On the window frame:</b> “2 birds outside.”', show: () => state.seen('window') },
      { text: '<b>On the wardrobe door:</b> “count the drawers, not the socks.”', show: () => state.seen('drawer') },
    ],
    hint: 'Look at the three clues <i>in order</i>: cats, bears, birds. Cat + bear + bird = the three wheels.',
    data: { answer: ['3', '7', '2'], digits: 3 },
    done: () => state.has('drawer_unlocked'),
    onSolved: () => {
      state.setFlag('drawer_unlocked');
      state.setFlag('code_known');
      state.markPuzzleSolved('drawer-code');
      state.addItem('flashlight', true);
      bus.emit(EV.TOAST, { kind: 'item', icon: 'assets/items/flashlight.png', title: 'Found', text: 'Working flashlight' });
    },
  },

  /* ------------------------------------------------------- 2. magpie puzzle */
  magpie: {
    id: 'magpie',
    title: 'The Magpie’s Nest',
    kind: 'sequence',
    intro:
      'The magpie watches you from its nest, one shiny eye fixed on your pockets. It will trade — but only for something it really wants.',
    clues: [
      { text: 'Magpies collect <b>shiny things</b>. A coin is shiny. A feather is not.' },
      { text: 'Klara says the magpie loves <b>sunflower coins</b>.', show: () => state.has('klara_magpie') || state.has('read_chalkboard') },
      { text: 'Pip says the magpie <b>buries</b> its treasure before it hides it.', show: () => state.has('pip_magpie') },
    ],
    hint: 'Use the sunflower coin from the sandpit, the shop or the biscuit tin on the nest.',
    data: {
      accepts: ['coin'],
      sequence: ['coin'],
      baitItem: 'coin' as ItemId,
    },
    done: () => state.has('magpie_done'),
    onSolved: () => {
      state.setFlag('magpie_done');
      state.markPuzzleSolved('magpie');
      state.removeItem('coin' as ItemId);
      state.addItem('key' as ItemId);
      state.unlock('key-finder');
      bus.emit(EV.TOAST, { kind: 'quest', ico: '🔑', title: 'Found', text: 'The house key!' });
    },
  },

  /* ----------------------------------------------------------- 3. clock gear */
  clock: {
    id: 'clock',
    title: 'The Grandfather Clock',
    kind: 'quiz',
    intro:
      'Three sockets, three little questions engraved on the clock face. Grandpa’s handwriting, full of soup and mischief.',
    clues: [
      { text: '<b>I.</b> Which gear turns the hands?' },
      { text: '<b>II.</b> What makes a clock tick?' },
      { text: '<b>III.</b> What does a clock never do?' },
    ],
    hint: 'Grandpa says: “the big wheel drives, the small wheel steadies, and clocks never hurry.”',
    data: {
      questions: [
        {
          q: 'Which gear turns the hands of the grandfather clock?',
          options: ['The great wheel', 'The pendulum weight', 'The little brass screw'], answer: 0,
        },
        {
          q: 'What makes a clock go tick?',
          options: ['Wind and gravity', 'Sunlight', 'Very small mice'], answer: 0,
        },
        {
          q: 'What does a good clock never do?',
          options: ['Hurry', 'Sleep', 'Count'], answer: 0,
        },
      ],
    },
    done: () => state.has('clock_fixed'),
    onSolved: () => {
      state.setFlag('clock_fixed');
      state.markPuzzleSolved('clock');
      state.removeItem('gear' as ItemId);
      bus.emit(EV.TOAST, { kind: 'quest', ico: '🕰️', title: 'Repaired', text: 'The grandfather clock ticks again' });
    },
  },

  /* ------------------------------------------------------- 4. dark corner */
  'dark-corner': {
    id: 'dark-corner',
    title: 'Something in the Dark',
    kind: 'hidden-object',
    intro:
      'Your flashlight cuts a warm yellow circle through the dust. Something in the corner is definitely shining back at you.',
    clues: [
      { text: 'Four shiny things are hiding in the dark.' },
      { text: 'One of them is a <b>paperclip</b>. Grandpa is always losing those.', show: () => state.has('oskar_key_hint') },
    ],
    hint: 'Sweep the light slowly across the floor and the shelves.',
    data: {
      targets: [
        { id: 'clip', icon: 'assets/items/paperclip.png', x: 22, y: 62, label: 'Paperclip' },
        { id: 'lens', icon: 'assets/items/lens.png', x: 47, y: 38, label: 'Magnifier' },
        { id: 'stamp', icon: 'assets/items/stamp.png', x: 68, y: 72, label: 'Stamp' },
        { id: 'gear', icon: 'assets/items/gear.png', x: 84, y: 44, label: 'Gear' },
      ],
      rewards: ['paperclip', 'lens', 'stamp', 'gear'],
    },
    done: () => state.has('corner_lit'),
    onSolved: () => {
      state.setFlag('corner_lit');
      state.markPuzzleSolved('dark-corner');
      (PUZZLES['dark-corner'].data.rewards as string[]).forEach((r) => state.addItem(r as ItemId, true));
      bus.emit(EV.TOAST, { kind: 'item', ico: '🔦', title: 'Found', text: 'Four shiny things in the dark' });
    },
  },

  /* ------------------------------------------------------- 5. shed padlock */
  'shed-lock': {
    id: 'shed-lock',
    title: 'The Shed Padlock',
    kind: 'quiz',
    intro: 'The padlock is old and shy. It has one question for you before it will consider budging.',
    clues: [{ text: 'Ben said the crowbar is in the garage.' }],
    hint: 'A crowbar is not subtle, but it is very persuasive.',
    data: {
      questions: [{
        q: 'The padlock is rusted shut. What now?',
        options: ['Use the crowbar', 'Knock politely', 'Ask the goose for help'],
        answer: 0,
      }],
    },
    done: () => state.has('shed_open'),
    onSolved: () => {
      state.setFlag('shed_open');
      state.markPuzzleSolved('shed-lock');
      state.addItem('feather' as ItemId, true);
      state.addItem('glue' as ItemId, true);
      bus.emit(EV.TOAST, { kind: 'item', ico: '🪶', title: 'Found', text: 'Magpie feather & glue' });
    },
  },
};

/**
 * Answer checking shared by UI + tests.
 * Returns 'ok' | 'wrong' | 'done'.
 */
export function solveCode(id: string, entry: string[]): 'ok' | 'wrong' | 'done' {
  const p = PUZZLES[id];
  if (!p) return 'wrong';
  if (p.done()) return 'done';
  const answer = (p.data.answer as string[]).map((a) => String(a));
  const ok = entry.length === answer.length && entry.every((v, i) => v === answer[i]);
  if (ok) {
    p.onSolved();
    bus.emit(EV.SFX, 'correct');
    return 'ok';
  }
  p.onFail?.();
  bus.emit(EV.SFX, 'wrong');
  return 'wrong';
}

export function solveSequence(id: string, picks: string[]): 'ok' | 'wrong' | 'done' {
  const p = PUZZLES[id];
  if (!p) return 'wrong';
  if (p.done()) return 'done';
  const need = (p.data.accepts as string[]) ?? [];
  const ok = picks.length > 0 && picks.every((v) => need.includes(v));
  if (ok) {
    p.onSolved();
    bus.emit(EV.SFX, 'correct');
    return 'ok';
  }
  bus.emit(EV.SFX, 'wrong');
  return 'wrong';
}

export function solveHiddenObject(id: string, found: string[]): 'ok' | 'partial' | 'done' {
  const p = PUZZLES[id];
  if (!p) return 'partial';
  if (p.done()) return 'done';
  const all = (p.data.targets as Array<{ id: string }>).map((t) => t.id);
  const complete = all.every((t) => found.includes(t));
  if (complete) {
    p.onSolved();
    bus.emit(EV.SFX, 'correct');
    return 'ok';
  }
  return 'partial';
}

export function puzzleAnswer(id: string): string[] {
  return (PUZZLES[id]?.data?.answer as string[]) ?? [];
}
