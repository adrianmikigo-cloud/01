import type { LocationDef } from './types';

/**
 * All eight locations of Episode 01.
 * Coordinates are in background pixels (1280 x 720).
 */
export const LOCATIONS: LocationDef[] = [
  /* ------------------------------------------------------------------ BEDROOM */
  {
    id: 'bedroom',
    name: 'Mia’s Bedroom',
    kind: 'room',
    bg: 'assets/rooms/bedroom.webp',
    music: 'theme_home',
    bounds: [150, 470, 1000, 170],
    spawn: { x: 640, y: 600 },
    floorY: 470,
    focus: { x: 0.47, y: 0.52, zoom: 1.16 },
    mapPos: { x: 0.3, y: 0.3 },
    objects: [
      {
        id: 'bed', x: 250, y: 470, radius: 120, label: 'Bed', kind: 'prop', icon: '🛏️',
        description: 'A patchwork quilt, and a suspicious lump under the pillow.',
        text: 'You lift the pillow. Nothing but fluff and one very old sock.\n\nTucked between the mattress and the headboard you find a crumpled note.',
        gives: 'note',
        lines: ['You have already stripped this bed. It will not give up any more secrets.'],
        once: false,
      },
      {
        id: 'drawer', x: 730, y: 450, radius: 95, label: 'Chest of Drawers', kind: 'container', icon: '🗄️',
        description: 'Four drawers, one of them slightly open.',
        text: 'The top drawer is full of hair clips and googly eyes. The second holds socks, rolled with military precision.\n\nIn the bottom drawer, something hard rattles: a flashlight, and a torch battery.',
        gives: 'flashlight',
        setsFlag: 'drawer_open',
        image: 'assets/items/tin.png',
        lines: ['The drawers are empty now, apart from socks that are definitely not mine.'],
      },
      {
        id: 'wardrobe', x: 545, y: 430, radius: 90, label: 'Wardrobe', kind: 'container', icon: '🚪',
        description: 'Tall wooden wardrobe. It smells of cedar and adventures.',
        text: 'Coats, hats, a raincoat with one sleeve inside-out, and — at the very back — a biscuit tin with a tiny lock.',
        gives: 'tin',
        setsFlag: 'wardrobe_open',
        lines: ['Only coats and one suspiciously large spider. You leave it alone.'],
      },
      {
        id: 'photo-frame', x: 905, y: 300, radius: 80, label: 'Framed Photo', kind: 'prop', icon: '🖼️',
        description: 'A framed photo of the family cat, drawn by someone small.',
        text: 'A crayon drawing of Sir Whiskers, the cat. The sun is enormous. The cat is mostly a circle.\n\nSomeone has written on the back: "Best cat. Best summer."',
        image: 'assets/items/photo.png',
      },
      {
        id: 'toy-chest', x: 1180, y: 470, radius: 100, label: 'Toy Chest', kind: 'container', icon: '🧸',
        description: 'A painted chest overflowing with bears and building blocks.',
        text: 'Two teddy bears, one wooden train and a collection of bottle caps.\n\nNothing useful. But you tuck the smaller bear in properly.',
        lines: ['The bears are asleep. Do not disturb.'],
      },
      {
        id: 'window', x: 960, y: 250, radius: 90, label: 'Window', kind: 'prop', icon: '🪟',
        description: 'Morning light and the top of the apple tree.',
        text: 'Outside the window the village is waking up: a bike bell, a door slamming, a choir of extremely committed birds.',
      },
      {
        id: 'bookshelf', x: 130, y: 240, radius: 80, label: 'Floating Shelf', kind: 'prop', icon: '📚',
        description: 'Three books and a very dusty owl.',
        text: 'One book is a bird guide. There is a page on magpies, dog-eared about ten times.',
        gives: 'book',
        lines: ['Only dust and a book you already took.'],
      },
      {
        id: 'desk', x: 930, y: 440, radius: 80, label: 'Desk', kind: 'prop', icon: '✏️',
        description: 'Pencils, a model boat and a paperclip chain.',
        text: 'A half-finished drawing of a map, three pencils that have been sharpened at both ends, and a paperclip bent into a duck.',
        gives: 'paperclip',
      },
      {
        id: 'lamp', x: 730, y: 430, radius: 60, label: 'Lamp', kind: 'prop', icon: '💡',
        description: 'A warm little bedside lamp.',
        text: 'You switch the lamp on and off. On. Off. On. It never gets old.',
      },
    ],
    exits: [
      { id: 'to-hall', x: 700, y: 690, to: 'hallway', label: 'Hallway', spawn: { x: 520, y: 620 }, dir: 'down' },
    ],
    npcs: [],
    ambient: 'indoor',
  },

  /* ------------------------------------------------------------------ HALLWAY */
  {
    id: 'hallway',
    name: 'The Hallway',
    kind: 'room',
    bg: 'assets/rooms/hallway.webp',
    music: 'theme_home',
    bounds: [120, 520, 1040, 140],
    spawn: { x: 520, y: 600 },
    floorY: 520,
    focus: { x: 0.45, y: 0.52, zoom: 1.16 },
    mapPos: { x: 0.32, y: 0.52 },
    objects: [
      {
        id: 'front-door', x: 470, y: 330, radius: 110, label: 'Front Door', kind: 'door', icon: '🚪',
        description: 'The front door of the cottage. The lock is a big brassy thing.',
        text: 'The front door. A note taped to it reads: "Gone to the shop. Back before the bread is cold."\n\nThe lock needs a key.',
        needsFlag: 'door_unlocked',
        lines: ['Locked tight. The key is somewhere in this house, you are sure of it.'],
      },
      {
        id: 'coat-rack', x: 260, y: 350, radius: 100, label: 'Coat Rack', kind: 'container', icon: '🧥',
        description: 'Hats, scarves and one very long scarf.',
        text: 'You rifle through the coats. In the pocket of Grandpa’s old raincoat: a stamp with a duck on it.',
        gives: 'stamp',
        lines: ['Just lint and a button that has given up.'],
      },
      {
        id: 'console', x: 700, y: 470, radius: 100, label: 'Console Table', kind: 'container', icon: '🔑',
        description: 'A wooden bowl. Usually this is where the house key lives.',
        text: 'The bowl is empty, apart from three acorns and a note that says "KEY — DO NOT LOSE".\n\nSomeone lost it.',
        lines: ['The empty bowl looks at you accusingly.'],
        setsFlag: 'seen_empty_bowl',
      },
      {
        id: 'family-photo', x: 760, y: 300, radius: 70, label: 'Family Photos', kind: 'prop', icon: '🖼️',
        description: 'Photos from summers at the lake.',
        text: 'Grandma with a fish. Grandpa with the same fish, looking proud. Baby Mia asleep in a bucket.',
        image: 'assets/items/photo.png',
      },
      {
        id: 'stairs', x: 1050, y: 420, radius: 90, label: 'Staircase', kind: 'prop', icon: '🪜',
        description: 'The stairs creak in a friendly way.',
        text: 'You climb three steps, remember you were already upstairs, and climb back down.',
      },
      {
        id: 'boots', x: 620, y: 520, radius: 70, label: 'Boots', kind: 'prop', icon: '🥾',
        description: 'Muddy wellington boots.',
        text: 'Muddy, loved, and today completely empty.',
      },
      {
        id: 'bowl-letter', x: 700, y: 470, radius: 0, label: 'Letter', kind: 'prop', icon: '✉️',
        description: 'A letter waiting to be posted.', gives: 'mail', hiddenUntilFlag: 'never', once: true,
      },
    ],
    exits: [
      { id: 'to-bedroom', x: 520, y: 150, to: 'bedroom', label: 'Bedroom', spawn: { x: 640, y: 620 }, dir: 'up', hiddenUntilFlag: undefined },
      { id: 'to-kitchen', x: 760, y: 690, to: 'kitchen', label: 'Kitchen', spawn: { x: 300, y: 560 }, dir: 'down' },
      { id: 'to-living', x: 300, y: 690, to: 'livingroom', label: 'Living Room', spawn: { x: 900, y: 560 }, dir: 'down' },
      { id: 'to-outside', x: 470, y: 330, to: 'garden', label: 'Garden', spawn: { x: 640, y: 560 },
        requiresFlag: 'door_unlocked', deadEndLine: 'The front door is locked. You need the house key first.' },
    ],
    ambient: 'indoor',
  },

  /* ------------------------------------------------------------------ KITCHEN */
  {
    id: 'kitchen',
    name: 'The Kitchen',
    kind: 'room',
    bg: 'assets/rooms/kitchen.webp',
    music: 'theme_home',
    bounds: [140, 500, 1000, 160],
    spawn: { x: 300, y: 560 },
    floorY: 500,
    focus: { x: 0.47, y: 0.52, zoom: 1.16 },
    mapPos: { x: 0.52, y: 0.6 },
    objects: [
      {
        id: 'fridge', x: 250, y: 330, radius: 110, label: 'Fridge', kind: 'container', icon: '🧊',
        description: 'Covered in magnets, notes and one very old shopping list.',
        text: 'The fridge is a museum of lists: MILK. BREAD. DO NOT TOUCH THE CAKE.\n\nA horseshoe magnet falls off and lands at your feet. You pocket it.',
        gives: 'magnet',
        lines: ['You already took the best magnet. The cake is still off limits.'],
      },
      {
        id: 'drawer-junk', x: 470, y: 470, radius: 90, label: 'Kitchen Drawer', kind: 'container', icon: '🍴',
        description: 'Tape, string, batteries, that one whisk.',
        text: 'The everything drawer. You find a fat battery that still has a charge.',
        gives: 'battery',
        lines: ['Just string, and more string.'],
      },
      {
        id: 'sink', x: 600, y: 340, radius: 90, label: 'Sink', kind: 'prop', icon: '🚰',
        description: 'A farmhouse sink with a view of the herb pots.',
        text: 'You turn the tap. The tap makes a glugging noise and gives you exactly one drop.',
      },
      {
        id: 'stove', x: 430, y: 330, radius: 85, label: 'Stove', kind: 'prop', icon: '🫖',
        description: 'A copper kettle, gently steaming.',
        text: 'The kettle is warm. Someone was here very recently. You sniff: chamomile and biscuits.',
      },
      {
        id: 'table', x: 900, y: 470, radius: 110, label: 'Kitchen Table', kind: 'container', icon: '🍽️',
        description: 'A round table with one plate set for two.',
        text: 'Two places set. A note on the plate in Grandma’s writing: "Gone to open the shop. Lock the door!"\n\nUnder the plate: an old coin with a sunflower on it.',
        gives: 'coin',
        lines: ['The plates are still set. Somebody is expected home for lunch.'],
      },
      {
        id: 'pantry', x: 1180, y: 340, radius: 100, label: 'Pantry Shelf', kind: 'container', icon: '🫙',
        description: 'Jars of jam, beans and something alarmingly green.',
        text: 'Jam, beans, pickles, and a jar labelled "MYSTERY". You respectfully leave MYSTERY alone.\n\nBehind the flour you find a candle.',
        gives: 'candle',
        lines: ['You do not touch the MYSTERY jar.'],
      },
      {
        id: 'cat-basket', x: 640, y: 520, radius: 70, label: 'Cat Basket', kind: 'prop', icon: '🐈',
        description: 'A basket with a cat-shaped dent in it.',
        text: 'The cat is elsewhere. The basket is still warm, which is deeply suspicious.',
      },
    ],
    exits: [
      { id: 'to-hall', x: 620, y: 690, to: 'hallway', label: 'Hallway', spawn: { x: 760, y: 610 }, dir: 'down' },
    ],
    ambient: 'indoor',
  },

  /* ---------------------------------------------------------------- LIVINGROOM */
  {
    id: 'livingroom',
    name: 'Living Room',
    kind: 'room',
    bg: 'assets/rooms/livingroom.webp',
    music: 'theme_home',
    bounds: [140, 510, 1000, 150],
    spawn: { x: 900, y: 560 },
    floorY: 510,
    focus: { x: 0.47, y: 0.52, zoom: 1.16 },
    mapPos: { x: 0.18, y: 0.62 },
    objects: [
      {
        id: 'sofa', x: 330, y: 470, radius: 110, label: 'Sofa', kind: 'container', icon: '🛋️',
        description: 'A green sofa that has held a lot of naps.',
        text: 'You dig between the cushions. A coin, a raisin, and a magnifying glass with a cracked handle.',
        gives: 'lens',
        lines: ['You have already found the good stuff in this sofa.'],
      },
      {
        id: 'fireplace', x: 640, y: 360, radius: 100, label: 'Fireplace', kind: 'prop', icon: '🔥',
        description: 'A cosy fireplace with a mantel full of photos.',
        text: 'Photos on the mantel: the cottage before the new roof, Grandma on a bicycle, Grandpa holding a very large fish.\n\nOn the mantelpiece, a paperclip sits on top of a wedding invitation.',
        gives: 'paperclip',
        lines: ['The fire is not lit. The photos are still lovely.'],
      },
      {
        id: 'bookshelf-living', x: 790, y: 330, radius: 95, label: 'Bookshelf', kind: 'container', icon: '📚',
        description: 'Novels, cookbooks and one book about magpies.',
        text: 'A book of birds falls out. The magpie page is dog-eared so many times it is practically a fan.',
        gives: 'book',
        lines: ['You already borrowed the bird book.'],
      },
      {
        id: 'tv', x: 990, y: 420, radius: 85, label: 'Television', kind: 'prop', icon: '📺',
        description: 'An old television with rabbit-ear antennae.',
        text: 'You press the button. A fuzzy picture appears: a man in a hat, extremely excited about potatoes.',
      },
      {
        id: 'coffee-table', x: 640, y: 500, radius: 90, label: 'Coffee Table', kind: 'prop', icon: '☕',
        description: 'A book, a mug and a suspicious ring-shaped stain.',
        text: 'The book is open on a crossword. Seven across: "Shiny object thief (6)". Someone has written MAGPIE in pencil.',
        setsFlag: 'crossword_magpie',
      },
      {
        id: 'plant', x: 120, y: 430, radius: 80, label: 'Houseplant', kind: 'container', icon: '🪴',
        description: 'A very pleased with itself fern.',
        text: 'You water the fern. A leaf comes loose and you pop it in your pocket, because it is shiny.',
        gives: 'leaf',
      },
      {
        id: 'floor-lamp', x: 460, y: 400, radius: 70, label: 'Floor Lamp', kind: 'prop', icon: '🛋️',
        description: 'A tall lamp with a slightly crooked shade.',
        text: 'The lamp is on. You straighten the shade. It immediately goes crooked again.',
      },
    ],
    exits: [
      { id: 'to-hall', x: 300, y: 690, to: 'hallway', label: 'Hallway', spawn: { x: 300, y: 610 }, dir: 'down' },
    ],
    ambient: 'indoor',
  },

  /* ------------------------------------------------------------------ BATHROOM */
  {
    id: 'bathroom',
    name: 'Bathroom',
    kind: 'room',
    bg: 'assets/rooms/bathroom.webp',
    music: 'theme_home',
    bounds: [160, 520, 960, 140],
    spawn: { x: 640, y: 600 },
    floorY: 520,
    focus: { x: 0.45, y: 0.5, zoom: 1.16 },
    mapPos: { x: 0.46, y: 0.26 },
    objects: [
      {
        id: 'bath', x: 420, y: 430, radius: 120, label: 'Bathtub', kind: 'container', icon: '🛁',
        description: 'A clawfoot tub with a rubber duck on the rim.',
        text: 'The duck squeaks. Under the bath mat you find a shiny red ribbon from the sewing box.',
        gives: 'ribbon',
        lines: ['The duck squeaks again. It has nothing more to say.'],
      },
      {
        id: 'sink-bath', x: 720, y: 400, radius: 90, label: 'Sink & Mirror', kind: 'prop', icon: '🪞',
        description: 'A mirror, a toothbrush cup, one lonely toothbrush.',
        text: 'You look at yourself in the mirror. Your hair looks like it has plans of its own. You grin anyway.',
        lines: ['Still you. Still having a hair situation.'],
      },
      {
        id: 'cabinet', x: 980, y: 340, radius: 95, label: 'Cabinet', kind: 'container', icon: '🧴',
        description: 'A little mirrored cabinet of bottles and plasters.',
        text: 'Plasters, cough syrup, and a glow-in-the-dark star sticker. You take the sticker, obviously.',
        gives: 'glue',
        lines: ['Only plasters now.'],
      },
      {
        id: 'laundry', x: 1180, y: 470, radius: 90, label: 'Laundry Basket', kind: 'container', icon: '🧺',
        description: 'A woven basket, no laundry in sight.',
        text: 'The basket is empty. Someone in this house is suspiciously on top of the laundry.',
        lines: ['Still empty. Impressively organised.'],
      },
      {
        id: 'towel', x: 840, y: 300, radius: 70, label: 'Towel Rail', kind: 'prop', icon: '🧻',
        description: 'A soft blue towel.',
        text: 'The towel is warm. You decide not to ask why.',
      },
    ],
    exits: [
      { id: 'to-bedroom', x: 640, y: 690, to: 'bedroom', label: 'Bedroom', spawn: { x: 300, y: 560 }, dir: 'down' },
    ],
    ambient: 'indoor',
  },

  /* ------------------------------------------------------------------- GARAGE */
  {
    id: 'garage',
    name: 'Garage Workshop',
    kind: 'room',
    bg: 'assets/rooms/garage.webp',
    music: 'theme_mystery',
    bounds: [140, 510, 1000, 150],
    spawn: { x: 300, y: 560 },
    floorY: 510,
    focus: { x: 0.47, y: 0.52, zoom: 1.16 },
    mapPos: { x: 0.62, y: 0.2 },
    objects: [
      {
        id: 'workbench', x: 420, y: 440, radius: 110, label: 'Workbench', kind: 'container', icon: '🔨',
        description: 'Tools, screws, and a vice that has seen things.',
        text: 'A neat row of tools. In the little drawer under the bench: a heavy brass gear with a tag that says "CLOCK".',
        gives: 'gear',
        lines: ['The bench is tidy. Grandpa is particular about his bench.'],
      },
      {
        id: 'pegboard', x: 700, y: 300, radius: 95, label: 'Pegboard', kind: 'container', icon: '🧰',
        description: 'Silhouettes of tools, most of them present.',
        text: 'Screwdrivers, a hammer, pliers and one slot empty where something long used to hang.',
        lines: ['The empty slot is for a crowbar. That would be handy.'],
      },
      {
        id: 'crates', x: 1020, y: 460, radius: 100, label: 'Crates', kind: 'container', icon: '📦',
        description: 'Wooden crates stacked in a corner.',
        text: 'Crates of clay pots and old magazines. Wedged between them: a crowbar!',
        gives: 'crowbar',
        setsFlag: 'crates_searched',
        lines: ['You have already liberated the crowbar.'],
      },
      {
        id: 'bike', x: 1180, y: 440, radius: 90, label: 'Bicycle', kind: 'prop', icon: '🚲',
        description: 'A red bicycle with a squeaky bell.',
        text: 'Ding ding! The bell still works. The tyres do not.',
        gives: 'button',
        once: true,
        lines: ['The bell says ding. That is the whole conversation.'],
      },
      {
        id: 'dark-corner', x: 760, y: 520, radius: 90, label: 'Dark Corner', kind: 'container', icon: '🕳️',
        description: 'The floor and the wall meet in absolute darkness.',
        text: 'It is far too dark to see into. Something in there sparkles, though. Just a little.',
        requires: 'flashlight',
        lines: ['You crouch down. Too dark. You need a light.'],
      },
      {
        id: 'toolbox', x: 250, y: 470, radius: 80, label: 'Toolbox', kind: 'prop', icon: '🧰',
        description: 'A red toolbox with a broken latch.',
        text: 'Inside: screws, washers, and a tiny pewter key that does not fit anything you own. Yet.',
        gives: 'tin_key',
        lines: ['Empty but for washers.'],
      },
    ],
    exits: [
      { id: 'to-garden', x: 620, y: 690, to: 'garden', label: 'Garden', spawn: { x: 900, y: 520 }, dir: 'down' },
    ],
    ambient: 'workshop',
  },

  /* ------------------------------------------------------------------- GARDEN */
  {
    id: 'garden',
    name: 'The Garden',
    kind: 'outdoor',
    bg: 'assets/environments/garden.webp',
    music: 'theme_village',
    bounds: [120, 420, 1080, 250],
    spawn: { x: 640, y: 560 },
    floorY: 420,
    mapPos: { x: 0.2, y: 0.34 },
    objects: [
      {
        id: 'apple-tree', x: 260, y: 420, radius: 110, label: 'Apple Tree', kind: 'container', icon: '🌳',
        description: 'A gnarled apple tree with low branches.',
        text: 'You reach up and pick a perfect red apple. Above your head, a magpie is watching you.',
        gives: 'apple',
        lines: ['The tree has given you its best apple. The magpie guards the rest.'],
      },
      {
        id: 'shed', x: 1120, y: 380, radius: 110, label: 'Garden Shed', kind: 'container', icon: '🏚️',
        description: 'A shed with a padlock and a lot of spiders.',
        text: 'The shed door is padlocked. Through the window you can see a shelf of tools, and something shiny on the shelf.',
        setsFlag: 'seen_shed',
        lines: ['Locked. Something shiny is inside, though.'],
      },
      {
        id: 'flower-bed', x: 640, y: 430, radius: 100, label: 'Flower Bed', kind: 'container', icon: '🌻',
        description: 'Sunflowers taller than you.',
        text: 'You dig in the soil around the sunflowers. A shiny leaf, and a very unimpressed worm.',
        gives: 'leaf',
        lines: ['Only soil and the world’s most relaxed worm.'],
      },
      {
        id: 'compost', x: 900, y: 520, radius: 90, label: 'Compost Heap', kind: 'container', icon: '🍂',
        description: 'A warm, steaming pile of garden gold.',
        text: 'You poke the compost with a stick. A magpie feather is sticking out of the pile, black and white and unmistakable.',
        gives: 'feather',
        lines: ['You decide not to poke the compost again.'],
        setsFlag: 'found_feather',
      },
      {
        id: 'bench', x: 460, y: 520, radius: 85, label: 'Garden Bench', kind: 'prop', icon: '🪑',
        description: 'Freshly painted. A small sign says WET PAINT.',
        text: 'You sit down before you read the sign. You now have a striped bottom.',
        lines: ['The bench is still wet. You are still striped.'],
      },
      {
        id: 'magpie-nest-spot', x: 260, y: 300, radius: 0, label: 'Magpie', kind: 'npc', icon: '🐦',
        description: 'A magpie in the apple tree. It looks extremely guilty.', hiddenUntilFlag: 'never',
      },
      {
        id: 'water-barrel', x: 130, y: 500, radius: 80, label: 'Water Barrel', kind: 'prop', icon: '🪣',
        description: 'A rain barrel full to the brim.',
        text: 'You splash some water on your face. Much better. Somewhere, a frog approves.',
      },
    ],
    exits: [
      { id: 'to-hall', x: 640, y: 690, to: 'hallway', label: 'Hallway', spawn: { x: 470, y: 600 }, dir: 'down' },
      { id: 'to-street', x: 1180, y: 690, to: 'street', label: 'Street', spawn: { x: 120, y: 560 }, dir: 'right' },
      { id: 'to-garage', x: 300, y: 420, to: 'garage', label: 'Garage', spawn: { x: 620, y: 620 }, dir: 'up' },
    ],
    npcs: [
      { id: 'gardener', sheet: 'gardener', name: 'Ben the Gardener', x: 760, y: 470, dir: 'down', wander: 90 },
    ],
    ambient: 'birds',
  },

  /* ------------------------------------------------------------------- STREET */
  {
    id: 'street',
    name: 'Sunny Hill Street',
    kind: 'outdoor',
    bg: 'assets/environments/street.webp',
    music: 'theme_village',
    bounds: [100, 430, 1120, 240],
    spawn: { x: 120, y: 560 },
    floorY: 430,
    mapPos: { x: 0.55, y: 0.46 },
    objects: [
      {
        id: 'mailbox', x: 220, y: 420, radius: 90, label: 'Mailbox', kind: 'container', icon: '📬',
        description: 'A red mailbox with a flag on the side.',
        text: 'The mailbox holds a letter addressed to Grandma and an old stamp someone dropped.',
        gives: 'mail',
        lines: ['You have already collected the post.'],
        setsFlag: 'mail_collected',
      },
      {
        id: 'lamppost', x: 400, y: 380, radius: 80, label: 'Lamp Post', kind: 'prop', icon: '🏮',
        description: 'An iron lamp post with a sparrow on top.',
        text: 'The sparrow glares at you, then goes back to being a sparrow.',
      },
      {
        id: 'bench-street', x: 700, y: 500, radius: 85, label: 'Bench', kind: 'prop', icon: '🪑',
        description: 'A bench with a perfect view of everything.',
        text: 'You sit for one lovely minute. From here you can see the shop, the park path and a cat asleep on a bicycle.',
      },
      {
        id: 'bike-street', x: 820, y: 470, radius: 80, label: 'Bicycle', kind: 'prop', icon: '🚲',
        description: 'Someone has left a bicycle leaning on a wall.',
        text: 'The bicycle is unlocked, but it feels wrong to borrow it. The cat on the saddle agrees.',
      },
      {
        id: 'notice-board', x: 980, y: 340, radius: 90, label: 'Notice Board', kind: 'prop', icon: '📌',
        description: 'Village news: a lost cat, a choir practice, and one very large pie.',
        text: 'LOST: one cat, answers to Sir Whiskers, "may be in a bucket".\n\nCHOIR PRACTICE, Thursday, bring biscuits.\n\nThe Summer Fete is on Saturday — "Mind the magpies, they have been at it again."',
        setsFlag: 'read_notice',
      },
      {
        id: 'flower-box', x: 1120, y: 420, radius: 80, label: 'Flower Box', kind: 'container', icon: '🌷',
        description: 'Geraniums, and something glinting underneath.',
        text: 'You move a pot. A coin with a sunflower on it! Someone must have dropped it.',
        gives: 'coin',
        lines: ['Only geraniums now.'],
      },
      {
        id: 'puddle', x: 560, y: 600, radius: 70, label: 'Puddle', kind: 'prop', icon: '💧',
        description: 'A puddle shaped like a rabbit.',
        text: 'You jump in it. Perfect splash. A nearby pigeon looks personally offended.',
      },
    ],
    exits: [
      { id: 'to-garden', x: 40, y: 600, to: 'garden', label: 'Garden', spawn: { x: 1120, y: 600 }, dir: 'left' },
      { id: 'to-shop', x: 520, y: 430, to: 'shop', label: 'Village Shop', spawn: { x: 300, y: 560 }, dir: 'up' },
      { id: 'to-park', x: 1220, y: 690, to: 'park', label: 'Park', spawn: { x: 180, y: 520 }, dir: 'right' },
      { id: 'to-workshop', x: 1060, y: 430, to: 'workshop', label: 'Clockmaker', spawn: { x: 300, y: 560 }, dir: 'up' },
    ],
    npcs: [
      { id: 'oskar', sheet: 'oskar', name: 'Mr Oskar', x: 600, y: 480, dir: 'left', wander: 70 },
      { id: 'klara', sheet: 'klara', name: 'Klara the Baker', x: 900, y: 520, dir: 'left', wander: 40 },
    ],
    ambient: 'birds',
  },

  /* --------------------------------------------------------------------- SHOP */
  {
    id: 'shop',
    name: 'Klara’s Village Shop',
    kind: 'room',
    bg: 'assets/environments/shop.webp',
    music: 'theme_village',
    bounds: [180, 540, 920, 120],
    spawn: { x: 300, y: 560 },
    floorY: 540,
    mapPos: { x: 0.7, y: 0.36 },
    objects: [
      {
        id: 'counter', x: 760, y: 470, radius: 110, label: 'Shop Counter', kind: 'prop', icon: '🛎️',
        description: 'A wooden counter with a brass bell.',
        text: 'You ring the bell. Klara appears from behind a mountain of flour sacks, wiping her hands.',
        lines: ['Ding! You ring the bell again, just because.'],
      },
      {
        id: 'bread-rack', x: 380, y: 470, radius: 100, label: 'Bread Rack', kind: 'container', icon: '🥖',
        description: 'Rows of bread, still warm.',
        text: 'Klara waves at the rack: "Take one for the ducks — they are terribly polite."\n\nYou take a warm loaf.',
        gives: 'bread',
        lines: ['Only crumbs now. The ducks got the rest.'],
      },
      {
        id: 'shelves-shop', x: 1050, y: 350, radius: 100, label: 'Shelves', kind: 'container', icon: '🫙',
        description: 'Jars, cans and a pyramid of apples.',
        text: 'Jam, honey, and a jar of pickled something. You find a strong fridge magnet behind the honey.',
        gives: 'magnet',
        lines: ['You have already taken the magnet. The pickled something remains.'],
      },
      {
        id: 'chalkboard', x: 620, y: 280, radius: 80, label: 'Chalkboard', kind: 'prop', icon: '📝',
        description: 'Today’s specials, in chalk.',
        text: '"Today: cinnamon buns. Tomorrow: more cinnamon buns. — Klara"\n\nBelow, in smaller chalk: "Lost key? Ask the magpie. They take everything shiny."',
        setsFlag: 'read_chalkboard',
      },
      {
        id: 'apple-barrel', x: 1220, y: 480, radius: 85, label: 'Apple Barrel', kind: 'container', icon: '🍎',
        description: 'A barrel heaped with apples.',
        text: 'You pick up the shiniest apple you have ever seen. Klara says it is on the house.',
        gives: 'apple',
        lines: ['The barrel is still full. Klara’s apples are legendary.'],
      },
      {
        id: 'cheese-counter', x: 940, y: 480, radius: 80, label: 'Cheese', kind: 'container', icon: '🧀',
        description: 'A very serious cheese with a very serious smell.',
        text: 'Klara cuts you the end of a cheese. "For the little mouse in the garage," she says. "He has been very busy."',
        gives: 'cheese',
        lines: ['The cheese has been donated. The smell remains.'],
      },
    ],
    exits: [
      { id: 'to-street', x: 620, y: 690, to: 'street', label: 'Street', spawn: { x: 520, y: 500 }, dir: 'down' },
    ],
    npcs: [
      { id: 'klara-shop', sheet: 'klara', name: 'Klara the Baker', x: 780, y: 470, dir: 'down', wander: 40 },
    ],
    ambient: 'indoor',
  },

  /* --------------------------------------------------------------------- PARK */
  {
    id: 'park',
    name: 'The Village Park',
    kind: 'outdoor',
    bg: 'assets/environments/park.webp',
    music: 'theme_village',
    bounds: [100, 430, 1080, 240],
    spawn: { x: 180, y: 520 },
    floorY: 430,
    mapPos: { x: 0.82, y: 0.52 },
    objects: [
      {
        id: 'pond', x: 600, y: 470, radius: 120, label: 'Duck Pond', kind: 'prop', icon: '🦆',
        description: 'Three ducks and one extremely confident goose.',
        text: 'You throw in some bread. The ducks are delighted. The goose takes all of it and stares at you until you leave.',
        requires: 'bread',
        consume: true,
        setsFlag: 'fed_ducks',
        lines: ['The ducks look at you hopefully. They would very much like some bread.'],
      },
      {
        id: 'oak', x: 900, y: 400, radius: 120, label: 'Great Oak', kind: 'container', icon: '🌳',
        description: 'An oak tree older than the village.',
        text: 'At the base of the oak, a hollow holds a perfect acorn and a shiny bottle cap.',
        gives: 'acorn',
        lines: ['Only bark and a sleepy beetle.'],
      },
      {
        id: 'bench-park', x: 820, y: 520, radius: 90, label: 'Bench', kind: 'prop', icon: '🪑',
        description: 'A bench under the oak, carved with initials.',
        text: 'Carved into the wood: A + M, and a heart. Grandma and Grandpa, probably. Or two very romantic squirrels.',
      },
      {
        id: 'picnic', x: 320, y: 500, radius: 90, label: 'Picnic Table', kind: 'container', icon: '🧺',
        description: 'A picnic table with a basket on it.',
        text: 'Someone has left a whole picnic: sandwiches, a flask of tea, and a note saying "BACK IN TEN MINUTES".\n\nYou take one paperclip from the napkins. It is that kind of morning.',
        gives: 'paperclip',
        lines: ['You leave the sandwiches alone. You are not a monster.'],
      },
      {
        id: 'flower-clock', x: 1100, y: 450, radius: 90, label: 'Flower Clock', kind: 'prop', icon: '🌸',
        description: 'A flower bed shaped like a clock face.',
        text: 'The flower clock is always exactly twenty past ten, which Grandpa says is the best time of day.',
        setsFlag: 'saw_flower_clock',
      },
      {
        id: 'lamp-park', x: 460, y: 400, radius: 70, label: 'Park Lamp', kind: 'prop', icon: '🏮',
        description: 'A pale green lamp post with climbing ivy.',
        text: 'A small sign on the lamp post: "Please do not feed the goose. Seriously."',
      },
      {
        id: 'playground-path', x: 1200, y: 480, radius: 0, label: 'Playground', kind: 'prop', icon: '🛝',
        description: 'The playground is just past the hedge.', hiddenUntilFlag: 'never',
      },
    ],
    exits: [
      { id: 'to-street', x: 40, y: 600, to: 'street', label: 'Street', spawn: { x: 1150, y: 600 }, dir: 'left' },
      { id: 'to-library', x: 620, y: 430, to: 'library', label: 'Library', spawn: { x: 300, y: 560 }, dir: 'up' },
      { id: 'to-playground', x: 1220, y: 690, to: 'playground', label: 'Playground', spawn: { x: 200, y: 560 }, dir: 'right' },
    ],
    npcs: [
      { id: 'child-park', sheet: 'child', name: 'Pip', x: 420, y: 540, dir: 'down', wander: 80 },
    ],
    ambient: 'birds',
  },

  /* ---------------------------------------------------------------- PLAYGROUND */
  {
    id: 'playground',
    name: 'The Playground',
    kind: 'outdoor',
    bg: 'assets/environments/playground.webp',
    music: 'theme_village',
    bounds: [120, 440, 1040, 220],
    spawn: { x: 200, y: 560 },
    floorY: 440,
    mapPos: { x: 0.9, y: 0.68 },
    objects: [
      {
        id: 'slide', x: 560, y: 440, radius: 100, label: 'Slide', kind: 'prop', icon: '🛝',
        description: 'A wooden slide, still warm from the sun.',
        text: 'You climb up and slide down. It is excellent. You do it twice more for science.',
        lines: ['You could slide again. You absolutely will slide again.'],
      },
      {
        id: 'sandpit', x: 860, y: 500, radius: 100, label: 'Sandpit', kind: 'container', icon: '⏳',
        description: 'A sandpit with a bucket and a spade.',
        text: 'You dig carefully. Buried treasure: a bottle cap, a marble, and a shiny coin with a sunflower.',
        gives: 'coin',
        lines: ['You have already excavated the treasure.'],
      },
      {
        id: 'swings', x: 300, y: 460, radius: 90, label: 'Swings', kind: 'prop', icon: '🎠',
        description: 'Two swings, one of them gently moving.',
        text: 'You give the swing a push. It swings alone for a while, then stops, politely.',
      },
      {
        id: 'sandbox-toy', x: 1000, y: 520, radius: 70, label: 'Toy Spade', kind: 'prop', icon: '🪣',
        description: 'A bright red spade, abandoned mid-castle.',
        text: 'You finish the castle. It has three towers and a moat. It is the best castle in Sunny Hill.',
      },
      {
        id: 'fountain', x: 700, y: 400, radius: 80, label: 'Drinking Fountain', kind: 'prop', icon: '⛲',
        description: 'A little stone fountain with a lion’s head.',
        text: 'You drink. Cold, clean and slightly lion-flavoured.',
      },
    ],
    exits: [
      { id: 'to-park', x: 40, y: 600, to: 'park', label: 'Park', spawn: { x: 1150, y: 600 }, dir: 'left' },
    ],
    ambient: 'birds',
  },

  /* ------------------------------------------------------------------ LIBRARY */
  {
    id: 'library',
    name: 'Village Library',
    kind: 'room',
    bg: 'assets/environments/library.webp',
    music: 'theme_mystery',
    bounds: [220, 540, 840, 120],
    spawn: { x: 300, y: 560 },
    floorY: 540,
    mapPos: { x: 0.78, y: 0.3 },
    objects: [
      {
        id: 'shelves-library', x: 380, y: 380, radius: 110, label: 'Bookshelves', kind: 'container', icon: '📚',
        description: 'Floor-to-ceiling books with a rolling ladder.',
        text: 'You browse. A book called "MAGPIES: A STUDY IN CRIME" falls off the shelf, almost on purpose.',
        gives: 'book',
        lines: ['You already have the important book.'],
      },
      {
        id: 'reading-table', x: 900, y: 480, radius: 100, label: 'Reading Table', kind: 'container', icon: '🪑',
        description: 'A green lamp, an open book and a magnifying glass.',
        text: 'A magnifying glass is lying next to a note: "For the little detective who keeps borrowing my books. — G."',
        gives: 'lens',
        lines: ['The same note, and a very comfortable chair.'],
      },
      {
        id: 'globe', x: 1200, y: 440, radius: 90, label: 'Globe', kind: 'prop', icon: '🌍',
        description: 'A globe that spins with a satisfying whir.',
        text: 'You spin the globe. It lands on the sea. You spin again. The sea again. The globe has strong opinions.',
      },
      {
        id: 'diary-cabinet', x: 650, y: 480, radius: 90, label: 'Cabinet of Records', kind: 'container', icon: '🗃️',
        description: 'A little cabinet labelled "LOCAL RECORDS".',
        text: 'Inside: old newspapers. One headline reads: "MAGPIE RETURNS WATCH TO BAKER — APOLOGY PENDING".\n\nGrandpa’s old diary is tucked in the drawer.',
        gives: 'diary',
        setsFlag: 'found_diary',
        lines: ['You have read all the important newspapers.'],
      },
      {
        id: 'armchair', x: 180, y: 500, radius: 80, label: 'Armchair', kind: 'prop', icon: '💺',
        description: 'A deep armchair that smells of old paper.',
        text: 'You sink into it for a minute. It is very hard to get out of. You manage, eventually.',
      },
    ],
    exits: [
      { id: 'to-park', x: 620, y: 690, to: 'park', label: 'Park', spawn: { x: 620, y: 500 }, dir: 'down' },
    ],
    ambient: 'indoor',
  },

  /* ----------------------------------------------------------------- WORKSHOP */
  {
    id: 'workshop',
    name: 'The Clockmaker’s Workshop',
    kind: 'room',
    bg: 'assets/environments/workshop.webp',
    music: 'theme_mystery',
    bounds: [180, 540, 920, 120],
    spawn: { x: 300, y: 560 },
    floorY: 540,
    mapPos: { x: 0.66, y: 0.22 },
    objects: [
      {
        id: 'clock-bench', x: 700, y: 470, radius: 110, label: 'Clock Bench', kind: 'prop', icon: '⏰',
        description: 'A bench covered in gears and tiny brass screws.',
        text: 'The clockmaker’s bench. Half a hundred clocks tick out of time with each other, which is oddly comforting.',
        lines: ['Everything ticks. Nothing explodes. A good day.'],
      },
      {
        id: 'clock-puzzle', x: 950, y: 330, radius: 100, label: 'Grandfather Clock', kind: 'puzzle', icon: '🕰️',
        description: 'A beautiful grandfather clock with a missing gear.',
        puzzle: 'clock',
        needsFlag: 'clock_fixed',
        text: 'The grandfather clock has a brass gear lying beside it and three empty sockets. It wants to tick properly again.',
        lines: ['The clock ticks happily now. It is exactly the right time for adventures.'],
      },
      {
        id: 'clockmaker', x: 480, y: 460, radius: 100, label: 'Clockmaker', kind: 'npc', icon: '🧑‍🔧',
        description: 'An old clockmaker with a loupe in one eye.',
        dialogue: 'gramps',
        lines: ['Grandpa is buried in cogs again. You decide to let him work.'],
      },
      {
        id: 'blueprints', x: 300, y: 330, radius: 85, label: 'Blueprints', kind: 'prop', icon: '📐',
        description: 'Plans for a machine that is mostly springs.',
        text: 'A blueprint labelled "MAGPIE-PROOF BIRD FEEDER, Mk IV". Grandpa has been at war with the magpies for years.',
        setsFlag: 'saw_blueprint',
      },
      {
        id: 'tool-rack', x: 1200, y: 380, radius: 90, label: 'Tool Rack', kind: 'container', icon: '🔧',
        description: 'Tiny tools, neatly hung.',
        text: 'You borrow a screwdriver. It is the smallest screwdriver you have ever seen, and probably the most important.',
        gives: 'screwdriver',
        lines: ['You already have the world’s smallest screwdriver.'],
      },
    ],
    exits: [
      { id: 'to-street', x: 620, y: 690, to: 'street', label: 'Street', spawn: { x: 1060, y: 500 }, dir: 'down' },
    ],
    ambient: 'workshop',
  },
];

export const locationById = (id: string): LocationDef | undefined =>
  LOCATIONS.find((l) => l.id === id);
