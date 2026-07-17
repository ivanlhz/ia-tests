/**
 * Coreografía de movimiento de la página.
 *
 * Todo cuelga de gsap.matchMedia():
 *  - con `prefers-reduced-motion: reduce` no se crea NINGUNA animación
 *    (y la clase `anim` del <html> nunca se añadió, así que nada queda oculto)
 *  - el pin de la sección "secreto" solo existe en escritorio
 */
import { gsap, ScrollTrigger } from '../lib/gsap';

const mm = gsap.matchMedia();

mm.add(
  {
    motion: '(prefers-reduced-motion: no-preference)',
    desktop: '(min-width: 1024px)',
  },
  (ctx) => {
    const conditions = ctx.conditions as
      | { motion: boolean; desktop: boolean }
      | undefined;
    if (!conditions?.motion) return;

    try {
      heroIntro();
      reveals();
      parallax();
      floats();
      testimonialDrift();
      magneticButtons();
      secretStage(conditions.desktop);
    } catch (error) {
      // pase lo que pase, el contenido nunca se queda oculto
      document.documentElement.classList.remove('anim');
      console.error('[migaja] animación desactivada por error:', error);
    }
  }
);

// las métricas cambian cuando cargan fuentes e imágenes
document.fonts?.ready.then(() => ScrollTrigger.refresh());
window.addEventListener('load', () => ScrollTrigger.refresh());

/* ------------------------------------------------------------------ hero */
function heroIntro(): void {
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;

  const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.9 } });

  // `y: 0` limpia el translateY(112%) que puso el CSS inicial: si no,
  // quedaría horneado en la matriz y la línea nunca llegaría a verse.
  tl.fromTo(
    '[data-hero] .hero-line',
    { yPercent: 112, y: 0 },
    { yPercent: 0, y: 0, stagger: 0.12, duration: 1 },
    0.05
  )
    .fromTo(
      '[data-hero] [data-hero-img]',
      { autoAlpha: 0, scale: 0.9, rotate: -5, y: 30 },
      { autoAlpha: 1, scale: 1, rotate: 0, y: 0, duration: 1.1, ease: 'back.out(1.4)' },
      0.2
    )
    .fromTo(
      '[data-hero] [data-hero-fade]',
      { autoAlpha: 0, y: 26 },
      { autoAlpha: 1, y: 0, stagger: 0.09, duration: 0.7 },
      0.4
    )
    .fromTo(
      '[data-hero] [data-squiggle]',
      { strokeDashoffset: 1 },
      { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut' },
      0.85
    )
    .fromTo(
      '[data-hero] [data-hero-float]',
      { autoAlpha: 0, scale: 0 },
      { autoAlpha: 1, scale: 1, stagger: 0.08, duration: 0.7, ease: 'back.out(2.2)' },
      0.7
    )
    .fromTo(
      '[data-hero] [data-hero-chip]',
      { autoAlpha: 0, y: 24, scale: 0.85, rotate: -8 },
      { autoAlpha: 1, y: 0, scale: 1, rotate: -2, duration: 0.8, ease: 'back.out(2)' },
      0.95
    );
}

/* ------------------------------------------- entradas al hacer scroll */
/**
 * Los reveals usan IntersectionObserver + clases CSS en lugar de tweens:
 * el observer dispara igual con scroll real, con saltos por ancla (/#carta)
 * o si el elemento ya está en pantalla al inicializar. La animación en sí
 * vive en global.css (transición de opacity/translate con --stagger).
 */
function reveals(): void {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -10% 0px' }
  );

  document
    .querySelectorAll('[data-reveal], [data-reveal-group], [data-secret-chips]')
    .forEach((el) => io.observe(el));
}

/* ------------------------------------- parallax ligado al scroll */
function parallax(): void {
  gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
    const amount = parseFloat(el.dataset.parallax ?? '0');
    if (!amount) return;
    gsap.to(el, {
      y: amount,
      ease: 'none',
      scrollTrigger: {
        trigger: el.closest('section') ?? el,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.1,
      },
    });
  });
}

/* -------------------------------- balanceo infinito de los adornos */
function floats(): void {
  gsap.utils.toArray<HTMLElement>('[data-float]').forEach((el, i) => {
    gsap.to(el, {
      y: gsap.utils.random(-10, -18),
      rotation: gsap.utils.random(-7, 7),
      duration: gsap.utils.random(2.6, 3.8),
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
      delay: i * 0.3,
    });
  });
}

/* --------------- las filas de reseñas derivan en sentidos opuestos */
function testimonialDrift(): void {
  gsap.utils.toArray<HTMLElement>('[data-t-row]').forEach((row, i) => {
    const from = i % 2 ? -40 : 40;
    gsap.fromTo(
      row,
      { x: from },
      {
        x: -from,
        ease: 'none',
        scrollTrigger: {
          trigger: row,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.2,
        },
      }
    );
  });
}

/* ------------------------------------------------ botones magnéticos */
function magneticButtons(): void {
  if (!window.matchMedia('(pointer: fine)').matches) return;

  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
    const xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' });
    const yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' });

    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * 0.32);
      yTo((e.clientY - r.top - r.height / 2) * 0.4);
    });
    btn.addEventListener('mouseleave', () => {
      xTo(0);
      yTo(0);
    });
  });
}

/* ---------------------------------------- sección "el secreto" */
function secretStage(desktop: boolean): void {
  const section = document.querySelector<HTMLElement>('#secreto');
  if (!section) return;

  const chips = section.querySelectorAll<HTMLElement>('[data-chip]');
  if (!chips.length) return;

  // hasta lg los chips entran en cascada vía reveals() (IO + CSS)
  if (!desktop) return;

  // escritorio: la escena queda fijada y el scroll "sirve" los ingredientes
  const stage = section.querySelector<HTMLElement>('[data-secret]');
  const cake = section.querySelector<HTMLElement>('[data-secret-cake]');
  const lines = section.querySelectorAll<SVGLineElement>('[data-line]');

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: stage,
      start: 'top 14%',
      end: '+=1500',
      scrub: 0.7,
      pin: true,
      anticipatePin: 1,
    },
  });

  if (cake) {
    tl.fromTo(
      cake,
      { scale: 0.86, y: 26 },
      { scale: 1, y: 0, duration: 0.6, ease: 'power2.out' },
      0
    );
  }

  chips.forEach((chip, i) => {
    const at = i * 0.5 + 0.45;
    const line = lines[i];
    if (line) {
      const x1 = Number(line.getAttribute('x1'));
      const y1 = Number(line.getAttribute('y1'));
      const x2 = Number(line.getAttribute('x2'));
      const y2 = Number(line.getAttribute('y2'));
      tl.fromTo(
        line,
        { attr: { x2: x1, y2: y1 }, opacity: 0 },
        { attr: { x2, y2 }, opacity: 0.8, duration: 0.35, ease: 'power1.inOut' },
        at
      );
    }
    tl.fromTo(
      chip,
      { autoAlpha: 0, scale: 0.6, y: 14 },
      { autoAlpha: 1, scale: 1, y: 0, duration: 0.4, ease: 'back.out(1.8)' },
      at + 0.16
    );
  });

  // un respiro al final antes de soltar el pin
  tl.to({}, { duration: 0.45 });
}
