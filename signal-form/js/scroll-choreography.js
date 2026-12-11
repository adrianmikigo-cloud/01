/**
 * SIGNAL / FORM — Silnik Intro, Split-Text, WAAPI Clip-Path Reveals,
 * Parallaxu, Pinned Horizontal Scroll oraz 4-rozdziałowego Sticky Scroll Storytelling.
 */

import { STORY_CHAPTERS } from './studio-data.js';
import { prefersReducedMotion } from './spring-engine.js';

let scrollCleanup = null;

export function prepareSplitHeadings(root = document) {
  root.querySelectorAll('[data-split="words"]').forEach((heading) => {
    if (heading.hasAttribute('data-split-ready')) return;
    const rawText = heading.textContent.trim().replace(/\s+/g, ' ');
    if (!rawText) return;

    heading.setAttribute('aria-label', rawText);
    heading.setAttribute('data-split-ready', 'true');

    const words = rawText.split(' ');
    // Niejednorodny stagger wg choreograph/RECIPES.md: odstępy maleją wraz z kolejnymi słowami
    let accDelay = 0;
    const html = words
      .map((word, idx) => {
        const step = Math.max(26, 72 - idx * 8);
        const delay = idx === 0 ? 0 : (accDelay += step);
        return `<span class="word-mask" aria-hidden="true"><span class="word-inner" style="--w-delay:${delay}ms">${word}</span></span>`;
      })
      .join(' ');

    heading.innerHTML = html;
  });
}

export function playIntroSequence({ quick = false } = {}) {
  const introEl = document.getElementById('k-intro-curtain');
  const pctEl = document.getElementById('k-intro-pct');
  const heroRoot = document.getElementById('hero');

  if (prefersReducedMotion()) {
    if (introEl) introEl.classList.add('is-finished');
    heroRoot?.classList.add('is-entered');
    document.querySelectorAll('[data-split-ready]').forEach((el) => el.classList.add('is-revealed'));
    return;
  }

  // Przy Replay (klawisz R / zmiana wariantu) resetujemy stan wejścia Hero i odgrywamy na nowo
  if (heroRoot) {
    heroRoot.classList.remove('is-entered');
    heroRoot.querySelectorAll('[data-split-ready]').forEach((el) => el.classList.remove('is-revealed'));
  }

  if (!introEl || quick) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        heroRoot?.classList.add('is-entered');
        heroRoot?.querySelectorAll('[data-split-ready]').forEach((el) => el.classList.add('is-revealed'));
      });
    });
    return;
  }

  introEl.classList.remove('is-finished', 'is-lifting');
  const start = performance.now();
  const countDuration = 520;

  const updateCounter = (now) => {
    const t = Math.min(1, (now - start) / countDuration);
    // Mocny ease-out
    const eased = 1 - Math.pow(1 - t, 3);
    if (pctEl) {
      pctEl.textContent = String(Math.round(eased * 100)).padStart(2, '0');
    }
    if (t < 1) {
      requestAnimationFrame(updateCounter);
    } else {
      introEl.classList.add('is-lifting');
      heroRoot?.classList.add('is-entered');
      heroRoot?.querySelectorAll('[data-split-ready]').forEach((el) => el.classList.add('is-revealed'));
      window.setTimeout(() => {
        introEl.classList.add('is-finished');
      }, 650);
    }
  };

  requestAnimationFrame(updateCounter);
}

