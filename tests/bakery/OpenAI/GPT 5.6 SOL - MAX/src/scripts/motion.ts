import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function initImageFallbacks() {
  const images = document.querySelectorAll<HTMLImageElement>("img[data-fallback]");

  images.forEach((image) => {
    const useFallback = () => {
      const fallback = image.dataset.fallback;
      if (!fallback || image.src.endsWith(fallback)) return;
      image.src = fallback;
      image.classList.add("is-fallback");
    };

    image.addEventListener("error", useFallback, { once: true });
    if (image.complete && image.naturalWidth === 0) useFallback();
  });
}

function initNavigation() {
  const header = document.querySelector<HTMLElement>("[data-header]");
  const toggle = document.querySelector<HTMLButtonElement>(".menu-toggle");
  const menu = document.querySelector<HTMLElement>("#mobile-menu");

  const updateHeader = () => header?.classList.toggle("is-scrolled", window.scrollY > 18);
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  if (!toggle || !menu) return;

  menu.inert = true;

  const setMenu = (open: boolean) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menu.setAttribute("aria-hidden", String(!open));
    menu.classList.toggle("is-open", open);
    menu.inert = !open;
    document.body.classList.toggle("menu-open", open);

    if (open) {
      menu.querySelector<HTMLAnchorElement>("a")?.focus({ preventScroll: true });
    } else if (document.activeElement && menu.contains(document.activeElement)) {
      toggle.focus({ preventScroll: true });
    }
  };

  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") setMenu(false);
  });
  window.matchMedia("(min-width: 921px)").addEventListener("change", (event) => {
    if (event.matches) setMenu(false);
  });
}

function initMobileOrderVisibility() {
  const orderButton = document.querySelector<HTMLElement>(".mobile-order");
  const closing = document.querySelector<HTMLElement>(".closing");
  if (!orderButton || !closing || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    ([entry]) => orderButton.classList.toggle("is-hidden", entry.isIntersecting),
    { threshold: 0.08 }
  );
  observer.observe(closing);
}

function initMagneticButtons() {
  if (!window.matchMedia("(pointer: fine)").matches || prefersReducedMotion.matches) return;

  document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((button) => {
    button.addEventListener("pointermove", (event) => {
      const bounds = button.getBoundingClientRect();
      const x = (event.clientX - bounds.left - bounds.width / 2) * 0.14;
      const y = (event.clientY - bounds.top - bounds.height / 2) * 0.14;
      gsap.to(button, { x, y, duration: 0.35, ease: "power3.out", overwrite: "auto" });
    });
    button.addEventListener("pointerleave", () => {
      gsap.to(button, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.38)" });
    });
  });
}

function initMotion() {
  if (prefersReducedMotion.matches) {
    gsap.set(".reveal, .values__item, .ingredient-list li", { clearProps: "all" });
    return;
  }

  ScrollTrigger.config({ ignoreMobileResize: true });

  const progress = document.querySelector<HTMLElement>(".scroll-progress span");
  if (progress) {
    gsap.to(progress, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: 0.15 }
    });
  }

  const heroTimeline = gsap.timeline({ defaults: { ease: "power3.out" } });
  heroTimeline
    .fromTo(".hero__line", { yPercent: 115 }, { yPercent: 0, duration: 1.15, stagger: 0.12 })
    .fromTo(".hero__eyebrow", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 0.12)
    .fromTo(".hero__intro", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.85 }, 0.45)
    .fromTo(".hero__buttons", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.85 }, 0.58)
    .fromTo(".hero__note", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.75 }, 0.7)
    .fromTo(".hero__arch", { scaleY: 0.86, transformOrigin: "bottom" }, { scaleY: 1, duration: 1.25 }, 0.1)
    .fromTo(".hero__main-image", { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 1.25 }, 0.2)
    .fromTo(".hero__detail", { autoAlpha: 0, x: -32, rotate: -8 }, { autoAlpha: 1, x: 0, rotate: -2, duration: 1.05 }, 0.72)
    .fromTo(".hero__spark, .hero__caption", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7, stagger: 0.12 }, 0.92);

  gsap.to("[data-hero-image]", {
    yPercent: 7,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.8 }
  });
  gsap.to("[data-hero-detail]", {
    yPercent: -22,
    rotate: 2,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 }
  });

  const valueItems = gsap.utils.toArray<HTMLElement>(".values__item");
  gsap.set(valueItems, { autoAlpha: 0, y: 32 });
  ScrollTrigger.create({
    trigger: ".values",
    start: "top 82%",
    once: true,
    onEnter: () => gsap.to(valueItems, { autoAlpha: 1, y: 0, duration: 0.82, stagger: 0.1, ease: "power3.out" })
  });

  const reveals = gsap.utils.toArray<HTMLElement>(".reveal");
  gsap.set(reveals, { autoAlpha: 0, y: 38 });
  ScrollTrigger.batch(reveals, {
    start: "top 88%",
    once: true,
    interval: 0.08,
    batchMax: 6,
    onEnter: (batch) =>
      gsap.to(batch, {
        autoAlpha: 1,
        y: 0,
        duration: 0.85,
        stagger: 0.09,
        ease: "power3.out",
        overwrite: true
      })
  });

  document.querySelectorAll<HTMLElement>(".product-card").forEach((card) => {
    const image = card.querySelector<HTMLElement>(".product-card__image");
    if (!image) return;
    gsap.fromTo(
      image,
      { yPercent: -2.5 },
      {
        yPercent: 2.5,
        ease: "none",
        scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: 0.7 }
      }
    );
  });

  const ingredients = document.querySelector<HTMLElement>(".ingredients");
  if (ingredients && window.matchMedia("(min-width: 921px)").matches) {
    const callouts = gsap.utils.toArray<HTMLElement>(".ingredient-list li");
    const lines = gsap.utils.toArray<HTMLElement>(".ingredient-list__line");

    gsap.set(callouts, { autoAlpha: 0, x: 34 });
    gsap.set(lines, { scaleX: 0 });

    const ingredientsTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: ingredients,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.8,
        invalidateOnRefresh: true
      }
    });

    ingredientsTimeline
      .fromTo(".ingredients__image", { scale: 1.13, yPercent: 5 }, { scale: 1.02, yPercent: -5, ease: "none" }, 0)
      .fromTo(".ingredients__copy", { y: 55 }, { y: -34, ease: "none" }, 0)
      .to(callouts, { autoAlpha: 1, x: 0, duration: 0.22, stagger: 0.13, ease: "power2.out" }, 0.14)
      .to(lines, { scaleX: 1, duration: 0.2, stagger: 0.13, ease: "power2.out" }, 0.17)
      .fromTo(".baked-seal", { autoAlpha: 0, scale: 0.6, rotate: -22 }, { autoAlpha: 1, scale: 1, rotate: 8, duration: 0.34 }, 0.55);
  }

  gsap.fromTo(
    ".closing__squiggle path",
    { strokeDasharray: 1200, strokeDashoffset: 1200 },
    {
      strokeDashoffset: 0,
      ease: "none",
      scrollTrigger: { trigger: ".closing", start: "top 78%", end: "top 15%", scrub: 0.7 }
    }
  );

  gsap.to("[data-closing-image]", {
    yPercent: 8,
    ease: "none",
    scrollTrigger: { trigger: ".closing__image", start: "top bottom", end: "bottom top", scrub: 0.8 }
  });

  window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
}

function init() {
  initImageFallbacks();
  initNavigation();
  initMobileOrderVisibility();
  initMagneticButtons();
  initMotion();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}
