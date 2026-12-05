import { bus, EV } from '../game/EventBus';
import { state } from '../systems/GameState';
import { interactions } from '../systems/Interactions';
import { ITEMS, type ItemId } from '../game/data/items';
import { QUESTS } from '../game/data/quests';
import { ACHIEVEMENTS } from '../game/data/achievements';
import { LOCATIONS, locationById } from '../game/data/locations';
import { DIALOGUES, dialogueById, type DialogueChoice } from '../game/data/dialogues';
import { PUZZLES, solveCode, solveHiddenObject } from '../systems/Puzzles';
import { el, clear, esc } from './dom';
import { sfx } from '../systems/Audio';
import { showTitle } from './TitleScreen';
import gsap from 'gsap';

/** Painted NPC sheets that really exist in assets/animations/. */
const NPC_SHEETS = new Set(['granny', 'oskar', 'klara', 'gardener', 'child']);

/**
 * Dialogue portrait. Falls back to a painted initial badge instead of a broken
 * <img> when a villager has no sprite sheet (e.g. Grandpa, who is drawn only as
 * far as his bench and clocks go).
 */
function portraitNode(sheet: string, name: string): HTMLElement {
  if (NPC_SHEETS.has(sheet)) {
    const box = el('div', { class: 'dlg-portrait' });
    box.append(el('img', { attrs: { src: `assets/animations/${sheet}_sheet.png`, alt: '', style: 'object-fit:none;object-position:-8px -160px;height:128px;width:auto' } }));
    return box;
  }
  const box = el('div', { class: 'dlg-portrait lettered' });
  box.append(el('span', { text: (name || '?').trim().charAt(0).toUpperCase() }));
  return box;
}

type PanelKind = 'reading' | 'text' | 'dialogue' | 'puzzle' | 'inventory' | 'journal' | 'map' | 'achievements' | 'pause' | 'settings' | 'about' | 'victory' | null;

export class UI {
  private root: HTMLElement;
  private hud!: HTMLElement;
  private invStrip!: HTMLElement;
  private questCard!: HTMLElement;
  private hintBar!: HTMLElement;
  private chipLoc!: HTMLElement;
  private questLabel!: HTMLElement;
  private questText!: HTMLElement;
  private toasts!: HTMLElement;
  private panelHost!: HTMLElement;
  private scrim: HTMLElement | null = null;
  private currentPanel: PanelKind = null;
  private selected: ItemId | null = null;
  private invNew: Set<ItemId> = new Set();
  private hintTimer = 0;
  private dialogueState: { id: string; node: string } | null = null;
  private mapReturn: PanelKind = null;

  constructor(root: HTMLElement) {
    this.root = root;
    this.build();
    this.bind();
    this.refreshAll();
  }

  /* -------------------------------------------------------------- build --- */
  private build(): void {
    this.root.innerHTML = '';

    this.hud = el('div', { class: 'hud' });
    const top = el('div', { class: 'hud-top' });
    const topLeft = el('div', { class: 'hud-top-left' });
    this.chipLoc = el('div', { class: 'chip location' }, [
      el('span', { class: 'ico', text: '📍' }),
      el('span', { class: 'chip-label', text: 'Mia’s Bedroom' }),
    ]);
    this.questCard = el('div', { class: 'quest-card', attrs: { role: 'button', tabindex: '0', title: 'Open journal (J)' }, on: {
      click: () => this.openJournal(),
      keydown: (e) => { if ((e as KeyboardEvent).key === 'Enter') this.openJournal(); },
    } });
    this.questLabel = el('h4', { text: 'Current quest' });
    this.questText = el('p', { text: 'Search your bedroom for clues' });
    this.questCard.append(el('span', { class: 'pin', text: '📌' }), this.questLabel, this.questText);
    topLeft.append(this.chipLoc, this.questCard);

    const topRight = el('div', { class: 'hud-top-right' });
    const mkBtn = (icon: string, label: string, fn: () => void, extraClass = '') => {
      const b = el('button', {
        class: `icon-btn ${extraClass}`,
        attrs: { 'aria-label': label, title: label },
        html: `<span aria-hidden="true">${icon}</span>`,
        on: { click: () => { bus.emit(EV.SFX, 'click'); fn(); } },
      });
      return b;
    };
    this.btnInv = mkBtn('🎒', 'Inventory (I)', () => this.openInventory());
    this.btnInv.append(el('span', { class: 'badge count hidden', text: '0' }));
    this.btnMap = mkBtn('🗺️', 'Map (M)', () => this.openMap());
    this.btnJournal = mkBtn('📔', 'Journal (J)', () => this.openJournal());
    this.btnAch = mkBtn('🏅', 'Achievements', () => this.openAchievements());
    this.btnPause = mkBtn('☰', 'Menu (Esc)', () => this.openPause());
    topRight.append(this.btnInv, this.btnMap, this.btnJournal, this.btnAch, this.btnPause);
    top.append(topLeft, topRight);

    const bottom = el('div', { class: 'hud-bottom' });
    this.hintBar = el('div', { class: 'hint-bar' }, [
      el('span', { class: 'dot' }),
      el('span', { class: 'hint-text', text: 'Click to walk · Click things to look closer · E to interact' }),
    ]);
    const hotbar = el('div', { class: 'hotbar' });
    hotbar.append(
      el('button', { class: 'icon-btn', attrs: { title: 'Journal (J)', 'aria-label': 'Journal' }, html: '📔', on: { click: () => this.openJournal() } }),
    );
    bottom.append(this.hintBar, hotbar);

    this.invStrip = el('div', { class: 'inv-strip hidden', attrs: { 'aria-label': 'Inventory' } });
    this.hud.append(top, el('div'), bottom);
    this.root.append(this.hud, this.invStrip);

    this.toasts = el('div', { attrs: { id: 'toasts' } });
    this.root.append(this.toasts);
  }

  private btnInv!: HTMLButtonElement;
  private btnMap!: HTMLButtonElement;
  private btnJournal!: HTMLButtonElement;
  private btnAch!: HTMLButtonElement;
  private btnPause!: HTMLButtonElement;

  /* --------------------------------------------------------------- bind --- */
  private bind(): void {
    bus.on(EV.STATE_CHANGED, () => this.refreshAll());
    bus.on(EV.ITEM_ADDED, (id: ItemId) => { this.invNew.add(id); this.renderInventory(); });
    bus.on(EV.ITEM_REMOVED, () => this.renderInventory());
    bus.on(EV.QUEST_UPDATED, () => this.refreshQuest());
    bus.on(EV.QUEST_COMPLETED, () => this.refreshQuest());
    bus.on(EV.ACHIEVEMENT, () => this.refreshQuest());
    bus.on(EV.LOCATION, (id: string) => this.setLocation(id));
    bus.on(EV.TOAST, (t: any) => this.toast(t));
    bus.on(EV.UI_REQUEST, (req: any) => this.handleRequest(req));
    bus.on(EV.SELECT_ITEM, (id: ItemId | null) => { this.selected = id; this.renderInventory(); });
    bus.on(EV.HINT, (text: string) => this.setHint(text));
    bus.on(EV.GAME_WON, () => this.showVictory());
    bus.on('settings:changed', () => this.applyMotion());
    this.applyMotion();
  }

