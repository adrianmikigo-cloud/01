import Phaser from 'phaser';
import { LOCATIONS } from '../data/locations';
import { ITEMS } from '../data/items';
import { bus, EV } from '../EventBus';
import { sfx } from '../../systems/Audio';

/**
 * Playable character + NPCs. `hero` is the canonical main-character asset from
 * the characters library (public/assets/characters/hero.png); the rest are NPC
 * sheets in the same 8x4 format.
 */
const PLAYER_SHEET = { key: 'hero', url: 'assets/characters/hero.png' };
const NPC_SHEETS = ['granny', 'oskar', 'klara', 'gardener', 'child'];
const SHEETS = ['hero', ...NPC_SHEETS];

/**
 * Loads every painted asset, then hands control to the title screen.
 * Progress is pushed to the DOM loader so the first paint is never blank.
 */
export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload(): void {
    const fill = document.getElementById('loader-fill');
    const sub = document.querySelector<HTMLElement>('.loader-sub');
    this.load.on('progress', (v: number) => {
      if (fill) fill.style.width = `${Math.max(4, Math.round(v * 100))}%`;
    });

    // backgrounds
    LOCATIONS.forEach((loc) => {
      if (!this.textures.exists(`bg-${loc.id}`)) this.load.image(`bg-${loc.id}`, loc.bg);
    });
    this.load.image('bg-keyart', 'assets/backgrounds/keyart-title.webp');

    // main character — original asset from the characters library
    if (!this.textures.exists(`sheet-${PLAYER_SHEET.key}`)) {
      this.load.spritesheet(`sheet-${PLAYER_SHEET.key}`, PLAYER_SHEET.url, {
        frameWidth: 128, frameHeight: 160,
      });
    }
    // NPC sprite sheets (8 frames across, 4 directions down)
    NPC_SHEETS.forEach((id) => {
      if (!this.textures.exists(`sheet-${id}`)) {
        this.load.spritesheet(`sheet-${id}`, `assets/animations/${id}_sheet.png`, {
          frameWidth: 128, frameHeight: 160,
        });
      }
    });

    // inventory icons
    Object.values(ITEMS).forEach((item) => {
      const key = `item-${item.id}`;
      if (!this.textures.exists(key)) this.load.image(key, item.icon);
    });

    this.load.image('logo', 'assets/ui/logo.png');
    if (sub) sub.textContent = 'Painting the village…';
  }

  create(): void {
    sfx.init();
    this.createAnimations();
    const loader = document.getElementById('loader');
    const fill = document.getElementById('loader-fill');
    if (fill) fill.style.width = '100%';
    window.setTimeout(() => {
      loader?.classList.add('done');
      window.setTimeout(() => loader?.classList.add('hidden'), 600);
    }, 260);
    bus.emit(EV.ASSETS_READY);
    // the title screen is driven by the DOM layer (src/ui/TitleScreen.ts)
    window.dispatchEvent(new CustomEvent('lwa:assets-ready'));
    // the world scene builds itself once, behind the DOM title screen
    this.scene.start('World');
  }

  private createAnimations(): void {
    SHEETS.forEach((sheet) => {
      const dirs = ['down', 'up', 'left', 'right'];
      dirs.forEach((dir, row) => {
        const walkKey = `${sheet}-walk-${dir}`;
        if (!this.anims.exists(walkKey)) {
          this.anims.create({
            key: walkKey,
            frames: [0, 1, 2, 3, 4, 5].map((col) => ({ key: `sheet-${sheet}`, frame: row * 8 + col })),
            frameRate: 10,
            repeat: -1,
          });
        }
        const idleKey = `${sheet}-idle-${dir}`;
        if (!this.anims.exists(idleKey)) {
          this.anims.create({
            key: idleKey,
            frames: [{ key: `sheet-${sheet}`, frame: row * 8 + 6 }],
            frameRate: 1,
            repeat: -1,
          });
        }
      });
      const cheerKey = `${sheet}-cheer`;
      if (!this.anims.exists(cheerKey)) {
        this.anims.create({
          key: cheerKey,
          frames: [{ key: `sheet-${sheet}`, frame: 7 }, { key: `sheet-${sheet}`, frame: 6 }],
          frameRate: 3,
          repeat: 3,
        });
      }
    });
  }
}
