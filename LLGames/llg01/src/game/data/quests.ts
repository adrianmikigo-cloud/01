import type { GameState } from '../../systems/GameState';

export interface ObjectiveDef {
  id: string;
  text: string;
  isDone: (s: GameState) => boolean;
}

export interface QuestDef {
  id: string;
  title: string;
  kind: 'main' | 'side' | 'hidden';
  description: string;
  requires?: string;
  hidden?: boolean;
  showWhenDone?: boolean;
  objectives: ObjectiveDef[];
  reward?: string[];
}

/**
 * Episode 01 quests. The objective predicates read the same state the
 * headless tests use, so the quest log can never drift from the game logic.
 */
export const QUESTS: QuestDef[] = [
  {
    id: 'main-key',
    title: 'The Missing Key',
    kind: 'main',
    description:
      'Grandma has gone to open the shop and locked the front door behind her. Without the house key nobody can leave — and the sun is shining.',
    objectives: [
      { id: 'search-bedroom', text: 'Search your bedroom for clues', isDone: (s) => s.hasItem('note') && s.hasItem('tin') },
      { id: 'read-note', text: 'Read the note you found', isDone: (s) => s.has('read_note') },
      { id: 'open-tin', text: 'Find a way to open the biscuit tin', isDone: (s) => s.has('tin_opened') },
      { id: 'find-digits', text: 'Discover the three digits of the drawer code', isDone: (s) => s.has('code_known') },
      { id: 'solve-drawer', text: 'Open the locked bottom drawer', isDone: (s) => s.has('drawer_unlocked') },
      { id: 'find-key', text: 'Get the house key back from the magpie', isDone: (s) => s.hasItem('key') },
      { id: 'open-door', text: 'Unlock the front door and open it', isDone: (s) => s.has('door_unlocked') },
    ],
  },
  {
    id: 'side-magpie',
    title: 'A Very Guilty Magpie',
    kind: 'side',
    description:
      'A magpie has been stealing shiny things from the whole street. Find out where it keeps its treasure.',
    requires: 'quest_side_revealed',
    objectives: [
      { id: 'talk-oskar', text: 'Ask Mr Oskar about the magpie', isDone: (s) => s.has('oskar_magpie') },
      { id: 'read-chalk', text: 'Read the baker’s chalkboard', isDone: (s) => s.has('read_chalkboard') },
      { id: 'feather', text: 'Find a magpie feather in the compost', isDone: (s) => s.has('found_feather') },
      { id: 'bait', text: 'Bait the magpie with something shiny', isDone: (s) => s.puzzleSolved('magpie') },
    ],
  },
  {
    id: 'side-ducks',
    title: 'Bread for the Ducks',
    kind: 'side',
    description: 'The park ducks have been giving you looks. Klara has a suggestion.',
    requires: 'quest_ducks_revealed',
    objectives: [
      { id: 'get-bread', text: 'Get a loaf from Klara’s shop', isDone: (s) => s.hasItem('bread') || s.has('fed_ducks') },
      { id: 'feed', text: 'Feed the ducks at the pond', isDone: (s) => s.has('fed_ducks') },
    ],
  },
  {
    id: 'side-clock',
    title: 'The Clockmaker’s Gear',
    kind: 'side',
    description: 'Grandpa’s grandfather clock has been silent for a week. He would never ask for help.',
    requires: 'quest_clock_revealed',
    objectives: [
      { id: 'find-gear', text: 'Find a brass gear for the clock', isDone: (s) => s.hasItem('gear') || s.puzzleSolved('clock') },
      { id: 'fix', text: 'Repair the grandfather clock', isDone: (s) => s.puzzleSolved('clock') },
    ],
  },
  {
    id: 'side-cat',
    title: 'Where is Sir Whiskers?',
    kind: 'hidden',
    description: 'The notice board says a cat is missing. The cat is probably fine. Probably.',
    requires: 'read_notice',
    hidden: true,
    objectives: [
      { id: 'find-cat', text: 'Find Sir Whiskers somewhere unexpected', isDone: (s) => s.has('found_cat') },
    ],
  },
  {
    id: 'side-library',
    title: 'The Librarian’s Favour',
    kind: 'hidden',
    description: 'Someone left a magnifying glass in the library with your name almost on it.',
    requires: 'found_diary',
    hidden: true,
    objectives: [
      { id: 'read-diary', text: 'Read Grandpa’s old diary', isDone: (s) => s.has('read_diary') },
    ],
  },
];

export const questTitle = (id: string): string => QUESTS.find((q) => q.id === id)?.title ?? id;