export function initScrollChoreography() {
  if (scrollCleanup) {
    scrollCleanup();
    scrollCleanup = null;
  }

  const reduced = prefersReducedMotion();

  // 1. Jednorazowe animacje wejścia w viewport (IntersectionObserver)
  const revealTargets = document.querySelectorAll(
    '[data-reveal], [data-split-ready]:not(.hero-title)'
  );

  let revealObserver = null;
  if (reduced) {
    revealTargets.forEach((el) => {
      el.classList.add('is-revealed');
      el.setAttribute('data-visible', 'true');
    });
  } else {
    revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.classList.add('is-revealed');
          el.setAttribute('data-visible', 'true');

          // Sprzętowo akcelerowane odsłonięcie zdjęcia przez WAAPI clip-path
          if (el.getAttribute('data-reveal') === 'mask' && typeof el.animate === 'function') {
            el.animate(
              [
                { clipPath: 'inset(100% 0% 0% 0%)' },
                { clipPath: 'inset(0% 0% 0% 0%)' }
              ],
              {
                duration: 780,
                fill: 'forwards',
                easing: 'cubic-bezier(0.77, 0, 0.175, 1)'
              }
            );
            const innerImg = el.querySelector('img');
            if (innerImg && typeof innerImg.animate === 'function') {
              innerImg.animate(
                [
                  { transform: 'scale(1.14)' },
                  { transform: 'scale(1.0)' }
                ],
                {
                  duration: 980,
                  fill: 'forwards',
                  easing: 'cubic-bezier(0.23, 1, 0.32, 1)'
                }
              );
            }
          }

          obs.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));
  }

  // 2. Animowane liczniki w sekcji Highlights
  const counterEls = document.querySelectorAll('[data-count-to]');
  let counterObserver = null;
  if (counterEls.length > 0) {
    if (reduced) {
      counterEls.forEach((el) => {
        el.textContent = el.getAttribute('data-count-to') || '0';
      });
    } else {
      counterObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            animateCounter(el);
            obs.unobserve(el);
          });
        },
        { threshold: 0.35 }
      );
      counterEls.forEach((el) => counterObserver.observe(el));
    }
  }

  // 3. Pętla Scroll Scrub (Progress Bar, Parallax, Kinetic Type, Horizontal Track, Sticky Story)
  const progressBar = document.getElementById('k-scroll-progress');
  const headerEl = document.getElementById('k-header');
  const parallaxItems = [...document.querySelectorAll('[data-parallax]')];
  const scrollTypeLines = [...document.querySelectorAll('[data-scroll-drift]')];
  const dynamicUnderlines = [...document.querySelectorAll('[data-scroll-underline]')];
  const horizSection = document.getElementById('horizontal-stage');
  const horizTrack = document.getElementById('horizontal-track');
  const horizProgress = document.getElementById('horizontal-progress-fill');
  const storyStage = document.getElementById('story-stage');
  const storyOrb = document.getElementById('story-svg-orb');
  const navLinks = [...document.querySelectorAll('[data-nav-section]')];
  const trackedSections = ['hero', 'about', 'works', 'experience', 'highlights', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  let activeStoryIndex = -1;
  let rafScheduled = false;

  const updateStoryChapterDom = (idx) => {
    if (idx === activeStoryIndex || !STORY_CHAPTERS[idx]) return;
    activeStoryIndex = idx;
    const ch = STORY_CHAPTERS[idx];

    const kickerEl = document.getElementById('story-kicker');
    const titleEl = document.getElementById('story-title');
    const bodyEl = document.getElementById('story-body');
    const textWrap = document.getElementById('story-copy-wrap');

    // Maskowanie szwu przejścia lekkim blur (< 6px) zgodnie z animate/RECIPES.md
    if (textWrap && !reduced) {
      textWrap.classList.add('is-swapping');
      window.setTimeout(() => {
        if (kickerEl) kickerEl.textContent = ch.kicker;
        if (titleEl) titleEl.textContent = ch.title;
        if (bodyEl) bodyEl.textContent = ch.body;
        textWrap.classList.remove('is-swapping');
      }, 140);
    } else {
      if (kickerEl) kickerEl.textContent = ch.kicker;
      if (titleEl) titleEl.textContent = ch.title;
      if (bodyEl) bodyEl.textContent = ch.body;
    }

    document.querySelectorAll('[data-story-frame]').forEach((frame, fIdx) => {
      frame.classList.toggle('is-active', fIdx === idx);
    });

    document.querySelectorAll('[data-story-step-btn]').forEach((btn, bIdx) => {
      btn.classList.toggle('is-active', bIdx === idx);
    });
  };

  // Kliknięcie przycisku rozdziału przewija płynnie do odpowiedniego miejsca w Sticky Stage
  const storyBtns = [...document.querySelectorAll('[data-story-step-btn]')];
  const storyBtnHandlers = storyBtns.map((btn, idx) => {
    const handler = () => {
      if (!storyStage) return;
      const stageTop = storyStage.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(0, storyStage.offsetHeight - window.innerHeight);
      const targetY = stageTop + (idx / Math.max(STORY_CHAPTERS.length - 0.15, 1)) * scrollable + 12;
      window.scrollTo({ top: targetY, behavior: reduced ? 'auto' : 'smooth' });
    };
    btn.addEventListener('click', handler);
    return () => btn.removeEventListener('click', handler);
  });

  const runScrollFrame = () => {
    rafScheduled = false;
    const scrollY = window.scrollY;
    const vh = window.innerHeight || 1;
    const docH = Math.max(document.documentElement.scrollHeight - vh, 1);
    const totalProgress = Math.min(1, Math.max(0, scrollY / docH));

    if (progressBar) {
      progressBar.style.transform = `scaleX(${totalProgress.toFixed(4)})`;
    }

    if (headerEl) {
      headerEl.classList.toggle('is-scrolled', scrollY > 36);
    }

    // Aktywny wskaźnik sekcji w nawigacji
    let currentSectionId = 'hero';
    for (const sec of trackedSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= vh * 0.42) {
        currentSectionId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      const match = link.getAttribute('data-nav-section') === currentSectionId;
      link.classList.toggle('is-active', match);
    });
    document.body.setAttribute('data-active-section', currentSectionId);

    if (!reduced) {
      // Parallax images may be disabled or tuned live from Motion Lab.
      if (document.documentElement.dataset.effectParallax !== 'off') {
        const intensity = Number(document.documentElement.dataset.intensity ?? 65) / 100;
        const parallaxFactor = intensity;
        for (const el of parallaxItems) {
          const rect = el.getBoundingClientRect();
          if (rect.bottom < -120 || rect.top > vh + 120) continue;
          const speed = (Number(el.getAttribute('data-parallax')) || 0.12) * parallaxFactor;
          const centerOffset = rect.top + rect.height * 0.5 - vh * 0.5;
          const y = -centerOffset * speed;
          el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(1.1)`;
        }
      } else {
        parallaxItems.forEach((el) => { el.style.transform = ''; });
      }

      // Nagłówki reagujące na przewijanie (opposing horizontal drift)
      for (const line of scrollTypeLines) {
        const rect = line.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > vh + 100) continue;
        const dir = Number(line.getAttribute('data-scroll-drift')) || 1;
        const norm = (vh - rect.top) / (vh + rect.height) - 0.5;
        const x = norm * 68 * dir;
        line.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
      }
    }

    // Dynamiczne podkreślenie tekstu podczas przewijania
    for (const u of dynamicUnderlines) {
      const rect = u.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.85 - rect.top) / (vh * 0.45)));
      u.style.transform = `scaleX(${p.toFixed(3)})`;
    }

    // Płynny poziomy tor fotografii (Desktop > 960px)
    if (horizSection && horizTrack) {
      if (window.innerWidth > 960 && !reduced) {
        const rect = horizSection.getBoundingClientRect();
        const scrollable = Math.max(1, horizSection.offsetHeight - vh);
        const prog = Math.min(1, Math.max(0, -rect.top / scrollable));
        const maxShift = Math.max(0, horizTrack.scrollWidth - window.innerWidth + 96);
        const shift = prog * maxShift;
        horizTrack.style.transform = `translate3d(${-shift.toFixed(1)}px, 0, 0)`;
        if (horizProgress) {
          horizProgress.style.transform = `scaleX(${prog.toFixed(3)})`;
        }
      } else {
        horizTrack.style.transform = '';
      }
    }

    // 4-rozdziałowe Sticky Scroll Storytelling (#story-stage)
    if (storyStage) {
      const rect = storyStage.getBoundingClientRect();
      const scrollable = Math.max(1, storyStage.offsetHeight - vh);
      const prog = Math.min(0.9999, Math.max(0, -rect.top / scrollable));
      const count = STORY_CHAPTERS.length;
      const chapterIdx = Math.min(count - 1, Math.floor(prog * count));
      const localProg = prog * count - chapterIdx;

      updateStoryChapterDom(chapterIdx);

      // Paski postępu poszczególnych rozdziałów
      document.querySelectorAll('[data-story-bar-fill]').forEach((bar, bIdx) => {
        const fill = bIdx < chapterIdx ? 1 : bIdx === chapterIdx ? localProg : 0;
        bar.style.transform = `scaleX(${fill.toFixed(3)})`;
      });

      if (storyOrb && !reduced) {
        const rot = prog * 260;
        const sc = 0.94 + Math.sin(prog * Math.PI * 2) * 0.1;
        storyOrb.style.transform = `rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
      }
    }
  };

  const onScrollOrResize = () => {
    if (!rafScheduled) {
      rafScheduled = true;
      requestAnimationFrame(runScrollFrame);
    }
  };

  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', onScrollOrResize, { passive: true });
  updateStoryChapterDom(0);
  runScrollFrame();

  scrollCleanup = () => {
    revealObserver?.disconnect();
    counterObserver?.disconnect();
    window.removeEventListener('scroll', onScrollOrResize);
    window.removeEventListener('resize', onScrollOrResize);
    storyBtnHandlers.forEach((fn) => fn());
  };
}

function animateCounter(el) {
  const raw = el.getAttribute('data-count-to') || '0';
  const suffix = el.getAttribute('data-count-suffix') || '';
  const decimals = Number(el.getAttribute('data-count-decimals') || 0);
  const target = parseFloat(raw);
  if (Number.isNaN(target)) return;

  const duration = 1250;
  const start = performance.now();

  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 4);
    const current = target * eased;
    el.textContent = `${current.toFixed(decimals)}${suffix}`;
    if (t < 1) requestAnimationFrame(step);
  };

  requestAnimationFrame(step);
}
