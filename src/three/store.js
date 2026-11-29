// Shared, mutable state read inside the render loop (no React re-renders).
export const flight = {
  stage: 0, // float: 0 hero, 1 services, 2 inspections, 3 engineering, 4 hangar, 5 process, 6 faq, 7 contact
  ready: false, // set when the intro loader finishes
  pointer: { x: 0, y: 0 },
  speed: 0, // live drone speed, for the HUD
  altitude: 0,
  heading: 0,
}

export const reducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches
