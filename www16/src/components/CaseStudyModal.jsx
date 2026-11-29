import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

// Motion AnimatePresence + Shared Layout (layoutId) Case Study Inspector.
// Never uses scale(0); exits cleanly along the same spatial continuity axis.
export function CaseStudyModal({ work, onClose }) {
  useEffect(() => {
    if (!work) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [work, onClose]);

  return (
    <AnimatePresence>
      {work && (
        <div className="modal-portal" role="dialog" aria-modal="true" aria-labelledby="case-modal-title">
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
            onClick={onClose}
          />

          <motion.article
            layoutId={`work-card-${work.id}`}
            className="case-modal"
            transition={{ type: 'spring', duration: 0.48, bounce: 0.12 }}
          >
            <div className="case-modal__media">
              <motion.img
                layoutId={`work-img-${work.id}`}
                src={work.image}
                alt={work.title}
                className="case-modal__img"
              />
              <button
                type="button"
                className="case-modal__close"
                onClick={onClose}
                aria-label="Zamknij studium przypadku (Esc)"
              >
                ✕ ESC
              </button>
            </div>

            <div className="case-modal__body">
              <div className="case-modal__meta">
                <span className="mono-tag">{work.num} // {work.category}</span>
                <span className="mono-tag">{work.client} · {work.year}</span>
              </div>

              <h3 id="case-modal-title" className="case-modal__title">
                {work.title}
              </h3>

              <p className="case-modal__lead">{work.summary}</p>

              <div className="case-modal__columns">
                <div>
                  <h4>Wyzwanie projektowe</h4>
                  <p>{work.challenge}</p>
                </div>
                <div>
                  <h4>Zastosowana inżynieria ruchu</h4>
                  <ul>
                    {work.architecture.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="case-modal__footer">
                <span className="metric-pill">{work.metrics}</span>
                <button type="button" className="ghost-action-btn" onClick={onClose}>
                  Wróć do ekspozycji
                </button>
              </div>
            </div>
          </motion.article>
        </div>
      )}
    </AnimatePresence>
  );
}
