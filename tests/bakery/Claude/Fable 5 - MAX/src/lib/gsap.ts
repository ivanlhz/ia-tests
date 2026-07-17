import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';

// Registro único de plugins: todos los scripts importan gsap desde aquí.
gsap.registerPlugin(ScrollTrigger, Flip);

/** true si el usuario no ha pedido movimiento reducido */
export const motionOK = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

export { gsap, ScrollTrigger, Flip };