  private applyMotion(): void {
    document.body.classList.toggle('reduced-motion', state.data.settings.reducedMotion);
  }

  /* ------------------------------------------------------------ refresh --- */
  refreshAll(): void {
    this.renderInventory();
    this.refreshQuest();
    this.applyMotion();
  }

  setLocation(id: string): void {
    const loc = locationById(id);
    if (loc) this.chipLoc.querySelector('.chip-label')!.textContent = loc.name;
  }

  refreshQuest(): void {
    const cur = state.currentObjective();
    if (cur) {
      this.questLabel.textContent = cur.quest;
      this.questText.textContent = cur.text;
      this.questCard.classList.remove('hidden');
    } else {
      this.questLabel.textContent = 'Sunny Hill';
      this.questText.textContent = 'Everything is lovely. Explore!';
    }
  }

  setHint(text: string): void {
    const t = this.hintBar.querySelector('.hint-text')!;
    t.textContent = text;
    window.clearTimeout(this.hintTimer);
  }

  /* ---------------------------------------------------------- inventory --- */
  renderInventory(): void {
    clear(this.invStrip);
    const wasHidden = this.invStrip.classList.contains('hidden');
    const items = state.data.items;
    this.invStrip.classList.toggle('hidden', items.length === 0 || !!this.scrim);
    const badge = this.btnInv.querySelector('.badge') as HTMLElement;
    badge.textContent = String(items.length);
    badge.classList.toggle('hidden', items.length === 0);
    items.forEach((id) => {
      const def = ITEMS[id];
      if (!def) return;
      const slot = el('button', {
        class: `inv-slot ${this.selected === id ? 'selected' : ''} ${this.invNew.has(id) ? 'is-new' : ''}`,
        attrs: { title: def.name, 'aria-label': def.name },
        on: {
          click: (e) => {
            e.stopPropagation();
            this.invNew.delete(id);
            if (this.selected && this.selected !== id) { this.tryCombine(id); return; }
            this.selectItem(this.selected === id ? null : id);
          },
        },
      });
      slot.append(el('img', { attrs: { src: def.icon, alt: '', draggable: 'false' } }));
      this.invStrip.append(slot);
      if (this.invNew.size && !state.data.settings.reducedMotion) {
        gsap.from(slot, { scale: 0.5, y: 10, duration: 0.35, ease: 'back.out(2.2)' });
      }
    });
    if (wasHidden && !this.invStrip.classList.contains('hidden') && !state.data.settings.reducedMotion) {
      gsap.from(this.invStrip, { y: 18, opacity: 0, duration: 0.4, ease: 'power2.out' });
    }
  }

  selectItem(id: ItemId | null): void {
    this.selected = id;
    bus.emit(EV.SELECT_ITEM, id);
    if (id) {
      const def = ITEMS[id];
      bus.emit(EV.SFX, 'pop');
      this.setHint(`Holding ${def.name} — click something to use it. Click it again to put it away.`);
    } else {
      this.setHint('Click to walk · Click things to look closer · E to interact');
    }
    if (this.scrim) this.openInventory();
    this.renderInventory();
  }

  get held(): ItemId | null { return this.selected; }

  /** Held item + another item = try a combination. */
  private tryCombine(target: ItemId): void {
    const held = this.selected;
    if (!held || held === target) return;
    const res = interactions.useItemOnItem(held, target);
    this.selected = null;
    bus.emit(EV.SELECT_ITEM, null);
    bus.emit(EV.SFX, res.ok ? 'correct' : 'wrong');
    this.openText({ title: res.ok ? 'It works!' : 'Not quite', text: res.message });
  }

  /* -------------------------------------------------------------- toast --- */
  toast(t: { kind?: string; title?: string; text: string; icon?: string; ico?: string }): void {
    const node = el('div', { class: `toast ${t.kind ?? ''}` });
    if (t.icon) node.append(el('img', { attrs: { src: t.icon, alt: '' } }));
    else if (t.ico) node.append(el('span', { class: 't-ico', text: t.ico }));
    node.append(el('div', { html: `<b>${esc(t.title ?? '')}</b>${esc(t.text)}` }));
    this.toasts.append(node);
    if (!state.data.settings.reducedMotion) {
      gsap.from(node, { y: -14, opacity: 0, scale: 0.96, duration: 0.32, ease: 'back.out(2)' });
    }
    window.setTimeout(() => {
      node.classList.add('out');
      window.setTimeout(() => node.remove(), 420);
    }, 2600);
    while (this.toasts.children.length > 3) this.toasts.firstElementChild?.remove();
  }

  /* ------------------------------------------------------------- panels --- */
  private openScrim(panel: HTMLElement, kind: PanelKind): void {
    this.closePanel(true);
    const scrim = el('div', { class: 'panel-scrim', attrs: { 'data-panel-scrim': String(kind) } });
    scrim.append(panel);

    /**
     * Deliberate dismissal only.
     * A plain `click` listener is not safe here: when focus moves (for example
     * because the panel content is rebuilt) the browser dispatches a click on
     * the nearest common ancestor — the scrim — which used to close the panel
     * by itself a moment after it opened. Requiring pointerdown AND pointerup on
     * the scrim itself makes an accidental close impossible, while a real
     * "click the dimmed background" still closes it.
     */
    let downOnScrim = false;
    scrim.addEventListener('pointerdown', (e) => { downOnScrim = e.target === scrim; });
    scrim.addEventListener('pointerup', (e) => {
      if (!downOnScrim) return;
      downOnScrim = false;
      if (e.target === scrim) this.closePanel();
    });
    scrim.addEventListener('pointercancel', () => { downOnScrim = false; });

    document.getElementById('ui-layer')!.append(scrim);
    if (!state.data.settings.reducedMotion) {
      gsap.from(scrim, { backgroundColor: 'rgba(18,28,26,0)', duration: 0.18, ease: 'power1.out' });
      gsap.from(panel, { y: 18, scale: 0.975, opacity: 0, duration: 0.3, ease: 'back.out(1.6)' });
    }
    this.scrim = scrim;
    this.currentPanel = kind;
    this.invStrip.classList.add('hidden');
    // Keep keyboard focus inside the modal, but never move it to a control on
    // the scrim: focusing a button on open is what used to cause a stray click.
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
  }

  closePanel(silent = false): void {
    if (this.scrim) this.scrim.remove();
    this.scrim = null;
    this.currentPanel = null;
    this.dialogueState = null;
    this.renderInventory();
    if (!silent) bus.emit(EV.SFX, 'click');
  }

  get panelOpen(): PanelKind { return this.currentPanel; }

