import type { GameState } from '../../systems/GameState';

export interface DialogueChoice {
  id: string;
  text: string;
  /** hidden unless this returns true */
  show?: (s: GameState) => boolean;
  /** what the NPC answers */
  reply?: string;
  /** follow-up choices shown after the reply */
  then?: string;
  /** state changes */
  effect?: (s: GameState) => void;
  /** item given when chosen */
  gives?: string;
  /** flag set when chosen */
  setFlag?: string;
  tag?: string;
}

export interface DialogueLine {
  text: string;
}

export interface DialogueNode {
  text: (s: GameState) => string;
  choices: DialogueChoice[];
}

export interface DialogueDef {
  id: string;
  speaker: string;
  sheet: string;
  /** every branch id that counts towards the "talked to 5 villagers" achievement */
  villager: string;
  nodes: Record<string, DialogueNode>;
}

/**
 * All conversations. Node `root` is where every conversation starts.
 * Branches are data-driven and re-openable: the choices remain available
 * (with different flavour) so the player can always ask again.
 */
export const DIALOGUES: Record<string, DialogueDef> = {
  /* ------------------------------------------------------------------ OSKAR */
  oskar: {
    id: 'oskar',
    speaker: 'Mr Oskar',
    sheet: 'oskar',
    villager: 'oskar',
    nodes: {
      root: {
        text: (s) => (s.has('oskar_met')
          ? 'Mr Oskar adjusts his glasses. “Back again? Good. Curiosity is a muscle, you know.”'
          : 'A slim man with round glasses is polishing a mailbox that is already spotless. “Morning! You must be Mia. Your grandmother talks about you and the magpie in the same sentence, which is worrying.”'),
        choices: [
          {
            id: 'magpie', text: 'A magpie? What has it done?', tag: 'ask',
            setFlag: 'oskar_magpie',
            reply: '“Done? It has stolen my watch, half of Klara’s buttons and — I am fairly sure — a pair of my socks. It lives in the old apple tree by your garden. Loves anything that sparkles.”',
            effect: (s) => { s.setFlag('oskar_met'); s.setFlag('quest_side_revealed'); s.markConversation('oskar'); },
            then: 'more',
          },
          {
            id: 'key', text: 'Have you seen a house key?', tag: 'ask',
            show: (s) => s.has('door_checked') || s.has('seen_empty_bowl'),
            reply: '“Ah — the famous key. Your grandmother keeps it in the wooden bowl by the stairs. Except when a certain bird decides it is jewellery.”',
            setFlag: 'oskar_key_hint',
            effect: (s) => { s.markConversation('oskar'); },
            then: 'more',
          },
          {
            id: 'lure', text: 'How would you catch a magpie?', tag: 'ask',
            show: (s) => s.has('oskar_magpie'),
            reply: '“With something shinier than what it stole. Leave it in the open, hide nearby, and be patient. Magpies cannot resist a bargain.”',
            setFlag: 'oskar_lure_hint',
            effect: (s) => { s.markConversation('oskar'); },
            then: 'more',
          },
          {
            id: 'fete', text: 'Is the Summer Fete really on Saturday?', tag: 'small talk',
            reply: '“It is. I am judging the pie contest. Last year a pigeon got into the tent and I have never fully recovered.”',
            effect: (s) => { s.markConversation('oskar'); },
            then: 'more',
          },
          { id: 'leave', text: 'Thanks, Mr Oskar!', reply: '“Any time. And Mia — do not try to out-stare a magpie. You will lose.”' },
        ],
      },
      more: {
        text: () => 'Mr Oskar looks pleased with himself, the way people do when they have been useful.',
        choices: [
          {
            id: 'magpie', text: 'Tell me about the magpie again', tag: 'ask', setFlag: 'oskar_magpie',
            reply: '“Apple tree. Shiny things. Extremely smug.”',
            effect: (s) => { s.markConversation('oskar'); }, then: 'more',
          },
          {
            id: 'lure', text: 'How do I catch it?', tag: 'ask', show: (s) => s.has('oskar_magpie'),
            reply: '“Bait it with something shiny. A coin will do. Then hide and wait.”',
            setFlag: 'oskar_lure_hint', effect: (s) => { s.markConversation('oskar'); }, then: 'more',
          },
          { id: 'bye', text: 'See you later!', reply: '“Mind the goose in the park. It has opinions.”' },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ KLARA */
  klara: {
    id: 'klara',
    speaker: 'Klara the Baker',
    sheet: 'klara',
    villager: 'klara',
    nodes: {
      root: {
        text: (s) => (s.has('klara_met')
          ? 'Klara dusts flour off her hands. “Back for more bread? Or more gossip?”'
          : 'Klara leans over the shop counter, apron dusted with flour. “Well hello, little detective! Your grandmother said you would be hunting for something today.”'),
        choices: [
          {
            id: 'bread', text: 'Could I have some bread for the ducks?', tag: 'quest',
            show: (s) => !s.has('fed_ducks') && !s.hasItem('bread'),
            gives: 'bread',
            reply: '“Take a loaf, and tell those ducks they owe me. They have been very rude to the swans.”',
            effect: (s) => { s.setFlag('klara_met'); s.setFlag('quest_ducks_revealed'); s.markConversation('klara'); },
            then: 'more',
          },
          {
            id: 'key', text: 'Did a magpie steal my key?', tag: 'ask',
            show: (s) => s.has('door_checked') || s.has('oskar_magpie') || s.has('seen_empty_bowl'),
            reply: '“I would not put it past it. It took my best ribbon last spring and returned it a week later, covered in jam.”',
            setFlag: 'klara_magpie',
            effect: (s) => { s.markConversation('klara'); },
            then: 'more',
          },
          {
            id: 'coin', text: 'Look at this coin!', tag: 'ask',
            show: (s) => s.hasItem('coin'),
            reply: '“Ooh, a sunflower coin — those are lucky. If you ever find a second one, I will trade you a cinnamon bun for it.”',
            effect: (s) => { s.markConversation('klara'); },
            then: 'more',
          },
          {
            id: 'cheese', text: 'Is there anything for the little mouse in the garage?', tag: 'quest',
            show: (s) => !s.hasItem('cheese') && !s.has('mouse_fed'),
            reply: '“For that mouse? Take the cheese end. He has been moving the screws around in your grandfather’s workshop, and Grandpa will never admit it is funny.”',
            gives: 'cheese',
            setFlag: 'klara_cheese',
            effect: (s) => { s.markConversation('klara'); },
            then: 'more',
          },
          {
            id: 'fete', text: 'What is happening at the fete?', tag: 'small talk',
            reply: '“Pies, jam, a dog with a hat, and Mr Oskar judging everything with great seriousness.”',
            effect: (s) => { s.markConversation('klara'); },
            then: 'more',
          },
          { id: 'bye', text: 'Thank you, Klara!', reply: '“Go on! And tell your grandmother the cake is still off limits.”' },
        ],
      },
      more: {
        text: () => 'Klara slides a tray of buns into the oven and looks back at you kindly.',
        choices: [
          {
            id: 'bread', text: 'About the ducks…', tag: 'ask', show: (s) => !s.has('fed_ducks') && !s.hasItem('bread'),
            gives: 'bread', reply: '“Yes, yes — take a loaf. Go, before it goes cold. The ducks do not like cold bread.”',
            effect: (s) => { s.markConversation('klara'); }, then: 'more',
          },
          { id: 'bye', text: 'Bye!', reply: '“Bye, Mia. Take the sunshine with you.”' },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ BEN */
  gardener: {
    id: 'gardener',
    speaker: 'Ben the Gardener',
    sheet: 'gardener',
    villager: 'gardener',
    nodes: {
      root: {
        text: (s) => (s.has('ben_met')
          ? 'Ben pats the compost heap the way other people pat a dog. “Compost is patience,” he says, to nobody in particular.'
          : 'A tall gardener in a straw hat is arguing gently with a goose. He stops when he sees you. “Hello there! Ben. I look after all this wildness.”'),
        choices: [
          {
            id: 'magpie', text: 'The magpie from the apple tree — do you know it?', tag: 'ask',
            reply: '“Do I know it? It stole my best seed marker. Look in the compost heap, it keeps dropping shiny things in there to hide them.”',
            setFlag: 'ben_magpie',
            effect: (s) => { s.setFlag('ben_met'); s.markConversation('gardener'); s.setFlag('quest_side_revealed'); },
            then: 'more',
          },
          {
            id: 'acorn', text: 'I found a perfect acorn.', tag: 'quest',
            show: (s) => s.hasItem('acorn') && !s.has('ben_acorn'),
            reply: '“That is a fine one! Keep it. Plant it and in fifty years someone will climb it and look over the whole valley.”',
            setFlag: 'ben_acorn',
            effect: (s) => { s.markConversation('gardener'); },
            then: 'more',
          },
          {
            id: 'bench', text: 'The bench is still wet.', tag: 'small talk',
            reply: '“I did write a sign.” He glances at the tiny WET PAINT sign. “It is a very polite sign.”',
            effect: (s) => { s.markConversation('gardener'); },
            then: 'more',
          },
          {
            id: 'shed', text: 'Can I look inside the shed?', tag: 'ask',
            reply: '“If you can get the padlock off, help yourself. The crowbar is in the garage, on the floor somewhere, as usual.”',
            setFlag: 'ben_shed_hint',
            effect: (s) => { s.markConversation('gardener'); },
            then: 'more',
          },
          { id: 'bye', text: 'Thanks, Ben!', reply: '“Mind the goose on your way out. It is a menace and it knows it.”' },
        ],
      },
      more: {
        text: () => 'Ben turns back to his sunflower and says “almost there, almost there” to it.',
        choices: [
          { id: 'compost', text: 'The compost heap again?', reply: '“Go on, have a poke. Everybody does.”' },
          { id: 'bye', text: 'Bye!', reply: '“Grow well!”' },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ PIP */
  child: {
    id: 'child',
    speaker: 'Pip',
    sheet: 'child',
    villager: 'pip',
    nodes: {
      root: {
        text: () => 'A small boy hangs upside-down from the climbing frame. “You’re the girl whose key got stolen! Everyone knows. It’s the magpie. It’s ALWAYS the magpie.”',
        choices: [
          {
            id: 'how', text: 'How do you know it’s the magpie?', tag: 'ask',
            reply: '“Because it stole my marble. And my other marble. And a spoon. I saw it fly to your garden. It hides stuff in the apple tree AND it buries stuff.”',
            setFlag: 'pip_magpie',
            effect: (s) => { s.markConversation('pip'); s.setFlag('quest_side_revealed'); },
            then: 'more',
          },
          {
            id: 'dig', text: 'Where does it bury things?', tag: 'ask',
            show: (s) => s.has('pip_magpie'),
            reply: '“Compost! It’s always digging in Ben’s compost. Gross. Good luck.”',
            effect: (s) => { s.markConversation('pip'); }, then: 'more',
          },
          {
            id: 'slide', text: 'Do you like the slide?', tag: 'small talk',
            reply: '“The slide is the best thing in the village. After the ducks. Do not tell the slide.”',
            effect: (s) => { s.markConversation('pip'); }, then: 'more',
          },
          { id: 'bye', text: 'See you, Pip!', reply: '“Bye! Watch out for the goose. It’s got a vendetta.”' },
        ],
      },
      more: {
        text: () => 'Pip swings upside-down and looks at you expectantly.',
        choices: [
          { id: 'bye', text: 'Bye!', reply: '“Told you. Magpie. Always the magpie.”' },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ GRAMPS */
  gramps: {
    id: 'gramps',
    speaker: 'Grandpa',
    sheet: 'gramps',
    villager: 'gramps',
    nodes: {
      root: {
        text: (s) => (s.has('gramps_met')
          ? 'Grandpa looks up from a nest of cogs. “Still ticking! Well — something is.”'
          : 'Grandpa has a jeweller’s loupe screwed into one eye and four clocks on the bench all saying different things. “Ah! Mia! Perfect timing. Which is a joke, obviously. Nobody here has timing.”'),
        choices: [
          {
            id: 'key', text: 'Grandma lost the house key.', tag: 'ask',
            reply: '“Did she now. Well, she keeps it in the bowl by the stairs. Unless the magpie is at it again. The magpie is always at it again.”',
            setFlag: 'gramps_key',
            effect: (s) => { s.setFlag('gramps_met'); s.markConversation('gramps'); s.setFlag('quest_side_revealed'); s.unlock('best-friend', true); },
            then: 'more',
          },
          {
            id: 'clock', text: 'Your grandfather clock is missing a gear.', tag: 'quest',
            show: (s) => !s.puzzleSolved('clock'),
            reply: '“Is it? I have been meaning to look at it for six weeks. There are gears all over the workshop — one of them will fit. Mind the springs, they bite.”',
            setFlag: 'gramps_clock',
            effect: (s) => { s.markConversation('gramps'); s.setFlag('quest_clock_revealed'); },
            then: 'more',
          },
          {
            id: 'diary', text: 'I found your old diary in the library.', tag: 'ask',
            show: (s) => s.hasItem('diary'),
            reply: '“Ah. That. I wrote about soup mostly. And one very clever magpie. Did you get to the magpie part?”',
            setFlag: 'read_diary',
            effect: (s) => { s.markConversation('gramps'); s.markPuzzleSolved('diary'); },
            then: 'more',
          },
          {
            id: 'magpie', text: 'The magpie took my key.', tag: 'ask',
            show: (s) => s.has('oskar_magpie') || s.has('found_feather'),
            reply: '“A magpie stole my wedding ring in 1978 and returned it in 1979 with a bottle cap. They are not malicious. They are just very bad at giving things back.”',
            effect: (s) => { s.markConversation('gramps'); },
            then: 'more',
          },
          { id: 'bye', text: 'I’ll let you get back to it.', reply: '“Good luck out there. If a clock starts talking to you, ignore it.”' },
        ],
      },
      more: {
        text: () => 'Grandpa holds up a tiny gear to the light. “Beautiful, isn’t it? Almost as beautiful as a good soup.”',
        choices: [
          {
            id: 'clock', text: 'About the grandfather clock…', tag: 'ask', show: (s) => !s.puzzleSolved('clock'),
            reply: '“Any gear will do, as long as it turns. Give it a good shove.”',
            effect: (s) => { s.markConversation('gramps'); s.setFlag('quest_clock_revealed'); }, then: 'more',
          },
          { id: 'bye', text: 'Bye, Grandpa.', reply: '“Toodle-pip.”' },
        ],
      },
    },
  },
};

export const dialogueById = (id: string): DialogueDef | undefined => DIALOGUES[id];
