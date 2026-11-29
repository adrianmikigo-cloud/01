import React from 'react';
import { motion } from 'motion/react';

// React Bits BlurText: animated blur kept strictly <= 8px to stay fast in Safari & mobile GPUs.
export function BlurText({ text, className = '', delay = 0, reducedMotion = false }) {
  if (reducedMotion) {
    return <p className={className}>{text}</p>;
  }

  const words = text.split(' ');

  return (
    <p className={`blur-text ${className}`}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          className="blur-text__word"
          initial={{ opacity: 0, filter: 'blur(8px)', y: 10 }}
          whileInView={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          viewport={{ once: true, amount: 0.45 }}
          transition={{
            duration: 0.46,
            delay: delay + Math.min(idx * 0.026, 0.34),
            ease: [0.23, 1, 0.32, 1]
          }}
        >
          {word}&nbsp;
        </motion.span>
      ))}
    </p>
  );
}

// React Bits ShinyText: subtle specular sheen gliding across a badge label.
export function ShinyText({ children, className = '' }) {
  return <span className={`shiny-text ${className}`}>{children}</span>;
}

// React Bits GradientText: high-contrast chromatic headline span.
export function GradientText({ children, className = '' }) {
  return <span className={`gradient-text ${className}`}>{children}</span>;
}