  panelShell(opts: { title: string; icon?: string; sub?: string; cls?: string; wide?: boolean; onClose?: () => void }): { panel: HTMLElement; body: HTMLElement; foot: HTMLElement } {
    const panel = el('div', { class: `panel ${opts.wide ? 'wide' : ''} ${opts.cls ?? ''}` });
    const head = el('div', { class: 'panel-head' });
    const titles = el('div', {});
    titles.append(el('h2', { html: `${opts.icon ? `<span class="ico">${opts.icon}</span>` : ''}${esc(opts.title)}` }));
    if (opts.sub) titles.append(el('p', { class: 'sub', text: opts.sub }));
    const close = el('button', {
      class: 'panel-close', html: '✕', attrs: { 'aria-label': 'Close' },
      on: { click: () => { this.closePanel(); opts.onClose?.(); } },
    });
    head.append(titles, close);
    const body = el('div', { class: 'panel-body' });
    const foot = el('div', { class: 'panel-foot' });
    panel.append(head, body, foot);
    return { panel, body, foot };
  }

  /* --------------------------------------------------------- UI requests --- */
  private handleRequest(req: any): void {
    switch (req.type) {
      case 'reading': return this.openReading(req);
      case 'text': return this.openText(req);
      case 'dialogue': return this.openDialogue(req.id);
      case 'puzzle': return this.openPuzzle(req.id);
      case 'toast': return this.toast(req);
    }
  }

  openText(opts: { title: string; text: string }): void {
    const { panel, body, foot } = this.panelShell({ title: opts.title, icon: '👀', cls: 'narrow' });
    body.append(el('p', { text: opts.text, attrs: { style: 'font-size:16px;line-height:1.6;margin:0' } }));
    foot.append(el('button', { class: 'btn primary', text: 'Got it', on: { click: () => this.closePanel() } }));
    this.openScrim(panel, 'text');
  }

  openReading(opts: { title: string; text: string; image?: string; photo?: boolean }): void {
    const { panel, body, foot } = this.panelShell({ title: opts.title, icon: '📖', sub: 'Take a closer look' });
    const flex = el('div', { class: 'inspect-flex' });
    flex.append(el('div', { class: `reading ${opts.photo ? 'photo' : ''}`, text: opts.text }));
    if (opts.image) {
      const art = el('div', { class: 'inspect-art' });
      art.append(el('img', { attrs: { src: opts.image, alt: '' } }));
      flex.append(art);
    }
    body.append(flex);
    foot.append(
      el('button', { class: 'btn', text: 'Close', on: { click: () => this.closePanel() } }),
      el('button', {
        class: 'btn primary', text: 'Continue',
        on: { click: () => { this.closePanel(); } },
      }),
    );
    this.openScrim(panel, 'reading');
  }

  /* ------------------------------------------------------------- dialogue --- */
  openDialogue(id: string): void {
    const def = dialogueById(id);
    if (!def) return;
    this.dialogueState = { id, node: 'root' };
    this.renderDialogue();
  }

  private renderDialogue(): void {
    if (!this.dialogueState) return;
    const def = dialogueById(this.dialogueState.id);
    if (!def) return;
    const node = def.nodes[this.dialogueState.node] ?? def.nodes.root;
    state.markConversation(def.villager);

    const { panel, body } = this.panelShell({
      title: def.speaker, icon: '💬', sub: 'Click an answer to continue',
      cls: 'dialogue',
    });
    const wrap = el('div', { class: 'dlg-body' });
    const portrait = portraitNode(def.sheet, def.speaker);
    const right = el('div', {});
    right.append(
      el('p', { class: 'dlg-speaker', text: def.speaker }),
      el('p', { class: 'dlg-text', text: node.text(state) }),
    );
    const choices = el('div', { class: 'dlg-choices' });
    node.choices.forEach((c) => {
      if (c.show && !c.show(state)) return;
      const done = c.id === 'leave' || c.id === 'bye';
      const btn = el('button', {
        class: `dlg-choice ${done ? 'done' : ''}`,
        html: `${esc(c.text)}${c.tag ? `<span class="tag">${esc(c.tag)}</span>` : ''}`,
        on: { click: () => this.chooseDialogue(def.id, c) },
      });
      choices.append(btn);
    });
    right.append(choices);
    wrap.append(portrait, right);
    body.append(wrap);
    this.openScrim(panel, 'dialogue');
  }

  private chooseDialogue(id: string, c: DialogueChoice): void {
    const def = dialogueById(id);
    if (!def) return;
    bus.emit(EV.SFX, 'click');
    if (c.gives && state.addItem(c.gives as ItemId)) { /* toast handled by state */ }
    if (c.setFlag) state.setFlag(c.setFlag);
    c.effect?.(state);
    state.checkQuests();
    state.save();

    if (!c.then) {
      // the answer is the end of the branch: show it, then close/return
      const node = def.nodes[this.dialogueState?.node ?? 'root'] ?? def.nodes.root;
      const { panel, body, foot } = this.panelShell({ title: def.speaker, icon: '💬', cls: 'dialogue' });
      const wrap = el('div', { class: 'dlg-body' });
      const portrait = portraitNode(def.sheet, def.speaker);
      const right = el('div', {});
      right.append(el('p', { class: 'dlg-speaker', text: def.speaker }));
      right.append(el('p', { class: 'dlg-text', text: c.reply ?? node.text(state) }));
      if (c.reply) right.append(el('p', { class: 'dlg-text', attrs: { style: 'font-family:var(--hand);font-size:20px;color:var(--ink-soft)' }, text: '' }));
      wrap.append(portrait, right);
      body.append(wrap);
      foot.append(
        el('button', { class: 'btn', text: 'Talk again', on: { click: () => { this.dialogueState = { id, node: 'root' }; this.renderDialogue(); } } }),
        el('button', { class: 'btn primary', text: 'Goodbye', on: { click: () => this.closePanel() } }),
      );
      this.openScrim(panel, 'dialogue');
      return;
    }
    this.dialogueState = { id, node: c.then };
    this.renderDialogue();
  }

  /* -------------------------------------------------------------- puzzles --- */
  openPuzzle(id: string): void {
    const def = PUZZLES[id];
    if (!def) return;
    if (def.done()) {
      this.openText({ title: def.title, text: 'Already solved — and looking very pleased about it.' });
      return;
    }
    if (def.kind === 'code') return this.puzzleCode(def);
    if (def.kind === 'quiz') return this.puzzleQuiz(def);
    if (def.kind === 'hidden-object') return this.puzzleHidden(def);
    if (def.kind === 'sequence') return this.puzzleSequence(def);
  }

  private puzzleHeader(body: HTMLElement, def: typeof PUZZLES[string]): void {
    body.append(el('p', { text: def.intro, attrs: { style: 'margin:0 0 12px;font-size:15px;line-height:1.55;color:var(--ink-soft)' } }));
    if (def.clues?.length) {
      const clues = el('div', { class: 'clue-list' });
      def.clues.forEach((c) => {
        const visible = !c.show || c.show();
        clues.append(el('div', {
          class: `clue ${visible ? '' : 'locked'}`,
          html: visible ? c.text : '??? — find another clue first',
        }));
      });
      body.append(el('div', { attrs: { style: 'font-size:12px;letter-spacing:.09em;text-transform:uppercase;color:var(--terra-dark);font-weight:700;margin-bottom:5px' }, text: 'Your clues' }), clues);
    }
  }

