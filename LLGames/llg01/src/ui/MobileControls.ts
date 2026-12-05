import { bus, EV } from '../game/EventBus';
import { el } from './dom';
import { state } from '../systems/GameState';
import { getUI } from './UI';

/**
 * Virtual joystick + action buttons for phones and tablets.
 * Only shown on touch-first devices; keyboard/mouse players never see it.
 */
export function initTouchControls(): void {
  const host = document.getElementById('touch-controls')!;
  const coarse = typeof matchMedia === 'function' && matchMedia('(hover: none) and (pointer: coarse)').matches;
  const isTouch = coarse && (navigator.maxTouchPoints ?? 0) > 0;
  if (!isTouch) return;
  document.body.classList.add('touch');
  host.classList.remove('hidden');

  const zone = el('div', { class: 'stick-zone', attrs: { 'aria-label': 'Movement stick' } });
  const knob = el('div', { class: 'stick-knob' });
  zone.append(knob);
  host.append(zone);

  let activeId: number | null = null;
  const radius = 46;
  const DEAD = 0.16;                       // ignore thumb jitter around the centre
  const setStick = (dx: number, dy: number) => {
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    const nx = dx / radius;
    const ny = dy / radius;
    const mag = Math.hypot(nx, ny);
    if (mag < DEAD) { bus.emit('controls:joystick', { x: 0, y: 0 }); return; }
    // re-scale past the dead zone so the walk starts softly and reaches full speed
    const scaled = Math.min(1, (mag - DEAD) / (1 - DEAD));
    bus.emit('controls:joystick', { x: (nx / mag) * scaled, y: (ny / mag) * scaled });
  };
  const reset = () => {
    activeId = null;
    knob.style.transform = 'translate(0,0)';
    bus.emit('controls:joystick', { x: 0, y: 0 });
  };

  zone.addEventListener('pointerdown', (e) => {
    activeId = e.pointerId;
    zone.setPointerCapture(e.pointerId);
    move(e);
  });
  zone.addEventListener('pointermove', (e) => { if (e.pointerId === activeId) move(e); });
  zone.addEventListener('pointerup', reset);
  zone.addEventListener('pointercancel', reset);
  zone.addEventListener('lostpointercapture', reset);

  function move(e: PointerEvent): void {
    const r = zone.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > radius) { dx = (dx / len) * radius; dy = (dy / len) * radius; }
    setStick(dx, dy);
  }

  const actions = el('div', { class: 'touch-actions' });
  const act = (label: string, icon: string, fn: () => void, cls = '') => {
    const b = el('button', { class: `touch-btn ${cls}`, html: `<span aria-hidden="true">${icon}</span><span style="display:none">${label}</span>`, attrs: { 'aria-label': label }, on: { click: (e) => { e.stopPropagation(); fn(); } } });
    actions.append(b);
    return b;
  };
  act('Interact', '👀', () => { bus.emit('controls:action'); });
  act('Bag', '🎒', () => getUI()?.openInventory());
  act('Map', '🗺️', () => getUI()?.openMap());
  act('Menu', '☰', () => getUI()?.openPause());
  host.append(actions);

  // hide the on-screen stick when a modal panel is open
  bus.on(EV.STATE_CHANGED, () => {
    const open = !!getUI()?.panelOpen;
    if (open) reset();
    host.style.opacity = open ? '0' : '1';
    host.style.pointerEvents = open ? 'none' : 'auto';
  });
  bus.on('controls:stop', reset);

  // keep the joystick out of the way of the inventory strip
  state.onChange(() => {
    const strip = document.querySelector('.inv-strip');
    const visible = strip && !strip.classList.contains('hidden');
    zone.style.bottom = visible ? 'calc(150px + var(--safe-bottom))' : '';
  });
}
