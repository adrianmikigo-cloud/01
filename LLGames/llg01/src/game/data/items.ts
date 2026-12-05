/** Every collectable / usable item in Episode 01. */
export type ItemId =
  | 'note' | 'photo' | 'coin' | 'map' | 'book' | 'tin' | 'magnet' | 'flashlight' | 'battery'
  | 'button' | 'screwdriver' | 'crowbar' | 'bread' | 'acorn' | 'diary' | 'gear' | 'paperclip'
  | 'cheese' | 'apple' | 'candle' | 'stamp' | 'leaf' | 'mail' | 'lens' | 'feather' | 'glue'
  | 'ribbon' | 'key' | 'tin_key';

export interface ItemDef {
  id: ItemId;
  name: string;
  icon: string;
  description: string;
  /** shown in the inspect panel as a longer note */
  lore?: string;
  usable?: boolean;
  consumable?: boolean;
  /** combinations: [otherItem, resultItem, message] */
  combine?: Array<{ with: ItemId; result: ItemId; message: string }>;
  /** flavour text when used on nothing in particular */
  useLine?: string;
}

const icon = (id: string) => `assets/items/${id}.png`;

export const ITEMS: Record<ItemId, ItemDef> = {
  note: {
    id: 'note', name: 'Crumpled Note', icon: icon('note'),
    description: 'A note in Grandpa’s handwriting. Smells faintly of biscuits.',
    lore: 'A note in Grandpa’s spidery handwriting. Smells faintly of biscuits.',
  },
  photo: {
    id: 'photo', name: 'Family Photo', icon: icon('photo'),
    description: 'Grandpa, Grandma and a very small Mia in front of the cottage.',
    lore: 'Grandpa, Grandma and a very small Mia in front of the cottage. Everyone is laughing at something off-camera.',
  },
  coin: {
    id: 'coin', name: 'Old Coin', icon: icon('coin'),
    description: 'A shiny coin with a sunflower on it. Klara the baker loves these.',
    lore: 'A shiny coin with a sunflower stamped on it. Klara the baker collects them.',
    usable: true,
  },
  map: {
    id: 'map', name: 'Village Map', icon: icon('map'),
    description: 'A hand-drawn map of Sunny Hill. Press M to open it any time.',
    lore: 'A hand-drawn map of Sunny Hill. Someone has drawn a little magpie in the corner.',
    usable: true,
  },
  book: {
    id: 'book', name: 'Book of Birds', icon: icon('book'),
    description: 'A guide to the birds of Sunny Hill. Magpies love shiny things.',
    lore: 'A guide to the birds of Sunny Hill. The magpie page is dog-eared: “Attracted to anything that sparkles. Nests high. Terribly forgetful.”',
    usable: true,
  },
  tin: {
    id: 'tin', name: 'Biscuit Tin', icon: icon('tin'),
    description: 'A biscuit tin with a tiny lock. Something rattles inside.',
    lore: 'A biscuit tin with a tiny lock. Something metal rattles inside when you shake it.',
    usable: true,
  },
  magnet: {
    id: 'magnet', name: 'Fridge Magnet', icon: icon('magnet'),
    description: 'A strong horseshoe magnet. Useless for keys. Great for… other things.',
    usable: true,
    useLine: 'The magnet snaps onto the fridge with a satisfying clack.',
    combine: [{ with: 'paperclip', result: 'screwdriver', message: 'You clip the paperclip to the magnet and bend a hook. Fridge-key fishing rig, ready!' }],
  },
  flashlight: {
    id: 'flashlight', name: 'Old Flashlight', icon: icon('flashlight'),
    description: 'Grandpa’s torch. The batteries are completely dead.',
    usable: true,
    useLine: 'Click… click… nothing. It needs a battery.',
    combine: [{ with: 'battery', result: 'flashlight', message: 'You slide the battery in. The flashlight hums to life!' }],
  },
  battery: {
    id: 'battery', name: 'Battery', icon: icon('battery'),
    description: 'A fat little battery. Still holds a charge.',
    usable: true,
  },
  button: {
    id: 'button', name: 'Brass Button', icon: icon('button'),
    description: 'A brass button with a sunflower. It looks like it belongs on something.',
    usable: true,
  },
  screwdriver: {
    id: 'screwdriver', name: 'Magnet & Clip Tool', icon: icon('screwdriver'),
    description: 'A magnet tied to a bent paperclip. Perfect for fishing tiny things out of cracks.',
    usable: true,
    lore: 'A magnet tied to a bent paperclip — a proper little detective’s tool.',
  },
  crowbar: {
    id: 'crowbar', name: 'Crowbar', icon: icon('crowbar'),
    description: 'Heavy, a bit rusty, very persuasive.',
    usable: true,
  },
  bread: {
    id: 'bread', name: 'Fresh Loaf', icon: icon('bread'),
    description: 'Still warm. Klara says it is for the ducks.',
    usable: true,
    useLine: 'You nibble a corner. Delicious. Better save the rest.',
  },
  acorn: {
    id: 'acorn', name: 'Acorn', icon: icon('acorn'),
    description: 'A perfect acorn. The gardener would love this for his seed box.',
    usable: true,
  },
  diary: {
    id: 'diary', name: 'Old Diary', icon: icon('diary'),
    description: 'Grandpa’s diary. Most pages are about weather and soup.',
    lore: 'Grandpa’s diary. Most pages are about weather and soup. The last page is about a magpie.',
  },
  gear: {
    id: 'gear', name: 'Brass Gear', icon: icon('gear'),
    description: 'A heavy brass gear. It is too big for a watch.',
    usable: true,
  },
  paperclip: {
    id: 'paperclip', name: 'Paperclip', icon: icon('paperclip'),
    description: 'A bendy paperclip. Surprisingly useful.',
    usable: true,
  },
  cheese: {
    id: 'cheese', name: 'Cheese End', icon: icon('cheese'),
    description: 'A rind of cheese. The mouse in the garage would do anything for this.',
    usable: true,
  },
  apple: {
    id: 'apple', name: 'Red Apple', icon: icon('apple'),
    description: 'Crisp and sweet. From the garden tree.',
    usable: true,
  },
  candle: {
    id: 'candle', name: 'Candle', icon: icon('candle'),
    description: 'A stubby candle. It would light the dark corner of the garage.',
    usable: true,
  },
  stamp: {
    id: 'stamp', name: 'Old Stamp', icon: icon('stamp'),
    description: 'A stamp with a duck on it. Grandma has a whole collection.',
    usable: true,
  },
  leaf: {
    id: 'leaf', name: 'Shiny Leaf', icon: icon('leaf'),
    description: 'A glossy green leaf that catches the light.',
    usable: true,
  },
  mail: {
    id: 'mail', name: 'Letter', icon: icon('mail'),
    description: 'A letter addressed to Grandma. It has a stamp on it already.',
    usable: true,
  },
  lens: {
    id: 'lens', name: 'Magnifying Glass', icon: icon('lens'),
    description: 'For looking closely at small things — like tiny scratched numbers.',
    usable: true,
    lore: 'For looking closely at small things — like tiny scratched numbers on a drawer.',
  },
  feather: {
    id: 'feather', name: 'Magpie Feather', icon: icon('feather'),
    description: 'Black and white and shiny. Definitely a magpie feather.',
    usable: true,
  },
  glue: {
    id: 'glue', name: 'Pot of Glue', icon: icon('glue'),
    description: 'Sticky stuff. Grandpa uses it to mend the workshop signs.',
    usable: true,
  },
  ribbon: {
    id: 'ribbon', name: 'Red Ribbon', icon: icon('ribbon'),
    description: 'A bright red ribbon from Grandmother’s sewing box.',
    usable: true,
  },
  key: {
    id: 'key', name: 'House Key', icon: icon('key'),
    description: 'The missing key! Brass, warm from the sun, and engraved with a tiny house.',
    usable: true,
    lore: 'The missing key! Brass, warm from the sun, engraved with a tiny house. It smells of bread.',
  },
  tin_key: {
    id: 'tin_key', name: 'Tiny Tin Key', icon: icon('tin_key'),
    description: 'A tiny pewter key. It fits a biscuit tin lock.',
    usable: true,
  },
};

export const itemList = (ids: ItemId[]) => ids.map((id) => ITEMS[id]).filter(Boolean);
export function itemName(id: ItemId): string { return ITEMS[id]?.name ?? id; }