  private hintButton(foot: HTMLElement, def: typeof PUZZLES[string], out: HTMLElement): void {
    let used = 0;
    foot.append(el('button', {
      class: 'btn small', text: '💡 Hint',
      on: { click: () => {
        used++;
        bus.emit(EV.SFX, 'pop');
        out.textContent = used > 1
          ? `The answer is: ${(def.data?.answer ?? []).join(' · ')}`
          : (def.hint ?? 'Look closely at what you already know.');
        out.classList.remove('hidden');
      } },
    }));
  }

  private puzzleCode(def: typeof PUZZLES[string]): void {
    const { panel, body, foot } = this.panelShell({ title: def.title, icon: '🔐', sub: 'Three brass wheels · turn them to the right numbers', cls: 'narrow' });
    this.puzzleHeader(body, def);
    const stage = el('div', { class: 'puzzle-stage' });
    const display = el('div', { class: 'code-display' });
    const entry: string[] = [];
    const slots: HTMLElement[] = [];
    for (let i = 0; i < 3; i++) {
      const s = el('div', { class: 'code-slot', text: '–' });
      slots.push(s);
      display.append(s);
    }
    const pad = el('div', { class: 'code-pad' });
    const refresh = () => {
      slots.forEach((s, i) => {
        s.textContent = entry[i] ?? '–';
        s.classList.toggle('filled', !!entry[i]);
      });
    };
    for (let n = 1; n <= 9; n++) {
      pad.append(el('button', {
        class: 'code-key', text: String(n),
        on: { click: () => { if (entry.length < 3) { entry.push(String(n)); bus.emit(EV.SFX, 'click'); refresh(); } } },
      }));
    }
    pad.append(
      el('button', { class: 'code-key wide', text: '⌫', on: { click: () => { entry.pop(); bus.emit(EV.SFX, 'click'); refresh(); } } }),
      el('button', {
        class: 'code-key wide', text: '✓ Open',
        on: { click: () => {
          const res = solveCode(def.id, entry);
          if (res === 'ok') {
            this.closePanel(true);
            this.openReading({
              title: 'The Drawer Opens',
              text: 'Click. The third wheel gives, and the bottom drawer slides open.\n\nInside: a working flashlight, a pocket knife, and a photograph of the village fete.',
              image: 'assets/items/flashlight.png',
            });
            setTimeout(() => this.refreshQuest(), 30);
          } else {
            const n = body.querySelector('.code-slot');
            n?.animate?.([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: 260 });
            out.textContent = 'The wheels spring back. That is not it — but the numbers are somewhere in this room.';
            out.classList.remove('hidden');
            entry.length = 0;
            refresh();
          }
        } },
      }),
    );
    stage.append(display, pad);
    body.append(stage);
    const out = el('p', { class: 'seq-status hidden', attrs: { style: 'margin-top:10px' } });
    body.append(out);
    this.hintButton(foot, def, out);
    foot.append(el('button', { class: 'btn', text: 'Step back', on: { click: () => this.closePanel() } }));
    this.openScrim(panel, 'puzzle');
  }

  private puzzleQuiz(def: typeof PUZZLES[string]): void {
    const { panel, body, foot } = this.panelShell({ title: def.title, icon: '🧩', sub: 'Answer the clock’s three questions', cls: 'narrow' });
    this.puzzleHeader(body, def);
    const questions = def.data.questions as Array<{ q: string; options: string[]; answer: number }>;
    let index = 0;
    const out = el('p', { class: 'seq-status hidden' });
    const stage = el('div', { class: 'puzzle-stage', attrs: { style: 'display:block' } });
    const progress = el('div', { class: 'quiz-progress' });
    questions.forEach((_, i) => progress.append(el('i', { class: i === 0 ? 'now' : '' })));
    const holder = el('div', {});
    stage.append(progress, holder);
    body.append(stage, out);

    const renderQ = () => {
      clear(holder);
      if (index >= questions.length) {
        def.onSolved();
        this.closePanel(true);
        this.openReading({
          title: 'Tick… Tock… Tick…',
          text: 'The gear settles into the socket with a soft click. The pendulum swings. The grandfather clock ticks again — and it is exactly the right time for adventures.',
          image: 'assets/items/gear.png',
        });
        return;
      }
      const q = questions[index];
      holder.append(el('p', { class: 'quiz-q', text: q.q }));
      const opts = el('div', { class: 'quiz-opts' });
      q.options.forEach((o, i) => {
        opts.append(el('button', {
          class: 'quiz-opt', text: o,
          on: { click: (e) => {
            const btn = e.currentTarget as HTMLElement;
            if (i === q.answer) {
              btn.classList.add('correct');
              bus.emit(EV.SFX, 'correct');
              progress.children[index]?.classList.add('done');
              progress.children[index]?.classList.remove('now');
              index++;
              progress.children[index]?.classList.add('now');
              window.setTimeout(renderQ, 480);
            } else {
              btn.classList.add('wrong');
              bus.emit(EV.SFX, 'wrong');
              out.textContent = 'The clock tuts at you and points at the clue list. Try again.';
              out.classList.remove('hidden');
              window.setTimeout(() => btn.classList.remove('wrong'), 900);
            }
          } },
        }));
      });
      holder.append(opts);
    };
    renderQ();
    this.hintButton(foot, def, out);
    foot.append(el('button', { class: 'btn', text: 'Leave it for now', on: { click: () => this.closePanel() } }));
    this.openScrim(panel, 'puzzle');
  }

  private puzzleHidden(def: typeof PUZZLES[string]): void {
    const { panel, body, foot } = this.panelShell({ title: def.title, icon: '🔦', sub: 'Tap the shiny things in the beam', wide: true });
    const targets = def.data.targets as Array<{ id: string; icon: string; x: number; y: number; label: string }>;
    const found: string[] = [];
    const stage = el('div', { class: 'ho-stage', attrs: { style: 'background-image:url(assets/rooms/garage.webp)' } });
    const list = el('div', { class: 'ho-list' });
    const out = el('p', { class: 'seq-status hidden' });
    const dark = el('div', { attrs: { style: 'position:absolute;inset:0;background:radial-gradient(circle at 50% 50%, rgba(0,0,0,.25) 8%, rgba(6,8,10,.86) 45%, rgba(2,3,4,.97) 75%);pointer-events:none' } });
    stage.append(dark);
    targets.forEach((t) => {
      const node = el('button', { class: 'ho-target', attrs: { title: '?', 'aria-label': t.label, style: `left:${t.x}%;top:${t.y}%;background:transparent;border:0;padding:0` } });
      node.append(el('img', { attrs: { src: t.icon, alt: '', style: 'width:100%;height:100%' } }));
      node.addEventListener('click', () => {
        if (found.includes(t.id)) return;
        found.push(t.id);
        node.classList.add('found');
        bus.emit(EV.SFX, 'pickup');
        const chip = list.querySelector(`[data-id="${t.id}"]`);
        chip?.classList.add('found');
        const res = solveHiddenObject(def.id, found);
        if (res === 'ok') {
          out.textContent = 'You found everything! The dark corner gives up its treasures.';
          out.classList.remove('hidden');
          window.setTimeout(() => {
            this.closePanel(true);
            this.openReading({
              title: 'Four Shiny Things',
              text: 'Your flashlight sweeps the corner one last time. Paperclip, magnifying glass, stamp, brass gear — all safely in your pocket.',
              image: 'assets/items/lens.png',
            });
          }, 700);
        } else {
          out.textContent = `${found.length} of ${targets.length} found…`;
          out.classList.remove('hidden');
        }
      });
      stage.append(node);
      const chip = el('div', { class: 'ho-chip', attrs: { 'data-id': t.id } });
      chip.append(el('img', { attrs: { src: t.icon, alt: '' } }), el('span', { text: t.label }));
      list.append(chip);
    });
    body.append(stage, el('div', { attrs: { style: 'height:10px' } }), list, out);
    const beam = el('div', {
      class: 'ho-beam',
      attrs: { style: 'position:absolute;width:170px;height:170px;border-radius:99px;background:radial-gradient(circle,#fff6d0 10%,rgba(255,240,190,.35) 45%,transparent 70%);pointer-events:none;mix-blend-mode:screen;transform:translate(-50%,-50%);left:50%;top:50%;transition:opacity .15s' },
    });
    stage.append(beam);
    stage.addEventListener('pointermove', (e) => {
      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      beam.style.left = `${x}%`;
      beam.style.top = `${y}%`;
    });
    stage.addEventListener('pointerleave', () => { beam.style.left = '50%'; beam.style.top = '50%'; });
    this.hintButton(foot, def, out);
    foot.append(el('button', { class: 'btn', text: 'Back out', on: { click: () => this.closePanel() } }));
    this.openScrim(panel, 'puzzle');
  }

