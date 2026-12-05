import { el } from './dom';
import { GameState, state } from '../systems/GameState';
import { bus, EV } from '../game/EventBus';
import { getUI } from './UI';
import { sfx } from '../systems/Audio';

let titleVisible = false;
let gameLaunched = false;

export function isTitleVisible(): boolean { return titleVisible; }

function show(el_: HTMLElement): void {
  el_.classList.remove('hidden');
  requestAnimationFrame(() => el_.classList.remove('fade-out'));
}

export function hideTitle(): void {
  const screen = document.getElementById('title-screen')!;
  screen.classList.add('fade-out');
  titleVisible = false;
  document.getElementById('ui-layer')?.classList.remove('hidden');
  getUI()?.setVisible(true);
  window.setTimeout(() => {
    if (!titleVisible) screen.classList.add('hidden');
  }, 460);
}

export function showTitle(): void {
  const screen = document.getElementById('title-screen')!;
  const hasSave = GameState.hasSave();
  const peek = GameState.peek();
  titleVisible = true;
  gameLaunched = false;
  getUI()?.setVisible(false);
  screen.innerHTML = '';

  const art = el('div', { class: 'title-art', attrs: { style: 'background-image:url(assets/backgrounds/keyart-title.webp)' } });
  const scrim = el('div', { class: 'title-scrim' });
  const inner = el('div', { class: 'title-inner' }, [
    el('div', { class: 'title-copy' }, [
      el('img', { class: 'title-logo-img', attrs: { src: 'assets/ui/logo.png', alt: 'Little World Adventure' } }),
      el('p', { class: 'title-kicker', text: 'Episode 01 — The Missing Key' }),
      el('p', {
        class: 'title-sub',
        text: 'Grandma has locked the front door and the key is nowhere to be found. Explore a sunny little village, talk to the neighbours, solve the village’s puzzles — and keep an eye on the magpie.',
      }),
      buildMenu(hasSave, peek),
      el('p', { class: 'title-credit', html: 'A hand-painted point &amp; click adventure.<br>Every illustration, sprite and sound was made for this game.' }),
    ]),
  ]);
  const legal = el('div', { class: 'title-legal', text: 'Little World Adventure · Episode 01 · Sunny Hill' });

  screen.append(art, scrim, inner, legal);
  show(screen);
}

function buildMenu(hasSave: boolean, peek: ReturnType<typeof GameState.peek>): HTMLElement {
  const menu = el('div', { class: 'title-menu' });

  const newBtn = el('button', {
    class: 'btn primary', attrs: { id: 'btn-new-game' },
    html: '<span class="ico">🌱</span>NEW GAME',
    on: {
      click: () => {
        bus.emit(EV.SFX, 'click');
        if (hasSave && !confirm('Start a new game? Your current progress will be replaced (the old save is kept until you save again).')) return;
        newGame();
      },
    },
  });
  const contBtn = el('button', {
    class: 'btn', attrs: { id: 'btn-continue' },
    html: `<span class="ico">▶️</span>CONTINUE${peek ? `<span style="font-size:11.5px;opacity:.72;margin-left:auto">${new Date(peek.updatedAt).toLocaleDateString()}</span>` : ''}`,
    on: {
      click: () => {
        bus.emit(EV.SFX, 'click');
        if (!state.load()) { newGame(); return; }
        launch();
      },
    },
  });
  if (!hasSave) { contBtn.setAttribute('disabled', 'true'); }

  const settingsBtn = el('button', {
    class: 'btn ghost', attrs: { id: 'btn-settings' },
    html: '<span class="ico">⚙️</span>SETTINGS',
    on: { click: () => { bus.emit(EV.SFX, 'click'); getUI()?.setVisible(true); getUI()?.openSettings(); } },
  });
  const aboutBtn = el('button', {
    class: 'btn ghost', attrs: { id: 'btn-about' },
    html: '<span class="ico">🌻</span>ABOUT',
    on: { click: () => { bus.emit(EV.SFX, 'click'); getUI()?.setVisible(true); getUI()?.openAbout(); } },
  });

  menu.append(newBtn, contBtn, settingsBtn, aboutBtn);
  return menu;
}

export function newGame(): void {
  state.newGame();
  launch();
}

export function launch(): void {
  if (gameLaunched) return;
  gameLaunched = true;
  // a flag the Phaser layer can check if it boots after the button was pressed
  (window as any).__LWA_LAUNCHED__ = true;
  (window as any).__LWA_START_LOCATION__ = state.location;
  hideTitle();
  const ui = getUI();
  ui?.setVisible(true);
  ui?.refreshAll();
  ui?.setLocation(state.location);
  sfx.init();
  bus.emit(EV.MUSIC, 'theme_home');
  // wake the world scene through the game bus
  window.dispatchEvent(new CustomEvent('lwa:launch'));
  bus.emit(EV.LOCATION, state.location);
}

export function markLaunched(): void { gameLaunched = false; }
