import {
  DEFAULT_LAYOUT,
  DEFAULT_THEME,
  LAYOUTS,
} from './config/design-config.js';
import { CLUB_DATA } from './data/club-data.js';
import {
  bindHeroSliderController,
  renderHeroByLayout,
} from './modules/hero-renderer.js';
import {
  renderNavigationLinks,
  renderSharedSections,
  reorderSectionsForLayout,
} from './modules/sections-renderer.js';
import { initCustomizer } from './modules/customizer.js';
import {
  createToastDispatcher,
  initClubInteractions,
} from './modules/interactions.js';
import { initAnimations } from './modules/animations.js';

function bootstrap() {
  const initialLayout =
    document.documentElement.getAttribute('data-layout') || DEFAULT_LAYOUT;
  const initialTheme =
    document.documentElement.getAttribute('data-theme') || DEFAULT_THEME;

  const heroStage = document.getElementById('hero');
  const sectionsContainer = document.getElementById('sharedSectionsRoot');
  const desktopNav = document.getElementById('desktopNav');
  const mobileNav = document.getElementById('mobileDrawerLinks');
  const footerNav = document.getElementById('footerNavLinks');
  const footerYear = document.getElementById('footerCurrentYear');

  if (footerYear) {
    footerYear.textContent = String(new Date().getFullYear());
  }

  // 1. Render shared sections once (zero duplicated content across layouts!)
  renderSharedSections(sectionsContainer, CLUB_DATA);

  let cleanupHeroSlider = () => {};

  function applyLayoutStructure(layoutId, animateTransition = false) {
    const layoutCfg =
      LAYOUTS.find((l) => l.id === layoutId) || LAYOUTS[0];

    if (animateTransition) {
      document.documentElement.classList.add('layout-transitioning');
      setTimeout(() => {
        document.documentElement.classList.remove('layout-transitioning');
      }, 300);
    }

    // Update Hero composition for the selected layout
    cleanupHeroSlider();
    if (heroStage) {
      heroStage.innerHTML = renderHeroByLayout(layoutCfg.id, CLUB_DATA);
      cleanupHeroSlider = bindHeroSliderController(heroStage);
    }

    // Reorder shared sections & sync navigation links to match layout hierarchy
    reorderSectionsForLayout(sectionsContainer, layoutCfg);
    renderNavigationLinks(desktopNav, mobileNav, footerNav, layoutCfg);
  }

  applyLayoutStructure(initialLayout, false);

  const showToast = createToastDispatcher();
  initClubInteractions(CLUB_DATA, showToast);
  const animController = initAnimations();

  // 2. Initialize 8 Layouts × 7 Themes Visual Customization Panel
  initCustomizer({
    initialLayout,
    initialTheme,
    showToast,
    onApplyState: ({ layout, layoutChanged }) => {
      if (layoutChanged) {
        applyLayoutStructure(layout, true);
        animController.refreshScrollAnimations();
      }
    },
  });
}

bootstrap();