  private puzzleSequence(def: typeof PUZZLES[string]): void {
    const { panel, body, foot } = this.panelShell({ title: def.title, icon: '🐦', sub: 'The magpie is waiting for a trade', cls: 'narrow' });
    this.puzzleHeader(body, def);
    const stage = el('div', { class: 'puzzle-stage' });
    const magpieArt = el('div', { attrs: { style: 'width:min(320px,80vw)' } });
    magpieArt.innerHTML = `<svg viewBox="0 0 320 200" width="100%" role="img" aria-label="A painted magpie in a nest">
      <defs><radialGradient id="mg" cx="40%" cy="30%"><stop offset="0" stop-color="#f6e7c9"/><stop offset="1" stop-color="#c9a76c"/></radialGradient></defs>
      <ellipse cx="160" cy="176" rx="118" ry="20" fill="rgba(43,32,26,.25)"/>
      <path d="M96 164 Q160 118 224 164 Q160 188 96 164Z" fill="#8b5a34" stroke="#2b201a" stroke-width="3"/>
      <ellipse cx="160" cy="118" rx="44" ry="52" fill="#274d4c" stroke="#2b201a" stroke-width="3"/>
      <ellipse cx="160" cy="118" rx="26" ry="46" fill="#f6e7c9"/>
      <path d="M120 96 Q160 62 200 96 Q160 120 120 96Z" fill="#274d4c" stroke="#2b201a" stroke-width="3"/>
      <circle cx="160" cy="66" r="26" fill="#274d4c" stroke="#2b201a" stroke-width="3"/>
      <circle cx="150" cy="62" r="5" fill="#f6e7c9"/><circle cx="151" cy="62" r="2.4" fill="#1b1410"/>
      <path d="M180 68 L210 76 L180 82Z" fill="#e8a93b" stroke="#2b201a" stroke-width="2.4"/>
      <path d="M196 96 Q232 108 244 142" fill="none" stroke="#274d4c" stroke-width="10" stroke-linecap="round"/>
      <circle cx="236" cy="150" r="7" fill="#e8a93b" stroke="#2b201a" stroke-width="2"/>
      <circle cx="128" cy="132" r="5" fill="#f6e7c9" opacity=".7"/>
    </svg>`;
    const choices = el('div', { class: 'quiz-opts' });
    const out = el('p', { class: 'seq-status hidden' });
    const baitable: ItemId[] = ['coin', 'apple', 'ribbon', 'button', 'stamp', 'leaf', 'feather'];
    let offered = 0;
    baitable.forEach((id) => {
      if (!state.hasItem(id)) return;
      const b = el('button', {
        class: 'quiz-opt',
        attrs: { style: 'display:flex;gap:10px;align-items:center' },
        on: { click: () => {
          offered++;
          if (id === 'coin') {
            def.onSolved();
            this.closePanel(true);
            this.openReading({
              title: 'A Fair Trade',
              text: 'The magpie tilts its head at the sunflower coin… then swoops down and drops something warm and brassy into your palm.\n\nYour house key. It even looks slightly smug about the deal.',
              image: 'assets/items/key.png',
            });
          } else {
            bus.emit(EV.SFX, 'wrong');
            out.textContent = offered >= 2
              ? 'The magpie yawns. “Shiny,” it seems to say. “Not that.” Try a coin.'
              : 'The magpie inspects it, looks deeply disappointed, and turns its back. It wants something shinier.';
            out.classList.remove('hidden');
          }
        } },
      });
      b.innerHTML = `<img src="${ITEMS[id].icon}" alt="" style="width:34px;height:34px"><span>Offer ${esc(ITEMS[id].name)}</span>`;
      choices.append(b);
    });
    if (!choices.children.length) {
      choices.append(el('p', {
        class: 'seq-status',
        text: 'You have nothing the magpie might want. Find something shiny first.',
      }));
    }
    stage.append(magpieArt, choices);
    body.append(stage, out);
    this.hintButton(foot, def, out);
    foot.append(el('button', { class: 'btn', text: 'Leave the nest', on: { click: () => this.closePanel() } }));
    this.openScrim(panel, 'puzzle');
  }

  /* ----------------------------------------------------------- inventory --- */
  openInventory(): void {
    const { panel, body, foot } = this.panelShell({ title: 'Inventory', icon: '🎒', sub: 'Click an item to look at it or hold it' });
    if (!state.data.items.length) {
      body.append(el('p', { class: 'inv-empty', text: 'Your pockets are empty. Go and find something interesting!' }));
    } else {
      const grid = el('div', { class: 'inv-grid' });
      state.data.items.forEach((id) => {
        const def = ITEMS[id];
        const card = el('div', {
          class: `inv-card ${this.selected === id ? 'selected' : ''}`,
          attrs: { role: 'button', tabindex: '0', title: def.description },
          on: {
            click: () => { if (this.selected && this.selected !== id) this.tryCombine(id); else this.itemDetail(id); },
            keydown: (e) => { if ((e as KeyboardEvent).key === 'Enter') this.itemDetail(id); },
          },
        });
        card.append(el('img', { attrs: { src: def.icon, alt: '' } }), el('span', { text: def.name }));
        grid.append(card);
      });
      body.append(grid);
      body.append(el('p', {
        attrs: { style: 'margin:14px 0 0;font-size:13px;color:var(--ink-soft);line-height:1.5' },
        text: this.selected
          ? `You are holding ${ITEMS[this.selected].name}. Click another item to try combining them, or a card to put it away.`
          : 'Tip: hold one item, then click another to combine them — that is how the flashlight gets its battery.',
      }));
    }
    foot.append(
      el('button', { class: 'btn', text: 'Close', on: { click: () => this.closePanel() } }),
      this.selected ? el('button', { class: 'btn primary', text: 'Put item away', on: { click: () => this.selectItem(null) } }) : el('span', {}),
    );
    this.openScrim(panel, 'inventory');
  }

