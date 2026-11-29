import React, { useRef, useState, useCallback, useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { useThemeVariant } from './hooks/useThemeVariant.js';
import { useMotionEnvironment } from './hooks/useFinePointer.js';
import { useLenisGsap } from './hooks/useLenisGsap.js';
import { useFpsMonitor } from './hooks/useFpsMonitor.js';
import { CustomCursor } from './components/CustomCursor.jsx';
import { Navbar } from './components/Navbar.jsx';
import { CaseStudyModal } from './components/CaseStudyModal.jsx';
import { HeroSection } from './sections/HeroSection.jsx';
import { ManifestoSection } from './sections/ManifestoSection.jsx';
import { HorizontalWorksSection } from './sections/HorizontalWorksSection.jsx';
import { StorytellingSection } from './sections/StorytellingSection.jsx';
import { MagicBentoSection } from './sections/MagicBentoSection.jsx';
import { InteractiveLabSection } from './sections/InteractiveLabSection.jsx';
import { WorldsAndFooterSection } from './sections/WorldsAndFooterSection.jsx';
import { FLAGSHIP_WORKS } from './utilities/studioData.js';

export default function App() {
  const { theme, setTheme, activeVariant, variants } = useThemeVariant();
  const { finePointer, reducedMotion, allow3DTilt } = useMotionEnvironment();

  const [selectedWork, setSelectedWork] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  const progressBarRef = useRef(null);
  const fpsNodeRef = useRef(null);
  const toastTimerRef = useRef(null);

  const { velocityRef, scrollTo } = useLenisGsap({
    reducedMotion,
    isLocked: Boolean(selectedWork),
    progressBarRef
  });

  useFpsMonitor(fpsNodeRef, !reducedMotion);

  const triggerToast = useCallback((msg) => {
    setToastMessage(msg);
    setToastVisible(true);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastVisible(false);
    }, 3600);
  }, []);

  useEffect(() => () => clearTimeout(toastTimerRef.current), []);

  return (
    <MotionConfig reducedMotion="user">
      <div className={`app-shell ${finePointer && !reducedMotion ? 'has-custom-cursor' : ''}`}>
        {/* Top GPU Scroll Progress Indicator (scaleX only) */}
        <div className="scroll-progress-track" aria-hidden="true">
          <div ref={progressBarRef} className="scroll-progress-bar" />
        </div>

        <CustomCursor enabled={finePointer && !reducedMotion} />

        <Navbar
          theme={theme}
          setTheme={setTheme}
          variants={variants}
          onNavigate={(href) => scrollTo(href)}
          fpsNodeRef={fpsNodeRef}
        />

        <main>
          <HeroSection
            activeVariant={activeVariant}
            finePointer={finePointer}
            reducedMotion={reducedMotion}
            onExploreWorks={() => scrollTo('#works')}
            onOpenFeaturedCase={() => setSelectedWork(FLAGSHIP_WORKS[3])}
          />

          <ManifestoSection
            velocityRef={velocityRef}
            reducedMotion={reducedMotion}
          />

          <HorizontalWorksSection
            allow3DTilt={allow3DTilt}
            finePointer={finePointer}
            reducedMotion={reducedMotion}
            onSelectWork={setSelectedWork}
          />

          <StorytellingSection reducedMotion={reducedMotion} />

          <MagicBentoSection
            allow3DTilt={allow3DTilt}
            finePointer={finePointer}
            reducedMotion={reducedMotion}
          />

          <InteractiveLabSection
            reducedMotion={reducedMotion}
            onTriggerToast={triggerToast}
          />

          <WorldsAndFooterSection
            theme={theme}
            setTheme={setTheme}
            variants={variants}
            finePointer={finePointer}
            reducedMotion={reducedMotion}
            onScrollTop={() => scrollTo(0)}
            onTriggerToast={triggerToast}
          />
        </main>

        <CaseStudyModal
          work={selectedWork}
          onClose={() => setSelectedWork(null)}
        />

        {/* Sonner-style Interruptible CSS Transition Toast (no keyframes!) */}
        <div
          role="status"
          aria-live="polite"
          className={`aether-toast ${toastVisible ? 'is-visible' : ''}`}
        >
          <span className="aether-toast__dot" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      </div>
    </MotionConfig>
  );
}
