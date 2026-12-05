import Phaser from 'phaser';
import { bus, EV } from '../EventBus';
import { LOCATIONS, locationById } from '../data/locations';
import type { LocationDef, ObjectDef, ExitDef } from '../data/types';
import { state } from '../../systems/GameState';
import { interactions } from '../../systems/Interactions';
import { getUI } from '../../ui/UI';
import { GAME_WIDTH, GAME_HEIGHT } from '../GameConfig';

interface Hotspot {
  obj: ObjectDef | ExitDef;
  kind: 'object' | 'exit';
  ring: Phaser.GameObjects.Arc;
  marker: Phaser.GameObjects.Container;
}

interface Walker {
  sprite: Phaser.GameObjects.Sprite;
  name: string;
  home: { x: number; y: number };
  wander: number;
  target: { x: number; y: number } | null;
  nextWander: number;
  id: string;
  onClick: () => void;
}

const BG_W = 1280;
const BG_H = 720;
const PLAYER_SCALE = 0.62;

export class WorldScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private dim!: Phaser.GameObjects.Rectangle;
  private player!: Phaser.GameObjects.Sprite;
  private playerShadow!: Phaser.GameObjects.Ellipse;
  private hotspots: Hotspot[] = [];
  private npcs: Walker[] = [];
  private loc!: LocationDef;
  private target: Phaser.Math.Vector2 | null = null;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private joystick = { x: 0, y: 0 };
  private moveSpeed = 210;
  private walkTime = 0;
  private lastInteract = 0;
  private hintText!: Phaser.GameObjects.Text;
  private hintBg!: Phaser.GameObjects.Rectangle;
  private transitionTween?: Phaser.Tweens.Tween;
  private leaving = false;
  private ready = false;
  private pendingLocation: string | null = null;

  constructor() { super('World'); }

  create(): void {
    this.cameras.main.setBackgroundColor('#16221f');
    this.bg = this.add.image(BG_W / 2, BG_H / 2, 'bg-keyart').setDisplaySize(BG_W, BG_H).setDepth(0);
    this.dim = this.add.rectangle(BG_W / 2, BG_H / 2, BG_W, BG_H, 0x101c1a, 0).setDepth(50);

    // player
    this.playerShadow = this.add.ellipse(640, 600, 54, 16, 0x1b1410, 0.32).setDepth(8);
    this.player = this.add.sprite(640, 600, 'sheet-hero', 6).setOrigin(0.5, 1).setDepth(10).setScale(PLAYER_SCALE);
    this.player.play('hero-idle-down');

    // hover hint
    this.hintBg = this.add.rectangle(640, 660, 340, 34, 0x1b2b29, 0.82).setOrigin(0.5).setDepth(60).setVisible(false);
    this.hintText = this.add.text(640, 660, '', {
      fontFamily: 'Baloo 2, Trebuchet MS, sans-serif',
      fontSize: '16px',
      color: '#f6e7c9',
    }).setOrigin(0.5).setDepth(61).setVisible(false);

    this.setupInput();

    bus.on(EV.LOCATION, (id: string) => {
      if (!this.scene.isActive()) return;
      if (this.ready) this.loadLocation(id, true);
      else this.pendingLocation = id;
    });
    window.addEventListener('lwa:launch', () => {
      const target = this.pendingLocation ?? state.location;
      this.pendingLocation = null;
      this.ready = true;
      this.loadLocation(target, false, state.data.player);
      if (this.scene.isSleeping()) this.scene.wake();
      this.scene.resume();
    });
    bus.on(EV.GAME_WON, () => this.cheer());

    // the initial location is loaded when the title screen launches the game,
    // so the painted world is never shown behind the menu. If the player
    // already pressed NEW GAME while Phaser was booting, catch up right away.
    this.pendingLocation = state.location;
    if ((window as any).__LWA_LAUNCHED__) {
      this.ready = true;
      this.loadLocation(state.location, false, state.data.player);
    }
    this.events.on('wake', () => { this.leaving = false; this.dim.setAlpha(0); });
    this.scene.bringToTop();
  }

  /* --------------------------------------------------------------- input - */
  private setupInput(): void {
    const kb = this.input.keyboard!;
    this.keys = kb.addKeys('W,A,S,D,E,UP,DOWN,LEFT,RIGHT,SPACE,I,J,M,SHIFT') as Record<string, Phaser.Input.Keyboard.Key>;

    kb.on('keydown-E', () => this.interactNearest());
    kb.on('keydown-SPACE', () => this.interactNearest());
    kb.on('keydown', (e: KeyboardEvent) => {
      const ui = getUI();
      if (!ui) return;
      if (ui.handleKey(e.key)) { e.preventDefault(); }
    });

    this.input.on('pointerdown', (p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      const ui = getUI();
      if (ui?.panelOpen) return;
      if (this.leaving) return;
      // a hotspot handled its own click?
      if (over && over.length) {
        const hit = over.find((o) => (o as any).getData?.('hotspot'));
        if (hit) return;
      }
      this.walkTo(p.worldX, p.worldY, false);
    });

    bus.on('controls:joystick', (v: { x: number; y: number }) => { this.joystick = v; });
    bus.on('controls:action', () => this.interactNearest());
    bus.on('controls:stop', () => { this.target = null; });
  }

  /* ------------------------------------------------------------ location - */
  loadLocation(id: string, animated = true, spawn?: { x: number; y: number }): void {
    const loc = locationById(id);
    if (!loc) return;
    this.loc = loc;
    this.leaving = false;

    const apply = () => {
      this.hotspots.forEach((h) => { h.ring.destroy(); h.marker.destroy(); });
      this.hotspots = [];
      this.npcs.forEach((n) => n.sprite.destroy());
      this.npcs = [];

      if (this.textures.exists(`bg-${loc.id}`)) this.bg.setTexture(`bg-${loc.id}`);
      this.bg.setDisplaySize(BG_W, BG_H);
      this.applyRoomFocus(loc);

      const pos = spawn ?? loc.spawn;
      this.setPlayer(pos.x, pos.y);
      this.buildHotspots(loc);
      this.buildNpcs(loc);
      this.dim.setAlpha(0);

      bus.emit(EV.MUSIC, loc.music);
      const ui = getUI();
      ui?.setLocation(loc.id);
      ui?.setHint(
        loc.kind === 'room'
          ? 'Click the floor to walk · click objects to look closer'
          : 'Click to walk · look for anything that sparkles',
      );
      this.showLocationToast(loc);
    };

    if (animated && !state.data.settings.reducedMotion) {
      this.transitionTween?.stop();
      this.transitionTween = this.tweens.add({
        targets: this.dim, alpha: 1, duration: 220, yoyo: true, hold: 60,
        onYoyo: apply,
      });
    } else {
      apply();
    }
  }

  /**
   * Painted rooms are wider than the 1280x720 stage: zoom gently into the
   * interactive part so furniture stays big and readable on a phone.
   */
  private applyRoomFocus(loc: LocationDef): void {
    if (loc.kind !== 'room') { this.bg.setCrop(); return; }
    const f = (loc as any).focus ?? { x: 0.5, y: 0.5, zoom: 1.18 };
    const zoom = f.zoom ?? 1.18;
    const w = BG_W / zoom;
    const h = BG_H / zoom;
    const x = Phaser.Math.Clamp(f.x * BG_W - w / 2, 0, BG_W - w);
    const y = Phaser.Math.Clamp(f.y * BG_H - h / 2, 0, BG_H - h);
    this.bg.setCrop(x, y, w, h);
    this.bg.setDisplaySize(BG_W, BG_H);
  }

  private showLocationToast(loc: LocationDef): void {
    if (loc.kind === 'outdoor') {
      const label = this.add.text(GAME_WIDTH / 2, 96, loc.name, {
        fontFamily: 'Caveat, cursive', fontSize: '40px', color: '#fdf6e6',
        stroke: '#2b201a', strokeThickness: 6,
      }).setOrigin(0.5).setDepth(70).setAlpha(0);
      this.tweens.add({
        targets: label, alpha: 1, y: 88, duration: 420, hold: 1500, yoyo: true,
        onComplete: () => label.destroy(),
      });
    }
  }

  /* ----------------------------------------------------------- hotspots - */
  private buildHotspots(loc: LocationDef): void {
    loc.objects.forEach((obj) => {
      if (obj.hiddenUntilFlag && !state.has(obj.hiddenUntilFlag)) return;
      if (obj.once && state.seen(obj.id) && obj.gives && state.hasItem(obj.gives as any)) {
        // already looted: still clickable, but the ring is calmer
      }
      const ring = this.add.circle(obj.x, Math.min(obj.y, BG_H - 14), 16, 0x2b201a, 0.28)
        .setStrokeStyle(3, 0xffe6a8, 0.9).setDepth(20);
      const dot = this.add.circle(obj.x, Math.min(obj.y, BG_H - 14), 5.5, 0xfff3cf, 1).setDepth(21);
      const glyph = this.add.text(obj.x, Math.min(obj.y, BG_H - 14) + 0.5, '👁', {
        fontFamily: 'system-ui, sans-serif', fontSize: '15px',
      }).setOrigin(0.5).setDepth(22);
      const marker = this.add.container(0, 0, [ring, dot, glyph]).setDepth(20);
      const zone = this.add.zone(obj.x, Math.min(obj.y, BG_H - 14), Math.max(48, (obj.radius ?? 44) * 1.4), Math.max(48, (obj.radius ?? 44) * 1.1))
        .setInteractive({ useHandCursor: true }).setDepth(22);
      zone.setData('hotspot', true);
      zone.on('pointerover', () => {
        ring.setFillStyle(0xffe6a8, 0.45);
        ring.setScale(1.18);
        this.showHint(obj.label);
        this.tweens.add({ targets: marker, scale: 1.15, duration: 120 });
      });
      zone.on('pointerout', () => {
        ring.setFillStyle(0x2b201a, 0.28);
        ring.setScale(1);
        this.hideHint();
        this.tweens.add({ targets: marker, scale: 1, duration: 120 });
      });
      zone.on('pointerdown', (_p: any, _x: any, _y: any, event: Phaser.Types.Input.EventData) => {
        event?.stopPropagation?.();
        this.approachAndUse(obj);
      });
      this.hotspots.push({ obj, kind: 'object', ring, marker });
    });

    loc.exits.forEach((exit) => {
      if (exit.hiddenUntilFlag && !state.has(exit.hiddenUntilFlag)) return;
      const locked = exit.requiresFlag ? !state.has(exit.requiresFlag) : false;
      const ring = this.add.circle(exit.x, exit.y, 22, 0x274d4c, locked ? 0.16 : 0.34)
        .setStrokeStyle(2.5, locked ? 0x9a8f80 : 0xffe6a8, 0.9).setDepth(19);
      const arrow = this.add.text(exit.x, exit.y, this.exitArrow(exit.dir), {
        fontFamily: 'Baloo 2, sans-serif', fontSize: '20px', color: locked ? '#c9bdae' : '#fff3cf',
        stroke: '#1b1410', strokeThickness: 3,
      }).setOrigin(0.5).setDepth(21);
      const label = this.add.text(exit.x, exit.y + 30, exit.label, {
        fontFamily: 'Baloo 2, sans-serif', fontSize: '13px', color: locked ? '#d9cbb8' : '#fdf6e6',
        stroke: '#1b1410', strokeThickness: 3,
      }).setOrigin(0.5).setDepth(21).setAlpha(0);
      const marker = this.add.container(0, 0, [ring, arrow, label]).setDepth(19);
      const zone = this.add.zone(exit.x, exit.y, 112, 96).setInteractive({ useHandCursor: true }).setDepth(22);
      zone.setData('hotspot', true);
      zone.on('pointerover', () => {
        label.setAlpha(1);
        arrow.setAlpha(0.85);
        this.showHint(locked ? `${exit.label} — locked` : `Go to ${exit.label}`);
      });
      zone.on('pointerout', () => { label.setAlpha(0); arrow.setAlpha(1); this.hideHint(); });
      zone.on('pointerdown', (_p: any, _x: any, _y: any, event: Phaser.Types.Input.EventData) => {
        event?.stopPropagation?.();
        this.walkTo(exit.x, Math.min(exit.y + 40, BG_H - 20), true, () => {
          interactions.exitTo(exit, this.loc);
        });
      });
      this.hotspots.push({ obj: exit, kind: 'exit', ring, marker });
      // keep a gentle idle pulse on exits
      if (!state.data.settings.reducedMotion) {
        this.tweens.add({ targets: ring, scale: 1.12, alpha: 0.75, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
    });

    // exit markers need their arrow animate too
    this.hotspots.forEach((h) => {
      if (h.kind === 'exit' && !state.data.settings.reducedMotion) {
        this.tweens.add({ targets: h.marker, y: -4, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
    });
  }

  private exitArrow(dir?: string): string {
    switch (dir) {
      case 'up': return '▲';
      case 'down': return '▼';
      case 'left': return '◀';
      case 'right': return '▶';
      default: return '★';
    }
  }

  private showHint(text: string): void {
    this.hintText.setText(text).setVisible(true);
    this.hintBg.setVisible(true).setSize(Math.min(560, this.hintText.width + 40), 34);
    this.hintText.setPosition(GAME_WIDTH / 2, 662);
    this.hintBg.setPosition(GAME_WIDTH / 2, 662);
  }

  private hideHint(): void {
    this.hintText.setVisible(false);
    this.hintBg.setVisible(false);
  }

  /* ---------------------------------------------------------------- npcs - */
  private buildNpcs(loc: LocationDef): void {
    (loc.npcs ?? []).forEach((n) => {
      const sheet = this.textures.exists(`sheet-${n.sheet}`) ? n.sheet : 'granny';
      const sprite = this.add.sprite(n.x, n.y, `sheet-${sheet}`, 6)
        .setOrigin(0.5, 1).setDepth(9).setScale(PLAYER_SCALE);
      sprite.play(`${sheet}-idle-${n.dir ?? 'down'}`);
      sprite.setInteractive({ useHandCursor: true });
      const talk = () => {
        const ui = getUI();
        const dialogueId = n.id;
        const def = [dialogueId, n.sheet].find((d) => d);
        bus.emit(EV.NPC_INTERACT, n.id);
        // conversation ids match the dialogue ids
        const known = ['oskar', 'klara', 'gardener', 'child', 'gramps'];
        const id = known.includes(dialogueId) ? dialogueId : (known.includes(n.sheet) ? n.sheet : 'oskar');
        interactions.request({ type: 'dialogue', id, npcLabel: n.name, sheet: id });
        ui?.setHint(`Talking to ${n.name}`);
      };
      sprite.on('pointerover', () => { this.showHint(`Talk to ${n.name}`); sprite.setTint(0xfff0c8); });
      sprite.on('pointerout', () => { this.hideHint(); sprite.clearTint(); });
      sprite.on('pointerdown', (_p: any, _x: any, _y: any, event: Phaser.Types.Input.EventData) => {
        event?.stopPropagation?.();
        this.walkTo(sprite.x, Math.min(sprite.y + 54, BG_H - 24), true, talk);
      });
      this.npcs.push({
        sprite, name: n.name, home: { x: n.x, y: n.y }, wander: n.wander ?? 0,
        target: null, nextWander: this.time.now + Phaser.Math.Between(2500, 7000), id: n.id, onClick: talk,
      });
    });
  }

  /* -------------------------------------------------------------- player - */
  private setPlayer(x: number, y: number): void {
    this.player.setPosition(x, y);
    this.playerShadow.setPosition(x, y);
    this.target = null;
    const dir = state.data.player.dir ?? 'down';
    this.player.play(`hero-idle-${dir}`, true);
    this.player.setDepth(10);
    state.setPlayerPos(x, y, dir);
  }

  private walkTo(x: number, y: number, precise: boolean, onArrive?: () => void): void {
    const [bx, by, bw, bh] = this.loc.bounds;
    const tx = Phaser.Math.Clamp(x, bx + 10, bx + bw - 10);
    const ty = Phaser.Math.Clamp(y, by + 10, by + bh - 6);
    this.target = new Phaser.Math.Vector2(tx, ty);
    (this.target as any).onArrive = onArrive;
    if (!precise && onArrive) (this.target as any).onArrive = onArrive;
  }

  private approachAndUse(obj: ObjectDef): void {
    const ui = getUI();
    if (ui?.panelOpen) return;
    const near = obj.radius ? Math.min(obj.radius, 120) : 80;
    const [bx, by, bw, bh] = this.loc.bounds;
    const tx = Phaser.Math.Clamp(obj.x, bx + 10, bx + bw - 10);
    const ty = Phaser.Math.Clamp(Math.min(obj.y + 60, by + bh - 8), by + 10, by + bh - 8);
    this.walkTo(tx, ty, true, () => {
      this.showHint('');
      interactions.inspect(obj, this.loc);
      this.refreshHotspots();
    });
    void near;
  }

  private refreshHotspots(): void {
    // a few objects change look after being used: refresh rings quietly
    this.hotspots.forEach((h) => {
      if (h.kind !== 'object') return;
      const obj = h.obj as ObjectDef;
      if (obj.once && state.seen(obj.id)) h.ring.setAlpha(0.35);
    });
  }

  private interactNearest(): void {
    const ui = getUI();
    if (ui?.panelOpen) return;
    const now = this.time.now;
    if (now - this.lastInteract < 300) return;
    this.lastInteract = now;
    const px = this.player.x;
    const py = this.player.y;
    let best: { dist: number; action: () => void } | null = null;
    this.hotspots.forEach((h) => {
      const o: any = h.obj;
      const d = Phaser.Math.Distance.Between(px, py, o.x, o.y);
      if (!best || d < best.dist) {
        best = {
          dist: d,
          action: () => {
            if (h.kind === 'exit') this.walkTo(o.x, Math.min(o.y + 40, BG_H - 20), true, () => interactions.exitTo(h.obj as ExitDef, this.loc));
            else if (o.kind === 'npc') {
              const n = this.npcs.find((x) => x.name === o.label || x.id === o.id);
              n ? n.onClick() : interactions.inspect(o, this.loc);
            } else interactions.inspect(o, this.loc);
          },
        };
      }
    });
    this.npcs.forEach((n) => {
      const d = Phaser.Math.Distance.Between(px, py, n.sprite.x, n.sprite.y);
      if (!best || d < (best as any).dist) best = { dist: d, action: () => n.onClick() };
    });
    if (best && (best as any).dist < 420) (best as any).action();
    else {
      const cur = state.currentObjective();
      ui?.setHint(cur ? `Hint: ${cur.text}` : 'Look around — anything with a ring can be examined.');
      bus.emit(EV.SFX, 'click');
    }
  }

  private cheer(): void {
    this.player.play('hero-cheer', true);
    this.time.delayedCall(1800, () => this.player.play('hero-idle-down', true));
  }

  /* --------------------------------------------------------------- frame - */
  override update(time: number, delta: number): void {
    if (!this.loc || !this.ready) return;
    const dt = delta / 1000;
    const ui = getUI();
    const blocked = !!ui?.panelOpen;

    // keyboard movement
    let ix = 0;
    let iy = 0;
    if (!blocked) {
      if (this.keys.A?.isDown || this.keys.LEFT?.isDown) ix -= 1;
      if (this.keys.D?.isDown || this.keys.RIGHT?.isDown) ix += 1;
      if (this.keys.W?.isDown || this.keys.UP?.isDown) iy -= 1;
      if (this.keys.S?.isDown || this.keys.DOWN?.isDown) iy += 1;
      if (this.joystick.x || this.joystick.y) { ix += this.joystick.x; iy += this.joystick.y; }
    }

    if (ix || iy) {
      this.target = null;
      const len = Math.hypot(ix, iy) || 1;
      const nx = (ix / len) * this.moveSpeed * dt;
      const ny = (iy / len) * this.moveSpeed * 0.86 * dt;
      this.movePlayer(this.player.x + nx, this.player.y + ny, ix, iy, time);
    } else if (this.target && !blocked) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.target.x, this.target.y);
      if (d < 8) {
        const cb = (this.target as any).onArrive as (() => void) | undefined;
        this.target = null;
        this.player.play(`hero-idle-${this.faceDir()}`, true);
        cb?.();
      } else {
        const ang = Phaser.Math.Angle.Between(this.player.x, this.player.y, this.target.x, this.target.y);
        const speed = this.moveSpeed * dt;
        const step = Math.min(speed, d);
        this.movePlayer(
          this.player.x + Math.cos(ang) * step,
          this.player.y + Math.sin(ang) * step * 0.9,
          Math.cos(ang), Math.sin(ang) * 2, time,
        );
      }
    } else {
      this.player.play(`hero-idle-${this.faceDir()}`, true);
    }

    this.player.setDepth(10 + this.player.y / 10000);
    this.playerShadow.setPosition(this.player.x, this.player.y - 2);
    this.playerShadow.setDepth(this.player.depth - 0.5);

    // wandering npcs
    this.npcs.forEach((n) => {
      if (!n.wander || blocked) return;
      if (!n.target && time > n.nextWander) {
        const tx = n.home.x + Phaser.Math.Between(-n.wander, n.wander);
        const ty = n.home.y + Phaser.Math.Between(-18, 18);
        const [bx, by, bw, bh] = this.loc.bounds;
        n.target = { x: Phaser.Math.Clamp(tx, bx + 30, bx + bw - 30), y: Phaser.Math.Clamp(ty, by + 10, by + bh - 10) };
      }
      if (n.target) {
        const d = Phaser.Math.Distance.Between(n.sprite.x, n.sprite.y, n.target.x, n.target.y);
        if (d < 6) {
          n.target = null;
          n.nextWander = time + Phaser.Math.Between(4000, 9000);
          n.sprite.play(`${this.npcSheet(n)}-idle-${this.npcDir(n)}`, true);
        } else {
          const ang = Phaser.Math.Angle.Between(n.sprite.x, n.sprite.y, n.target.x, n.target.y);
          const s = 62 * dt;
          n.sprite.x += Math.cos(ang) * s;
          n.sprite.y += Math.sin(ang) * s * 0.8;
          n.sprite.play(`${this.npcSheet(n)}-walk-${this.dirFromDelta(Math.cos(ang), Math.sin(ang))}`, true);
          n.sprite.setDepth(9 + n.sprite.y / 10000);
        }
      }
    });
  }

  private npcSheet(n: Walker): string {
    return this.textures.exists(`sheet-${n.id}`) ? n.id : 'granny';
  }

  private npcDir(n: Walker): string {
    const d = n.sprite.anims.currentAnim?.key.split('-').pop();
    return d && ['down', 'up', 'left', 'right'].includes(d) ? d : 'down';
  }

  private dirFromDelta(dx: number, dy: number): string {
    if (Math.abs(dx) > Math.abs(dy) * 1.2) return dx > 0 ? 'right' : 'left';
    return dy > 0 ? 'down' : 'up';
  }

  private faceDir(): string {
    const key = this.player.anims.currentAnim?.key ?? 'hero-idle-down';
    const d = key.split('-').pop();
    return d && ['down', 'up', 'left', 'right'].includes(d) ? d : 'down';
  }

  private movePlayer(x: number, y: number, dx: number, dy: number, time: number): void {
    const [bx, by, bw, bh] = this.loc.bounds;
    const cx = Phaser.Math.Clamp(x, bx + 18, bx + bw - 18);
    const cy = Phaser.Math.Clamp(y, by + 14, by + bh - 4);
    const moving = Math.abs(this.player.x - cx) > 0.1 || Math.abs(this.player.y - cy) > 0.1;
    this.player.x = cx;
    this.player.y = cy;
    if (moving) {
      const dir = this.dirFromDelta(dx, dy);
      this.player.play(`hero-walk-${dir}`, true);
      this.walkTime += 1;
      if (this.walkTime % 16 === 0) bus.emit(EV.SFX, 'step');
      if (this.walkTime % 4 === 0) state.setPlayerPos(this.player.x, this.player.y, dir as any);
    }
    void time;
  }
}