  private itemDetail(id: ItemId): void {
    const def = ITEMS[id];
    const { panel, body, foot } = this.panelShell({ title: def.name, icon: '🔍', sub: 'What is this?' });
    const flex = el('div', { class: 'inspect-flex' });
    const art = el('div', { class: 'inspect-art' });
    art.append(el('img', { attrs: { src: def.icon, alt: '' } }));
    const text = el('div', {});
    text.append(el('p', { attrs: { style: 'font-size:16px;line-height:1.55;margin-top:0' }, text: def.lore ?? def.description }));
    if (def.combine?.length) {
      text.append(el('p', {
        attrs: { style: 'font-size:13px;color:var(--terra-dark);font-weight:700;margin:6px 0 0' },
        text: `Try combining it with: ${def.combine.map((c) => ITEMS[c.with].name).join(', ')}`,
      }));
    }
    flex.append(art, text);
    body.append(flex);
    foot.append(
      el('button', { class: 'btn', text: 'Back to bag', on: { click: () => this.openInventory() } }),
      el('button', {
        class: 'btn primary', text: 'Hold item',
        on: { click: () => { this.closePanel(true); this.selectItem(id); } },
      }),
    );
    this.openScrim(panel, 'inventory');
  }

  /* -------------------------------------------------------------- journal --- */
  openJournal(): void {
    const { panel, body, foot } = this.panelShell({ title: 'Journal', icon: '📔', sub: 'Quests, notes and everything you have worked out' });
    const active = QUESTS.filter((q) => {
      if (q.hidden && !state.has(`quest_${q.id}_revealed`) && !(q.requires && state.has(q.requires))) return false;
      if (q.requires && !state.has(q.requires)) return false;
      return true;
    });
    const order: Record<string, number> = { main: 0, side: 1, hidden: 2 };
    active.sort((a, b) => order[a.kind] - order[b.kind]);
    if (!active.length) body.append(el('p', { class: 'inv-empty', text: 'No quests yet. Talk to somebody!' }));
    active.forEach((q) => {
      const done = state.questDone(q.id);
      const item = el('div', { class: `quest-item ${q.kind} ${done ? 'done' : ''}` });
      item.append(el('h3', {
        html: `${esc(q.title)} <span class="tag">${done ? 'completed' : q.kind}</span>`,
      }));
      item.append(el('p', { attrs: { style: 'margin:2px 0 0;font-size:13.5px;color:var(--ink-soft);line-height:1.45' }, text: q.description }));
      const ul = el('ul', { class: 'quest-objectives' });
      q.objectives.forEach((o) => {
        const isDone = o.isDone(state);
        ul.append(el('li', { class: isDone ? 'done' : '', text: o.text }));
      });
      item.append(ul);
      body.append(item);
    });

    body.append(el('h3', { attrs: { style: 'margin:16px 0 6px;font-size:15px;letter-spacing:.05em;text-transform:uppercase;color:var(--terra-dark)' }, text: 'Notes' }));
    const notes: string[] = [];
    if (state.has('code_known')) notes.push('The drawer code: 3 · 7 · 2 (cats, bears, birds).');
    if (state.has('oskar_magpie')) notes.push('Mr Oskar: the magpie took his watch. It lives in the apple tree.');
    if (state.has('oskar_lure_hint')) notes.push('To catch a magpie: bait it with something shiny, then hide.');
    if (state.has('klara_magpie')) notes.push('Klara: the magpie loves sunflower coins.');
    if (state.has('pip_magpie')) notes.push('Pip: the magpie buries its treasure in the compost.');
    if (state.has('ben_shed_hint')) notes.push('Ben: the crowbar is in the garage, on the floor.');
    if (state.has('read_diary')) notes.push('Grandpa’s diary: “A magpie will trade for something it wants more.”');
    if (!notes.length) notes.push('Nothing written down yet. Look at more things.');
    notes.forEach((n) => body.append(el('p', { attrs: { style: 'margin:0 0 6px;font-size:14px;padding-left:16px;position:relative' }, html: `<span style="position:absolute;left:0;color:var(--honey-dark)">•</span>${esc(n)}` })));

    foot.append(el('button', { class: 'btn primary', text: 'Close', on: { click: () => this.closePanel() } }));
    this.openScrim(panel, 'journal');
  }

