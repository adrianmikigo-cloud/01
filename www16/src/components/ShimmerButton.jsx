import React from 'react';
import { Magnetic } from './Magnetic.jsx';

// Magic UI-inspired ShimmerButton with Emil Kowalski's crisp :active scale(0.97) feedback.
export function ShimmerButton({
  children,
  onClick,
  href,
  variant = 'primary',
  magnetic = true,
  finePointer = true,
  className = '',
  cursorLabel
}) {
  const Tag = href ? 'a' : 'button';
  const extraProps = href ? { href } : { type: 'button' };

  const buttonNode = (
    <Tag
      {...extraProps}
      onClick={onClick}
      data-cursor={cursorLabel}
      className={`shimmer-btn shimmer-btn--${variant} ${className}`}
    >
      {variant === 'primary' && <span className="shimmer-btn__beam" aria-hidden="true" />}
      <span className="shimmer-btn__surface" aria-hidden="true" />
      <span className="shimmer-btn__content">{children}</span>
    </Tag>
  );

  if (!magnetic) return buttonNode;

  return <Magnetic enabled={finePointer}>{buttonNode}</Magnetic>;
}
