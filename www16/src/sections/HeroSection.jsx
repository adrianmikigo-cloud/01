import React, { useEffect, useRef } from 'react';
import { gsap } from '../animations/gsapSetup.js';
import { AuroraCanvas } from '../animations/AuroraCanvas.jsx';
import { SplitTextReveal } from '../animations/SplitTextReveal.jsx';
import { BlurText, ShinyText, GradientText } from '../components/BlurShinyText.jsx';
import { ShimmerButton } from '../components/ShimmerButton.jsx';

export function HeroSection({
  activeVariant,
  finePointer,
  reducedMotion,
  onExploreWorks,
  onOpenFeaturedCase
}) {
  const sectionRef = useRef(null);
  const mediaWrapRef = useRef(null);
  const mediaImgRef = useRef(null);
  const floatChipARef = useRef(null);
  const floatChipBRef = useRef(null);
  const ctaGroupRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    if (reducedMotion) {
      if (mediaWrapRef.current) {
        gsap.set(mediaWrapRef.current, { clipPath: 'inset(0% 0% 0% 0% round 24px)', opacity: 1 });
      }
      if (ctaGroupRef.current) {
        gsap.set(ctaGroupRef.current, { opacity: 1, y: 0 });
      }
      return undefined;
    }

    const ctx = gsap.context(() => {
      // Non-blocking cinematic entrance: page remains 100% interactive & scrollable from 0ms
      const tl = gsap.timeline({ defaults: { ease: 'emilOut' } });

      tl.fromTo(
        mediaWrapRef.current,
        {
          clipPath: 'inset(16% 10% 16% 10% round 28px)',
          opacity: 0.01
        },
        {
          clipPath: 'inset(0% 0% 0% 0% round 24px)',
          opacity: 1,
          duration: 0.92
        },
        0.06
      )
        .fromTo(
          mediaImgRef.current,
          { scale: 1.12 },
          { scale: 1.02, duration: 1.15, ease: 'emilOut' },
          0.06
        )
        .fromTo(
          ctaGroupRef.current,
          { opacity: 0, y: 14, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.54 },
          0.22
        )
        .fromTo(
          [floatChipARef.current, floatChipBRef.current],
          { opacity: 0 },
          { opacity: 1, duration: 0.46, stagger: 0.08 },
          0.3
        );

      // Subtle scroll scrub parallax on Hero visual frame
      gsap.to(mediaImgRef.current, {
        yPercent: 9,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5
        }
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Subtle pointer parallax on floating HUD chips (direct ref writes, 0 React state updates)
  const handleHeroPointerMove = (e) => {
    if (!finePointer || reducedMotion || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;

    if (floatChipARef.current) {
      floatChipARef.current.style.transform = `translate3d(${(nx * -18).toFixed(1)}px, ${(ny * -14).toFixed(1)}px, 0)`;
    }
    if (floatChipBRef.current) {
      floatChipBRef.current.style.transform = `translate3d(${(nx * 22).toFixed(1)}px, ${(ny * 16).toFixed(1)}px, 0)`;
    }
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="hero-section"
      onPointerMove={handleHeroPointerMove}
    >
      <AuroraCanvas stops={activeVariant.auroraStops} reducedMotion={reducedMotion} />
      <div className="hero-grid-overlay" aria-hidden="true" />

      <div className="container hero-layout">
        <div className="hero-copy">
          <div className="eyebrow-pill">
            <span className="eyebrow-pill__pulse" aria-hidden="true" />
            <ShinyText>
              AETHER / 16 · {activeVariant.name} · MOTION ATELIER
            </ShinyText>
          </div>

          <SplitTextReveal
            as="h1"
            className="hero-title"
            delay={0.02}
            reducedMotion={reducedMotion}
          >
            Ruch jest architekturą <GradientText>światła i pędu.</GradientText>
          </SplitTextReveal>

          <BlurText
            className="hero-subtitle"
            delay={0.14}
            reducedMotion={reducedMotion}
            text="Projektujemy flagowe doświadczenia cyfrowe, w których 70% przekazu buduje choreografia GSAP, fizyka sprężyn Motion oraz płynność Lenis — bez kompromisów w budżecie 120 Hz."
          />

          <div ref={ctaGroupRef} className="hero-actions">
            <ShimmerButton
              variant="primary"
              finePointer={finePointer}
              cursorLabel="EXPLORE"
              onClick={onExploreWorks}
            >
              Eksploruj realizacje ↗
            </ShimmerButton>

            <ShimmerButton
              variant="ghost"
              finePointer={finePointer}
              cursorLabel="CASE 01"
              onClick={onOpenFeaturedCase}
            >
              Otwórz Case Study // 01
            </ShimmerButton>
          </div>

          <div className="hero-specs" aria-label="Parametry silnika animacji">
            <div>
              <span className="mono-tag">STACK</span>
              <strong>GSAP 3.15 · Motion 14 · Lenis</strong>
            </div>
            <div>
              <span className="mono-tag">FRAME BUDGET</span>
              <strong>8.3 ms · GPU Transform/Opacity</strong>
            </div>
            <div>
              <span className="mono-tag">TRYB AKTYWNY</span>
              <strong>{activeVariant.index} // {activeVariant.name}</strong>
            </div>
          </div>
        </div>

        <div className="hero-stage">
          <div
            ref={mediaWrapRef}
            className="hero-prism-frame"
            data-cursor="OPEN REEL"
            onClick={onOpenFeaturedCase}
            role="button"
            tabIndex={0}
            aria-label="Otwórz pokaz flagowego projektu Liquid Mercury Core"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenFeaturedCase?.();
              }
            }}
          >
            <img
              ref={mediaImgRef}
              src="./media/hero-aether-prism.jpg"
              alt="Rzeźbiarski pierścień z ciekłej rtęci zawieszony nad obsydianowym monolitem"
              className="hero-prism-frame__img"
              fetchPriority="high"
            />
            <div className="hero-prism-frame__vignette" aria-hidden="true" />
            <div className="hero-prism-frame__caption">
              <span className="mono-tag">REEL 2026 // NON-BLOCKING ENTRANCE</span>
              <span>Kliknij, aby rozwinąć Shared Layout</span>
            </div>
          </div>

          <div ref={floatChipARef} className="hero-float-chip hero-float-chip--top" aria-hidden="true">
            <span className="mono-tag">EASING</span>
            <strong>cubic-bezier(0.23, 1, 0.32, 1)</strong>
          </div>

          <div ref={floatChipBRef} className="hero-float-chip hero-float-chip--bottom" aria-hidden="true">
            <span className="mono-tag">PLUGINS</span>
            <strong>SplitText · MorphSVG · Flip · MotionPath</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