  /* ------------------------------------------------------------------ map --- */
  openMap(): void {
    const { panel, body, foot } = this.panelShell({ title: 'Sunny Hill', icon: '🗺️', sub: 'Click a place you have already visited to travel there', wide: true });
    const visited = new Set(state.data.visited);
    const wrap = el('div', { class: 'map-wrap' });
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 800 420');
    svg.setAttribute('class', 'map-svg');
    svg.innerHTML = `
      <defs>
        <linearGradient id="mapbg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#e8ddb9"/><stop offset="1" stop-color="#d9c79c"/>
        </linearGradient>
      </defs>
      <rect width="800" height="420" fill="url(#mapbg)" rx="14"/>
      <path d="M0 300 Q120 250 260 292 T560 268 T800 300" fill="none" stroke="#8ca46b" stroke-width="26" opacity=".55"/>
      <path d="M0 320 Q120 270 260 312 T560 288 T800 320" fill="none" stroke="#b9a06f" stroke-width="10" opacity=".8" stroke-dasharray="12 10"/>
      <ellipse cx="640" cy="120" rx="90" ry="55" fill="#a9c1a4" opacity=".65"/>
      <ellipse cx="205" cy="150" rx="70" ry="46" fill="#a9c1a4" opacity=".5"/>
      <text x="24" y="34" font-family="Baloo 2, sans-serif" font-size="20" fill="#5b463a" opacity=".8">SUNNY HILL</text>
      <text x="770" y="404" text-anchor="end" font-family="Caveat, cursive" font-size="20" fill="#5b463a" opacity=".7">a very small village with a very nosy magpie</text>
    `;
    LOCATIONS.forEach((loc) => {
      if (!loc.mapPos) return;
      const cx = 40 + loc.mapPos.x * 720;
      const cy = 50 + loc.mapPos.y * 320;
      const isVisited = visited.has(loc.id);
      const isHere = state.location === loc.id;
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'map-node');
      g.setAttribute('role', 'button');
      g.setAttribute('tabindex', '0');
      g.setAttribute('aria-label', isVisited ? `Travel to ${loc.name}` : `${loc.name} — not visited yet`);
      g.innerHTML = `
        ${isHere ? `<circle cx="${cx}" cy="${cy}" r="24" fill="none" stroke="#c4613b" stroke-width="3" stroke-dasharray="6 5"/>` : ''}
        <circle cx="${cx}" cy="${cy}" r="${isVisited ? 15 : 11}" fill="${isVisited ? (loc.kind === 'room' ? '#e8a93b' : '#8ca46b') : '#b9a98c'}"
          stroke="#2b201a" stroke-width="2.5" opacity="${isVisited ? 1 : .75}"/>
        <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="13" font-family="Baloo 2, sans-serif" fill="#2b201a">${isVisited ? '★' : '?'}</text>
        <text x="${cx}" y="${cy + 32}" text-anchor="middle" font-size="13" font-family="Baloo 2, sans-serif"
          fill="${isVisited ? '#3a2a20' : '#7d6c58'}" font-weight="600">${esc(isVisited ? loc.name : 'Unvisited')}</text>
      `;
      if (isVisited) {
        g.style.cursor = 'pointer';
        g.addEventListener('click', (e) => {
          e.stopPropagation();                        // a node click is a deliberate action
          if (loc.id === state.location) return;      // already here: nothing to do
          this.closePanel(true);                      // travelling is the one thing that dismisses the map
          state.moveTo(loc.id, loc.spawn);
          bus.emit(EV.SFX, 'door');
        });
        g.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') (g as any).dispatchEvent(new Event('click')); });
      }
      svg.append(g);
    });
    wrap.append(svg);
    const legend = el('div', { class: 'map-legend' });
    legend.innerHTML = `<span><i style="background:#e8a93b"></i>Room visited</span>
      <span><i style="background:#8ca46b"></i>Outdoors visited</span>
      <span><i style="background:#b9a98c"></i>Not found yet</span>
      <span><i style="background:none;border:2px dashed #c4613b"></i>You are here</span>`;
    wrap.append(legend);
    body.append(wrap);
    foot.append(
      el('button', { class: 'btn', text: 'Close map', on: { click: () => this.closePanel() } }),
      el('button', { class: 'btn primary', text: '📍 Where am I?', on: { click: () => this.closePanel() } }),
    );
    this.openScrim(panel, 'map');
  }

  /* --------------------------------------------------------- achievements --- */
  openAchievements(): void {
    const unlocked = new Set(state.data.achievements);
    const { panel, body, foot } = this.panelShell({
      title: 'Achievements', icon: '🏅',
      sub: `${unlocked.size} of ${ACHIEVEMENTS.length} unlocked`,
    });
    const grid = el('div', { class: 'ach-grid' });
    ACHIEVEMENTS.forEach((a) => {
      const has = unlocked.has(a.id);
      const card = el('div', { class: `ach ${has ? 'unlocked' : ''}` });
      card.append(
        el('div', { class: 'medal', text: has ? a.icon : '🔒' }),
        el('div', {}, [el('b', { text: a.name }), el('small', { text: a.description })]),
      );
      grid.append(card);
    });
    body.append(grid);
    body.append(el('h3', { attrs: { style: 'margin:16px 0 6px;font-size:15px;letter-spacing:.05em;text-transform:uppercase;color:var(--terra-dark)' }, text: 'Adventure statistics' }));
    const stats = el('div', { class: 'stat-grid' });
    const add = (v: string | number, l: string) => stats.append(el('div', { class: 'stat' }, [el('b', { text: String(v) }), el('span', { text: l })]));
    add(state.data.visited.length + '/' + LOCATIONS.length, 'Places');
    add(state.data.items.length, 'Items held');
    add(state.data.seenObjects.length, 'Things examined');
    add(state.data.puzzlesSolved.length, 'Puzzles');
    add(state.data.conversations.length, 'Chats');
    add(QUESTS.filter((q) => state.questDone(q.id)).length + '/' + QUESTS.length, 'Quests');
    body.append(stats);
    foot.append(el('button', { class: 'btn primary', text: 'Close', on: { click: () => this.closePanel() } }));
    this.openScrim(panel, 'achievements');
  }

  /* ---------------------------------------------------------------- pause --- */
  openPause(): void {
    const { panel, body, foot } = this.panelShell({ title: 'Paused', icon: '⏸️', sub: 'The village will wait for you', cls: 'narrow' });
    const list = el('div', { class: 'menu-list' });
    const mk = (label: string, icon: string, fn: () => void, cls = '') => list.append(el('button', {
      class: `btn ${cls}`, html: `<span class="ico">${icon}</span>${esc(label)}`, on: { click: fn },
    }));
    mk('Resume', '▶️', () => this.closePanel());
    mk('Save game', '💾', () => { const ok = state.save(); this.toast({ kind: 'quest', ico: '💾', title: 'Saved', text: ok ? 'Your adventure is safe.' : 'Could not save — storage is full or blocked.' }); });
    mk('Journal', '📔', () => this.openJournal());
    mk('Map', '🗺️', () => this.openMap());
    mk('Achievements', '🏅', () => this.openAchievements());
    mk('Settings', '⚙️', () => this.openSettings());
    mk('Back to title', '🏠', () => { this.closePanel(); showTitle(); });
    body.append(list);
    const reset = el('button', {
      class: 'btn danger small', text: 'Reset all progress', attrs: { style: 'margin-bottom:4px' },
      on: { click: () => {
        if (confirm('Start over? All progress, items and achievements will be deleted.')) {
          state.reset();
          this.closePanel(true);
          showTitle();
        }
      } },
    });
    body.append(el('div', { attrs: { style: 'height:14px' } }), reset);
    foot.append(el('button', { class: 'btn primary', text: 'Resume', on: { click: () => this.closePanel() } }));
    this.openScrim(panel, 'pause');
  }

  openSettings(): void {
    const { panel, body, foot } = this.panelShell({ title: 'Settings', icon: '⚙️', cls: 'narrow' });
    const s = state.data.settings;
    const mkSwitch = (label: string, sub: string, key: 'music' | 'sfx' | 'reducedMotion', apply: () => void) => {
      const sw = el('button', {
        class: 'switch', attrs: { role: 'switch', 'aria-checked': String(s[key]), 'aria-label': label },
        on: { click: (e) => {
          const btn = e.currentTarget as HTMLButtonElement;
          const next = btn.getAttribute('aria-checked') !== 'true';
          btn.setAttribute('aria-checked', String(next));
          state.applySettings({ [key]: next } as any);
          apply();
          bus.emit(EV.SFX, 'click');
        } },
      });
      return el('div', { class: 'setting-row' }, [
        el('div', {}, [el('label', { text: label }), el('small', { text: sub })]), sw,
      ]);
    };
    body.append(
      mkSwitch('Music', 'Gentle village themes', 'music', () => {
        if (state.data.settings.music) bus.emit(EV.MUSIC, locationById(state.location)?.music ?? 'theme_home');
      }),
      mkSwitch('Sound effects', 'Footsteps, doors and keys', 'sfx', () => {}),
    );
    const musicRange = el('input', { attrs: { type: 'range', min: '0', max: '1', step: '0.05', value: String(s.musicVolume), 'aria-label': 'Music volume' } });
    musicRange.addEventListener('input', () => state.applySettings({ musicVolume: Number((musicRange as HTMLInputElement).value) }));
    body.append(el('div', { class: 'setting-row' }, [el('label', { text: 'Music volume' }), musicRange]));
    const sfxRange = el('input', { attrs: { type: 'range', min: '0', max: '1', step: '0.05', value: String(s.sfxVolume), 'aria-label': 'Effects volume' } });
    sfxRange.addEventListener('input', () => state.applySettings({ sfxVolume: Number((sfxRange as HTMLInputElement).value) }));
    body.append(el('div', { class: 'setting-row' }, [el('label', { text: 'Effects volume' }), sfxRange]));
    body.append(mkSwitch('Reduced motion', 'Calmer animations and effects', 'reducedMotion', () => this.applyMotion()));

    const modeRow = el('div', { class: 'setting-row' });
    modeRow.append(el('div', {}, [el('label', { text: 'Difficulty' }), el('small', { text: 'Hints are always available' })]));
    const modes = el('div', { class: 'btn-row' });
    (['easy', 'normal', 'hard'] as const).forEach((d) => {
      modes.append(el('button', {
        class: `btn small ${state.data.difficulty === d ? 'primary' : ''}`, text: d,
        on: { click: () => { state.data.difficulty = d; state.save(); this.openSettings(); } },
      }));
    });
    modeRow.append(modes);
    body.append(modeRow);
    foot.append(
      el('button', { class: 'btn', text: 'About', on: { click: () => this.openAbout() } }),
      el('button', { class: 'btn primary', text: 'Done', on: { click: () => this.closePanel() } }),
    );
    this.openScrim(panel, 'settings');
  }

  openAbout(): void {
    const { panel, body, foot } = this.panelShell({ title: 'About', icon: '🌻', cls: 'narrow' });
    body.append(el('div', { attrs: { style: 'display:flex;gap:14px;align-items:center;margin-bottom:10px' } }, [
      el('img', { attrs: { src: 'assets/ui/logo.png', alt: '', style: 'width:74px;height:74px;border-radius:16px;object-fit:cover;border:2px solid rgba(43,32,26,.4)' } }),
      el('div', {}, [
        el('b', { text: 'Little World Adventure', attrs: { style: 'font-size:19px;display:block' } }),
        el('small', { text: 'Episode 01 — The Missing Key' }),
      ]),
    ]));
    body.append(el('p', {
      attrs: { style: 'font-size:14px;line-height:1.6;color:var(--ink-soft)' },
      html: 'A hand-painted point &amp; click adventure set in the tiny village of Sunny Hill. Explore eight places, talk to the neighbours, solve four puzzles and win back the house key from a magpie with no sense of property law.<br><br>Built with Phaser 3, TypeScript and Vite. Every illustration, sprite sheet, sound effect and music loop was generated for this project.<br><br><b>Controls:</b> click or tap to walk, click things to look closer, <b>E</b> to interact, <b>I</b> inventory, <b>J</b> journal, <b>M</b> map, <b>Esc</b> menu. On touch devices use the joystick and the action buttons.',
    }));
    foot.append(el('button', { class: 'btn primary', text: 'Lovely', on: { click: () => this.closePanel() } }));
    this.openScrim(panel, 'about');
  }

  showVictory(): void {
    if (this.currentPanel === 'victory') return;
    const { panel, body, foot } = this.panelShell({ title: 'The Door Is Open', icon: '🏆', sub: 'Episode 01 complete', wide: true });
    body.append(el('div', { attrs: { style: 'display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:16px;align-items:start' } }, [
      el('img', { attrs: { src: 'assets/backgrounds/keyart-title.webp', alt: 'Sunny Hill', class: 'victory-art' } }),
      el('div', {}, [
        el('p', {
          attrs: { style: 'font-size:17px;line-height:1.6;margin-top:0' },
          text: 'The brass key turns, the door swings open, and Sunny Hill spills sunshine all over the hallway floor.',
        }),
        el('p', {
          attrs: { style: 'font-size:14.5px;line-height:1.6;color:var(--ink-soft)' },
          text: 'Outside, Grandma is coming up the path with a paper bag of bread, and a magpie is watching from the apple tree, already planning its next career in property crime.',
        }),
        el('p', { attrs: { style: 'font-family:var(--hand);font-size:24px;color:var(--terra-dark);margin:6px 0 0' }, text: '— To be continued in Episode 02 —' }),
      ]),
    ]));
    const stats = el('div', { class: 'stat-grid' });
    const add = (v: string | number, l: string) => stats.append(el('div', { class: 'stat' }, [el('b', { text: String(v) }), el('span', { text: l })]));
    add(state.data.items.length, 'Items');
    add(state.data.puzzlesSolved.length, 'Puzzles');
    add(state.data.achievements.length, 'Badges');
    add(state.data.visited.length, 'Places');
    body.append(stats);
    foot.append(
      el('button', { class: 'btn', text: 'Keep exploring', on: { click: () => this.closePanel() } }),
      el('button', { class: 'btn primary', text: 'Back to title', on: { click: () => { this.closePanel(true); showTitle(); } } }),
    );
    this.openScrim(panel, 'victory');
    bus.emit(EV.SFX, 'win');
    if (!state.data.settings.reducedMotion) {
      const dots = ['#e8a93b', '#c4613b', '#8ca46b', '#a794c4'];
      for (let i = 0; i < 26; i++) {
        const d = el('i', { attrs: { style: `position:absolute;width:9px;height:9px;border-radius:2px;background:${dots[i % 4]};left:50%;top:38%;pointer-events:none;z-index:5` } });
        panel.append(d);
        gsap.to(d, {
          x: (Math.random() - 0.5) * 520,
          y: 260 + Math.random() * 260,
          rotate: Math.random() * 720,
          opacity: 0,
          duration: 1.6 + Math.random(),
          ease: 'power2.out',
          delay: Math.random() * 0.25,
          onComplete: () => d.remove(),
        });
      }
    }
  }

  /* ------------------------------------------------------------- keyboard --- */
  /** true when the keystroke is an auto-repeat (holding the key down) */
  private isRepeat(ev?: KeyboardEvent): boolean {
    return !!ev && (ev.repeat || ((ev as any).repeatCount ?? 0) > 0);
  }

  handleKey(key: string, ev?: KeyboardEvent): boolean {
    if (this.isRepeat(ev)) return false;
    const k = key.toLowerCase();
    if (this.currentPanel) {
      if (k === 'escape') { this.closePanel(); return true; }
      if (this.currentPanel === 'dialogue' || this.currentPanel === 'puzzle') return true;
      if (k === 'i' || k === 'j' || k === 'm') return true;
      return false;
    }
    if (k === 'i') { this.openInventory(); return true; }
    if (k === 'j') { this.openJournal(); return true; }
    if (k === 'm') { this.openMap(); return true; }
    if (k === 'escape') { this.openPause(); return true; }
    return false;
  }

  setVisible(v: boolean): void {
    this.hud.classList.toggle('hidden', !v);
    this.invStrip.classList.toggle('hidden', !v || !state.data.items.length);
  }
}

let uiInstance: UI | null = null;
export function initUI(): UI {
  const root = document.getElementById('ui-layer')!;
  uiInstance = new UI(root);
  return uiInstance;
}
export const getUI = (): UI | null => uiInstance;
