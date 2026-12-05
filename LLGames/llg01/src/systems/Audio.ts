import { Howl, Howler } from 'howler';
import { bus, EV } from '../game/EventBus';
import { GameState } from './GameState';

const BASE = 'assets/audio/';

type TrackName = 'theme_home' | 'theme_village' | 'theme_mystery';

const sfxFiles = [
  'click', 'hover', 'pickup', 'door', 'locked', 'unlock', 'correct', 'wrong',
  'achievement', 'step', 'drawer', 'page', 'pop', 'win', 'rustle',
] as const;

type SfxName = typeof sfxFiles[number];

class AudioSystem {
  private sfxMap = new Map<string, Howl>();
  private musicMap = new Map<TrackName, Howl>();
  private current: TrackName | null = null;
  private settings = GameState.loadSettings();
  private unlocked = false;
  private lastStep = 0;
  private initialized = false;

  init(): void {
    if (this.initialized) return;
    this.initialized = true;
    sfxFiles.forEach((name) => {
      this.sfxMap.set(name, new Howl({ src: [`${BASE}${name}.wav`], preload: false, volume: this.settings.sfxVolume }));
    });
    (['theme_home', 'theme_village', 'theme_mystery'] as TrackName[]).forEach((name) => {
      this.musicMap.set(name, new Howl({
        src: [`${BASE}${name}.wav`],
        loop: true,
        preload: false,
        volume: this.settings.musicVolume * 0.55,
      }));
    });
    bus.on(EV.SFX, (name: string) => this.play(name));
    bus.on(EV.MUSIC, (name: TrackName) => this.music(name));
    bus.on('settings:changed', (s: typeof this.settings) => {
      this.settings = s;
      Howler.volume(1);
      this.musicMap.forEach((h) => h.volume(s.musicVolume * 0.55));
      this.sfxMap.forEach((h) => h.volume(s.sfxVolume));
      if (!s.music && this.current) this.musicMap.get(this.current)?.pause();
      if (s.music && this.current) this.musicMap.get(this.current)?.play();
    });

    // browsers require a gesture before audio can start
    const unlock = () => {
      if (this.unlocked) return;
      this.unlocked = true;
      Howler.ctx?.resume?.();
      if (this.settings.music && this.current) this.startMusic(this.current);
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
    };
    window.addEventListener('pointerdown', unlock, { once: false });
    window.addEventListener('keydown', unlock, { once: false });
    window.addEventListener('touchstart', unlock, { once: false });

    this.settings = GameState.loadSettings();
  }

  play(name: string): void {
    if (!this.settings.sfx) return;
    if (name === 'step') {
      const now = performance.now();
      if (now - this.lastStep < 260) return;
      this.lastStep = now;
    }
    const howl = this.sfxMap.get(name);
    if (!howl) return;
    try { howl.volume(this.settings.sfxVolume); howl.play(); } catch { /* ignore */ }
  }

  music(name: TrackName): void {
    if (this.current === name) return;
    const prev = this.current ? this.musicMap.get(this.current) : null;
    if (prev) {
      try { prev.fade(prev.volume() as number, 0, 500); setTimeout(() => prev.stop(), 520); } catch { /* ignore */ }
    }
    this.current = name;
    if (this.settings.music) this.startMusic(name);
  }

  private startMusic(name: TrackName): void {
    const h = this.musicMap.get(name);
    if (!h) return;
    try {
      if (!h.playing()) {
        h.volume(0);
        h.play();
        h.fade(0, this.settings.musicVolume * 0.55, 1200);
      }
    } catch { /* ignore */ }
  }

  stopAll(): void {
    this.musicMap.forEach((h) => h.stop());
    this.current = null;
  }
}

export const sfx = new AudioSystem();
