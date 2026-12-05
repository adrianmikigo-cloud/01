import '@fontsource/baloo-2/latin-400.css';
import '@fontsource/baloo-2/latin-600.css';
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/caveat/latin-600.css';
import './styles/main.css';

import { createGame } from './game/GameConfig';
import { initUI } from './ui/UI';
import { initTouchControls } from './ui/MobileControls';
import { showTitle, launch, markLaunched, isTitleVisible } from './ui/TitleScreen';
import { bus, EV } from './game/EventBus';
import { state } from './systems/GameState';
import { sfx } from './systems/Audio';
import { getUI } from './ui/UI';

declare global {
  interface Window {
    __LWA__?: { state: typeof state; bus: typeof bus; launch: () => void; getUI: typeof getUI };
  }
}

function showFatal(message: string): void {
  if (document.getElementById('fatal-error')) return;
  const box = document.createElement('div');
  box.id = 'fatal-error';
  box.style.cssText = 'position:fixed;inset:auto 12px 12px 12px;z-index:9999;background:#2b201a;color:#f6e7c9;padding:12px 16px;border-radius:12px;font:14px/1.45 system-ui,sans-serif;border:2px solid #c4613b;max-width:min(640px,92vw);margin:0 auto';
  box.innerHTML = `<b>Something went wrong.</b><br>${message.replace(/</g, '&lt;')}<br><button style="margin-top:8px;padding:6px 12px;border-radius:8px;border:0;background:#e8a93b;font:inherit;cursor:pointer">Reload</button>`;
  box.querySelector('button')!.addEventListener('click', () => location.reload());
  document.body.append(box);
}

/** Debug / automated-test hook. */
export const lwa = { state, bus, launch, getUI };
if (typeof window !== 'undefined') (window as any).__LWA__ = lwa;

function boot(): void {
  document.body.classList.add('is-booting');
  // the static first-paint shell has done its job
  document.getElementById('static-shell')?.remove();

  // logic layer first: UI needs state
  const settings = state.data.settings;
  document.body.classList.toggle('reduced-motion', settings.reducedMotion);

  initUI();
  initTouchControls();
  sfx.init();

  const parent = document.getElementById('game-root')!;
  createGame('game-root').events.once('ready', () => { /* noop */ });

  // Phaser boots asynchronously; the title screen is DOM so it can appear at once
  showTitle();

  // Surface unexpected runtime errors instead of leaving a black screen.
  window.addEventListener('error', (e) => {
    console.error('[LWA] runtime error', e.error ?? e.message);
    showFatal(String(e.message ?? e));
  });
  window.addEventListener('unhandledrejection', (e) => {
    console.error('[LWA] unhandled rejection', e.reason);
  });


  // avoid pinch-zoom / double-tap zoom fighting the game
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  // pause the world music while the tab is hidden
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) sfx.stopAll();
    else if (!isTitleVisible()) bus.emit(EV.MUSIC, 'theme_home');
  });

  // if the assets are already cached, the ready event may have fired first
  window.setTimeout(() => {
    if (document.getElementById('loader')?.classList.contains('hidden') && isTitleVisible()) {
      markLaunched();
    }
  }, 4000);

  void parent;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
