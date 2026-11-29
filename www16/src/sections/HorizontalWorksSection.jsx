import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { gsap } from '../animations/gsapSetup.js';
import { FLAGSHIP_WORKS } from '../utilities/studioData.js';

export function HorizontalWorksSection({
  allow3DTilt,
  finePointer,
  reducedMotion,
  onSelectWork
}) {
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const progressFillRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !trackRef.current || !viewportRef.current) {
      return undefined;
    }

    const mm = gsap.matchMedia();

    mm.add('(min-width: 960px)', () => {
      const track = trackRef.current;
      const viewport = viewportRef.current;

      const getScrollAmount = () => {
        if (!track || !viewport) return 0;
        return Math.max(0, track.scrollWidth - viewport.clientWidth + 64);
      };

      const tween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          pin: true,
          scrub: 0.55,
          start: 'top top',
          end: () => `+=${Math.max(getScrollAmount(), 600)}`,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressFillRef.current) {
              progressFillRef.current.style.transform = `scaleX(${self.progress})`;
            }
          }
        }
      });

      return () => {
        tween.kill();
      };
    });

    return () => mm.revert();
  }, [reducedMotion]);

  // Direct DOM 3D card tilt on fine-pointer desktop devices
  const handleCardMove = (e) => {
    if (!allow3DTilt || !finePointer) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    el.style.transform = `perspective(1050px) rotateX(${(-ny * 4).toFixed(2)}deg) rotateY(${(nx * 5).toFixed(2)}deg) translateY(-4px)`;
  };

  const handleCardLeave = (e) => {
    e.currentTarget.style.transform =
      'perspective(1050px) rotateX(0deg) rotateY(0deg) translateY(0px)';
  };

  return (
    <section id="works" ref={sectionRef} className="works-section">
      <div className="container works-header">
        <div>
          <span className="section-kicker">02 // WYBRANE REALIZACJE · PINNED HORIZONTAL GALLERY</span>
          <h2 className="section-title">Pięć przestrzeni zbudowanych na styku światła i kodu.</h2>
        </div>

        <div className="works-progress-box">
          <span className="mono-tag">SCROLL HORIZONTAL · KLIKNIJ KARTĘ DLA SHARED LAYOUT</span>
          <div className="works-progress-bar" aria-hidden="true">
            <span ref={progressFillRef} className="works-progress-bar__fill" />
          </div>
        </div>
      </div>

      <div ref={viewportRef} className="works-viewport">
        <div ref={trackRef} className="works-track">
          {FLAGSHIP_WORKS.map((work) => (
            <motion.article
              key={work.id}
              layoutId={`work-card-${work.id}`}
              className="work-card"
              data-cursor="EXPAND"
              onPointerMove={handleCardMove}
              onPointerLeave={handleCardLeave}
              onClick={() => onSelectWork(work)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectWork(work);
                }
              }}
            >
              <div className="work-card__media">
                <motion.img
                  layoutId={`work-img-${work.id}`}
                  src={work.image}
                  alt={work.title}
                  className="work-card__img"
                  loading="lazy"
                />
                <span className="work-card__badge">{work.metrics}</span>
              </div>

              <div className="work-card__body">
                <div className="work-card__meta">
                  <span className="mono-tag">{work.num} // {work.category}</span>
                  <span className="mono-tag">{work.year}</span>
                </div>
                <h3 className="work-card__title">{work.title}</h3>
                <p className="work-card__desc">{work.summary}</p>
                <div className="work-card__cta">
                  <span>{work.client}</span>
                  <strong>Otwórz Case Study ↗</strong>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
