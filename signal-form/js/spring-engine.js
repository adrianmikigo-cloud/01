/**
 * SIGNAL / FORM — Silnik fizyki sprężyn (Apple WWDC Fluid Interfaces + Emil Kowalski Springs)
 * Obsługuje przerwanie w dowolnej klatce z pełnym zachowaniem aktualnej prędkości (velocity).
 * Niezależny od częstotliwości odświeżania ekranu (60 Hz / 120 Hz / 144 Hz).
 */

export class SpringValue {
  constructor(initial = 0, { stiffness = 220, damping = 24, mass = 1, precision = 0.001 } = {}) {
    this.value = initial;
    this.target = initial;
    this.velocity = 0;
    this.stiffness = stiffness;
    this.damping = damping;
    this.mass = mass;
    this.precision = precision;
  }

  setTarget(nextTarget) {
    this.target = nextTarget;
  }

  jump(immediateValue) {
    this.value = immediateValue;
    this.target = immediateValue;
    this.velocity = 0;
  }

  addVelocity(v) {
    this.velocity += v;
  }

  step(dtSeconds) {
    // Ogranicz krok czasu po powrocie z nieaktywnej karty przeglądarki
    const dt = Math.min(Math.max(dtSeconds, 0.001), 0.034);
    const displacement = this.value - this.target;
    const springForce = -this.stiffness * displacement;
    const dampingForce = -this.damping * this.velocity;
    const acceleration = (springForce + dampingForce) / this.mass;

    this.velocity += acceleration * dt;
    this.value += this.velocity * dt;

    if (
      Math.abs(this.velocity) < this.precision &&
      Math.abs(this.target - this.value) < this.precision
    ) {
      this.value = this.target;
      this.velocity = 0;
      return false; // settled
    }
    return true; // moving
  }

  isMoving() {
    return (
      Math.abs(this.velocity) >= this.precision ||
      Math.abs(this.target - this.value) >= this.precision
    );
  }
}

export class Spring2D {
  constructor(x = 0, y = 0, config = {}) {
    this.x = new SpringValue(x, config);
    this.y = new SpringValue(y, config);
  }

  setTarget(tx, ty) {
    this.x.setTarget(tx);
    this.y.setTarget(ty);
  }

  jump(ix, iy) {
    this.x.jump(ix);
    this.y.jump(iy);
  }

  step(dt) {
    const mx = this.x.step(dt);
    const my = this.y.step(dt);
    return mx || my;
  }
}

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement?.dataset.previewReducedMotion === 'on' ||
    document.documentElement?.dataset.motion === 'quiet'
  );
}

export function hasFinePointer() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches
  );
}
